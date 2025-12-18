import { Button, Checkbox, Form, Input, Alert } from "antd";
import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import AuthCard from "../../../components/Auth/AuthCard";
import { useAuth } from "../../../contexts/AuthContext";
const LoginPage = () => {
  const { login, loginLoading } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [deactivatedMessage, setDeactivatedMessage] = useState(null);

  useEffect(() => {
    const confirmed = searchParams.get("confirmed");
    const reset = searchParams.get("reset");
    const deactivated = searchParams.get("deactivated");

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

    if (deactivated === "true") {
      setDeactivatedMessage("Your account has been deactivated by an administrator. Please contact support if you believe this is an error.");
    }
  }, [searchParams]);
  const onFinish = async (values) => {
    try {
      const response = await login(values);
      
      // Redirect logic based on roles
      const roles = response?.roles || [];
      
      if (roles.includes('Admin')) {
        // Admin -> Admin dashboard
        navigate("/admin/dashboard");
      } else if (roles.includes('Organizer')) {
        // Organizer (with or without Player) -> Dashboard
        navigate("/dashboard");
      } else {
        // Player only or no role -> Home
        navigate("/");
      }
    } catch (error) {
      console.error("Login failed:", error);
    }
  };

  return (
    <AuthCard title="Login">
      {deactivatedMessage && (
        <Alert
          message="Account Deactivated"
          description={deactivatedMessage}
          type="error"
          showIcon
          closable
          onClose={() => setDeactivatedMessage(null)}
          style={{ marginBottom: 16 }}
        />
      )}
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
