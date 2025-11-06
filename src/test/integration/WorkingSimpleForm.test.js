import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

// Working simple form component
const SimpleForm = () => {
  const [isSubmitted, setIsSubmitted] = React.useState(false);
  const [formData, setFormData] = React.useState({ email: "", password: "" });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.email && formData.password) {
      setIsSubmitted(true);
    }
  };

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  if (isSubmitted) {
    return <div data-testid="success">Đăng nhập thành công!</div>;
  }

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label htmlFor="email">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          value={formData.email}
          onChange={handleChange}
        />
      </div>
      <div>
        <label htmlFor="password">Mật khẩu</label>
        <input
          id="password"
          name="password"
          type="password"
          value={formData.password}
          onChange={handleChange}
        />
      </div>
      <button type="submit">Đăng nhập</button>
    </form>
  );
};

describe("Working SimpleForm Integration Test", () => {
  test("user có thể nhập thông tin và submit form thành công", async () => {
    const user = userEvent.setup();
    render(<SimpleForm />);

    // 2. Kiểm tra form hiển thị đúng
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/mật khẩu/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /đăng nhập/i })
    ).toBeInTheDocument();

    // 3. Fill form
    await user.type(screen.getByLabelText(/email/i), "test@example.com");
    await user.type(screen.getByLabelText(/mật khẩu/i), "password123");

    // 4. Click submit button
    await user.click(screen.getByRole("button", { name: /đăng nhập/i }));

    // 5. Kiểm tra kết quả
    await waitFor(() => {
      expect(screen.getByTestId("success")).toHaveTextContent(
        "Đăng nhập thành công!"
      );
    });
  });

  test("form không submit khi thiếu thông tin", async () => {
    const user = userEvent.setup();
    render(<SimpleForm />);

    // Chỉ nhập email, bỏ trống password
    await user.type(screen.getByLabelText(/email/i), "test@example.com");

    await user.click(screen.getByRole("button", { name: /đăng nhập/i }));

    // Form vẫn hiển thị, không chuyển sang success message
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.queryByTestId("success")).not.toBeInTheDocument();
  });
});
