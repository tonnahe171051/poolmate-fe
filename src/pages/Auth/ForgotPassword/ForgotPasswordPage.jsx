import React from "react";
import { Button, Form, Input, message } from "antd";
import { Link } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import authService from "../../../services/authService";
import AuthCard from "../../../components/Auth/AuthCard";

const ForgotPasswordPage = () => {
  const forgotPasswordMutation = useMutation({
    mutationFn: authService.forgotPassword,
    onSuccess: (response) => {
      message.success(
        response.message ||
          "Password reset email sent! Please check your email for instructions."
      );
    },
    onError: (error) => {
      message.error(
        error.message || "Failed to send reset email. Please try again."
      );
    },
  });

  const onFinish = async (values) => {
    await forgotPasswordMutation.mutateAsync(values.email);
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
            loading={forgotPasswordMutation.isPending}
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
