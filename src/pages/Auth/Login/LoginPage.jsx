import { Button, Checkbox, Form, Input } from "antd";
import { useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import AuthCard from "../../../components/Auth/AuthCard";
import { useAuth } from "../../../contexts/AuthContext";
const LoginPage = () => {
  const { login, loginLoading } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const confirmed = searchParams.get("confirmed");
    const reset = searchParams.get("reset");

    if (confirmed === "true") {
      toast.success("Email confirmed successfully! You can now login.");
    } else if (confirmed === "false") {
      toast.error("Email confirmation failed. Please try again.");
    }

    if (reset === "true") {
      toast.success(
        "Password reset successfully! Please login with your new password."
      );
    }
  }, [searchParams]);
  const onFinish = async (values) => {
    try {
      const response = await login(values);
      // Redirect based on user role
      if (response?.roles?.includes('Admin')) {
        navigate("/admin/dashboard");
      } else {
        navigate("/");
      }
    } catch (error) {
      console.error("Login failed:", error);
    }
  };

  return (
    <AuthCard title="Login">
      <Form layout="vertical" onFinish={onFinish}>
        <Form.Item
          name="username"
          label="User name"
          rules={[{ required: true, message: "Please enter your username!" }]}
        >
          <Input placeholder="Enter your user name" />
        </Form.Item>

        <Form.Item
          name="password"
          label="Password"
          rules={[{ required: true, message: "Please enter your password!" }]}
        >
          <Input.Password placeholder="Enter your Password" />
        </Form.Item>

        <div className="auth-options">
          <Checkbox>Remember me</Checkbox>
          <Link to="/forgot-password">Forgot Password ?</Link>
        </div>

        <Form.Item style={{ marginBottom: "24px" }}>
          <Button
            type="primary"
            htmlType="submit"
            loading={loginLoading}
            block
            className="auth-btn"
          >
            Login
          </Button>
        </Form.Item>

        <div className="auth-link-text">
          <span>Don't have an Account ? </span>
          <Link to="/register">Register</Link>
        </div>
      </Form>
    </AuthCard>
  );
};

export default LoginPage;
