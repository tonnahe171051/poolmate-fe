import React from "react";
import { CloseCircleOutlined } from "@ant-design/icons";
import { Button, Card, Form, Input, Result } from "antd";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../../../contexts/AuthContext";
import AuthCard from "../../../components/Auth/AuthCard";
import PasswordRequirements from "../../../components/Auth/PasswordRequirements/PasswordRequirements";
import {
  passwordRules,
  confirmPasswordRules,
} from "../../../utils/validation/rules";
import "../ConfirmEmail/confirmEmail.css";

const ResetPasswordPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { resetPassword, resetPasswordLoading } = useAuth();
  const userId = searchParams.get("userId");
  const token = searchParams.get("token");

  const onFinish = async (values) => {
    try {
      await resetPassword({
        userId,
        token,
        newPassword: values.newPassword,
        confirmPassword: values.confirmNewPassword,
      });
      navigate("/login?reset=true");
    } catch (error) {
      console.error("Reset password failed:", error);
    }
  };

  // Missing parameters
  if (!userId || !token) {
    return (
      <div className="confirm-email-container">
        <Card style={{ maxWidth: 500, width: "100%" }}>
          <Result
            icon={<CloseCircleOutlined />}
            status="error"
            title="Invalid Reset Link"
            subTitle="Invalid password reset link. Missing parameters or link may be expired."
            extra={[
              <Link to="/forgot-password" key="forgot">
                <Button type="primary" size="large">
                  Request New Reset Link
                </Button>
              </Link>,
              <Link to="/login" key="login">
                <Button size="large">Back to Login</Button>
              </Link>,
            ]}
          />
        </Card>
      </div>
    );
  }

  return (
    <AuthCard title="Reset Password">
      <Form layout="vertical" onFinish={onFinish}>
        <Form.Item
          name="newPassword"
          label="New Password"
          rules={passwordRules}
        >
          <Input.Password placeholder="Enter your new password" />
        </Form.Item>

        <Form.Item
          name="confirmNewPassword"
          label="Confirm New Password"
          dependencies={["newPassword"]}
          rules={confirmPasswordRules("newPassword")}
        >
          <Input.Password placeholder="Confirm your new password" />
        </Form.Item>

        <PasswordRequirements />

        <Form.Item style={{ marginBottom: "24px" }}>
          <Button
            type="primary"
            htmlType="submit"
            loading={resetPasswordLoading}
            block
            className="auth-btn"
          >
            Reset Password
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

export default ResetPasswordPage;
