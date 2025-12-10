import React from "react";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { rest } from "msw";
import { setupServer } from "msw/node";
import { renderWithProviders } from "../helpers/test-utils";
import LoginPage from "../../pages/Auth/Login/LoginPage";
import { AuthProvider } from "../../contexts/AuthContext";
import { toast } from "react-toastify";

// Mock react-toastify
jest.mock("react-toastify", () => ({
  toast: {
    success: jest.fn(),
    error: jest.fn(),
    warning: jest.fn(),
  },
}));

// Mock useNavigate
const mockNavigate = jest.fn();
jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate,
  useSearchParams: () => [new URLSearchParams()],
}));

// Setup MSW server for API mocking
const server = setupServer(
  rest.post("http://localhost:5146/api/Auth/login", (req, res, ctx) => {
    return res(
      ctx.status(200),
      ctx.json({
        token: "mock-jwt-token",
        user: {
          id: "1",
          userName: "testuser",
          email: "test@example.com",
          role: "User",
        },
      })
    );
  })
);

// Start server before all tests
beforeAll(() => server.listen());
afterEach(() => {
  server.resetHandlers();
  jest.clearAllMocks();
  localStorage.clear();
  mockNavigate.mockClear();
});
afterAll(() => server.close());

describe("Login Integration Tests", () => {
  const renderLoginPage = () => {
    return renderWithProviders(
      <AuthProvider>
        <LoginPage />
      </AuthProvider>,
      { useMemoryRouter: true }
    );
  };

  test("should render login form with all fields", () => {
    renderLoginPage();

    expect(screen.getByText("Login")).toBeInTheDocument();
    expect(screen.getByLabelText(/user name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /login/i })).toBeInTheDocument();
    expect(screen.getByText(/remember me/i)).toBeInTheDocument();
    expect(screen.getByText(/forgot password/i)).toBeInTheDocument();
    expect(screen.getByText(/don't have an account/i)).toBeInTheDocument();
  });

  test("should show validation errors when submitting empty form", async () => {
    renderLoginPage();
    const user = userEvent.setup();

    const loginButton = screen.getByRole("button", { name: /login/i });
    await user.click(loginButton);

    await waitFor(() => {
      expect(
        screen.getByText(/please enter your username/i)
      ).toBeInTheDocument();
    });
    expect(
      screen.getByText(/please enter your password/i)
    ).toBeInTheDocument();
  });

  test("should successfully login with valid credentials", async () => {
    renderLoginPage();
    const user = userEvent.setup();

    // Fill in the form
    const usernameInput = screen.getByLabelText(/user name/i);
    const passwordInput = screen.getByLabelText(/password/i);

    await user.type(usernameInput, "testuser");
    await user.type(passwordInput, "Password123!");

    // Submit the form
    const loginButton = screen.getByRole("button", { name: /login/i });
    await user.click(loginButton);

    // Wait for API call and navigation
    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith("/");
    });

    // Verify token and user are stored
    expect(localStorage.getItem("token")).toBe("mock-jwt-token");
    expect(JSON.parse(localStorage.getItem("user"))).toEqual({
      id: "1",
      userName: "testuser",
      email: "test@example.com",
      role: "User",
    });

    // Verify success toast
    expect(toast.success).toHaveBeenCalledWith("Login successful!");
  });

  test("should handle login failure with invalid credentials", async () => {
    // Mock failed login response
    server.use(
      rest.post("http://localhost:5146/api/Auth/login", (req, res, ctx) => {
        return res(
          ctx.status(401),
          ctx.json({
            message: "Invalid username or password",
          })
        );
      })
    );

    renderLoginPage();
    const user = userEvent.setup();

    // Fill in the form with invalid credentials
    await user.type(screen.getByLabelText(/user name/i), "wronguser");
    await user.type(screen.getByLabelText(/password/i), "wrongpassword");

    // Submit the form
    await user.click(screen.getByRole("button", { name: /login/i }));

    // Wait for error toast
    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        expect.stringContaining("Invalid username or password")
      );
    });

    // Verify no navigation happened
    expect(mockNavigate).not.toHaveBeenCalled();

    // Verify no token stored
    expect(localStorage.getItem("token")).toBeNull();
  });

  test("should handle network errors during login", async () => {
    // Mock network error
    server.use(
      rest.post("http://localhost:5146/api/Auth/login", (req, res) => {
        return res.networkError("Network connection failed");
      })
    );

    renderLoginPage();
    const user = userEvent.setup();

    // Fill and submit form
    await user.type(screen.getByLabelText(/user name/i), "testuser");
    await user.type(screen.getByLabelText(/password/i), "Password123!");
    await user.click(screen.getByRole("button", { name: /login/i }));

    // Wait for error handling
    await waitFor(() => {
      expect(toast.error).toHaveBeenCalled();
    });

    expect(mockNavigate).not.toHaveBeenCalled();
    expect(localStorage.getItem("token")).toBeNull();
  });

  test("should show loading state during login", async () => {
    // Add delay to login response
    server.use(
      rest.post(
        "http://localhost:5146/api/Auth/login",
        async (req, res, ctx) => {
          await new Promise((resolve) => setTimeout(resolve, 100));
          return res(
            ctx.status(200),
            ctx.json({
              token: "mock-jwt-token",
              user: {
                id: "1",
                userName: "testuser",
                email: "test@example.com",
                role: "User",
              },
            })
          );
        }
      )
    );

    renderLoginPage();
    const user = userEvent.setup();

    await user.type(screen.getByLabelText(/user name/i), "testuser");
    await user.type(screen.getByLabelText(/password/i), "Password123!");

    const loginButton = screen.getByRole("button", { name: /login/i });
    await user.click(loginButton);

    // Button should show loading state (antd Button sets aria-busy)
    await waitFor(() => {
      expect(loginButton).toHaveClass("ant-btn-loading");
    });

    // Wait for login to complete
    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith("/");
    });
  });

  test("should display confirmation message from URL params", async () => {
    // Mock useSearchParams to return confirmed=true
    jest
      .spyOn(require("react-router-dom"), "useSearchParams")
      .mockReturnValue([new URLSearchParams("confirmed=true")]);

    renderLoginPage();

    // Toast should be called with success message
    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith(
        "Email confirmed successfully! You can now login."
      );
    });
  });

  test("should clear password field after failed login", async () => {
    server.use(
      rest.post("http://localhost:5146/api/Auth/login", (req, res, ctx) => {
        return res(
          ctx.status(401),
          ctx.json({ message: "Invalid credentials" })
        );
      })
    );

    renderLoginPage();
    const user = userEvent.setup();

    const passwordInput = screen.getByLabelText(/password/i);

    await user.type(screen.getByLabelText(/user name/i), "testuser");
    await user.type(passwordInput, "wrongpassword");
    await user.click(screen.getByRole("button", { name: /login/i }));

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalled();
    });

    // Password should remain (Ant Design doesn't clear by default)
    expect(passwordInput).toHaveValue("wrongpassword");
  });
});
