import React from "react";
import { useSearchParams, Link, useNavigate } from "react-router-dom";
import { Card, Typography, Result, Button, Form, Input, message } from "antd";
import { CloseCircleOutlined } from "@ant-design/icons";
import { useMutation } from "@tanstack/react-query";
import authService from "../../../services/authService";
import AuthCard from "../../../components/Auth/AuthCard";
import "../ConfirmEmail/confirmEmail.css";

const ResetPasswordPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const userId = searchParams.get("userId");
  const token = searchParams.get("token");

  const resetPasswordMutation = useMutation({
    mutationFn: authService.resetPassword,
    onSuccess: (response) => {
      message.success(
        "Password reset successfully! You can now login with your new password."
      );
      navigate("/login");
    },
    onError: (error) => {
      console.error("Reset password error:", error);
      message.error(
        error.message || "Failed to reset password. Please try again."
      );
    },
  });

  const onFinish = async (values) => {
    await resetPasswordMutation.mutateAsync({
      userId,
      token,
      newPassword: values.newPassword,
      confirmPassword: values.confirmNewPassword, // Thêm field này
    });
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
          rules={[
            { required: true, message: "Please enter your new password!" },
            { min: 6, message: "Password must be at least 6 characters long!" },
          ]}
        >
          <Input.Password placeholder="Enter your new password" />
        </Form.Item>

        <Form.Item
          name="confirmNewPassword"
          label="Confirm New Password"
          dependencies={["newPassword"]}
          rules={[
            { required: true, message: "Please confirm your new password!" },
            ({ getFieldValue }) => ({
              validator(_, value) {
                if (!value || getFieldValue("newPassword") === value) {
                  return Promise.resolve();
                }
                return Promise.reject(
                  new Error("The two passwords that you entered do not match!")
                );
              },
            }),
          ]}
        >
          <Input.Password placeholder="Confirm your new password" />
        </Form.Item>

        <Form.Item style={{ marginBottom: "24px" }}>
          <Button
            type="primary"
            htmlType="submit"
            loading={resetPasswordMutation.isPending}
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
