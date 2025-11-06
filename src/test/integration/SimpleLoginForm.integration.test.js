import React from "react";
import { screen, waitFor } from "@testing-library/react";
import { renderWithProviders } from "../helpers/test-utils";
import { fillFormField, clickButton } from "../helpers/test-helpers";

// Mock component đơn giản để demo
const SimpleLoginForm = () => {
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
    return <div>Đăng nhập thành công!</div>;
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

describe("SimpleLoginForm Integration Test", () => {
  test("user có thể nhập thông tin và submit form thành công", async () => {
    // 1. Render component với providers
    renderWithProviders(<SimpleLoginForm />);

    // 2. Kiểm tra form hiển thị đúng
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/mật khẩu/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /đăng nhập/i })
    ).toBeInTheDocument();

    // 3. Fill form bằng test helpers
    await fillFormField("email", "test@example.com");
    await fillFormField("mật khẩu", "password123");

    // 4. Click submit button
    await clickButton("đăng nhập");

    // 5. Kiểm tra kết quả
    await waitFor(() => {
      expect(screen.getByText("Đăng nhập thành công!")).toBeInTheDocument();
    });
  });

  test("form không submit khi thiếu thông tin", async () => {
    renderWithProviders(<SimpleLoginForm />);

    // Chỉ nhập email, bỏ trống password
    await fillFormField("email", "test@example.com");

    await clickButton("đăng nhập");

    // Form vẫn hiển thị, không chuyển sang success message
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.queryByText("Đăng nhập thành công!")).not.toBeInTheDocument();
  });
});
