import { Button, Form, Input } from "antd";
import { Link, useNavigate } from "react-router-dom";
import AuthCard from "../../../components/Auth/AuthCard";
import PasswordRequirements from "../../../components/Auth/PasswordRequirements/PasswordRequirements";
import { useAuth } from "../../../contexts/AuthContext";
import {
  emailRules,
  usernameRules,
  passwordRules,
  confirmPasswordRules,
} from "../../../utils/validation/rules";

const RegisterPage = () => {
  const { register, registerLoading } = useAuth();
  const navigate = useNavigate();

  const onFinish = async (values) => {
    try {
      await register({
        username: values.username,
        email: values.email,
        password: values.password,
        confirmPassword: values.confirmPassword,
      });
      navigate("/login");
    } catch (error) {
      console.error("Registration failed:", error);
    }
  };

  return (
    <AuthCard title="Register">
      <Form layout="vertical" onFinish={onFinish}>
        <Form.Item name="email" label="Email" rules={emailRules}>
          <Input placeholder="Enter your email" />
        </Form.Item>

        <Form.Item name="username" label="Username" rules={usernameRules}>
          <Input placeholder="Enter your user name" />
        </Form.Item>

        <Form.Item name="password" label="Password" rules={passwordRules}>
          <Input.Password placeholder="Enter your Password" />
        </Form.Item>

        <Form.Item
          name="confirmPassword"
          label="Confirm Password"
          dependencies={["password"]}
          rules={confirmPasswordRules("password")}
        >
          <Input.Password placeholder="Confirm your Password" />
        </Form.Item>

        <PasswordRequirements />

        <Form.Item style={{ marginBottom: "24px" }}>
          <Button
            type="primary"
            htmlType="submit"
            loading={registerLoading}
            block
            className="auth-btn"
          >
            Register
          </Button>
        </Form.Item>

        <div className="auth-link-text">
          <span>Already have an Account ? </span>
          <Link to="/login">Login</Link>
        </div>
      </Form>
    </AuthCard>
  );
};

export default RegisterPage;
