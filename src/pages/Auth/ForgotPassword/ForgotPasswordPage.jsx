import { Button, Form, Input } from "antd";
import { Link, useNavigate } from "react-router-dom";
import AuthCard from "../../../components/Auth/AuthCard";
import { useAuth } from "../../../contexts/AuthContext";

const ForgotPasswordPage = () => {
  const { forgotPassword, forgotPasswordLoading } = useAuth();
  const navigate = useNavigate();
  const onFinish = async (values) => {
    try {
      await forgotPassword(values.email);
      navigate("/login");
    } catch (error) {
      console.error("Forgot password failed:", error);
    }
  };

  return (
    <AuthCard title="Forgot Password">
      <Form layout="vertical" onFinish={onFinish}>
        <Form.Item
          name="email"
          label="Email Address"
          rules={[
            { required: true, message: "Please enter your email address!" },
            { type: "email", message: "Please enter a valid email address!" },
          ]}
        >
          <Input placeholder="Enter your email address" />
        </Form.Item>

        <Form.Item style={{ marginBottom: "24px" }}>
          <Button
            type="primary"
            htmlType="submit"
            loading={forgotPasswordLoading}
            block
            className="auth-btn"
          >
            Send Reset Email
          </Button>
        </Form.Item>

        <div className="auth-link-text">
          <span>Remember your password? </span>
          <Link to="/login">Back to Login</Link>
        </div>
      </Form>
    </AuthCard>
  );
};

export default ForgotPasswordPage;
