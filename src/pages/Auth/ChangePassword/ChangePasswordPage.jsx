import React from "react";
import { Button, Form, Input } from "antd";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../contexts/AuthContext";
import AuthCard from "../../../components/Auth/AuthCard";
import PasswordRequirements from "../../../components/Auth/PasswordRequirements/PasswordRequirements";
import {
  currentPasswordRules,
  passwordRules,
  confirmPasswordRules,
} from "../../../utils/validation/rules";

const ChangePasswordPage = () => {
  const navigate = useNavigate();
  const { changePassword, changePasswordLoading } = useAuth();

  const onFinish = async (values) => {
    try {
      await changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
        confirmPassword: values.confirmPassword,
      });
      navigate("/");
    } catch (error) {
      console.error("Change password failed:", error);
    }
  };

  return (
    <AuthCard title="Change Password">
      <Form layout="vertical" onFinish={onFinish}>
        <Form.Item
          name="currentPassword"
          label="Current Password"
          rules={currentPasswordRules}
        >
          <Input.Password placeholder="Enter your current password" />
        </Form.Item>

        <Form.Item
          name="newPassword"
          label="New Password"
          rules={passwordRules}
        >
          <Input.Password placeholder="Enter your new password" />
        </Form.Item>

        <Form.Item
          name="confirmPassword"
          label="Confirm New Password"
          rules={confirmPasswordRules("newPassword")}
        >
          <Input.Password placeholder="Confirm your new password" />
        </Form.Item>

        <PasswordRequirements title="New password requirements:" />

        <Form.Item style={{ marginBottom: "24px" }}>
          <Button
            type="primary"
            htmlType="submit"
            loading={changePasswordLoading}
            block
            className="auth-btn"
          >
            Change Password
          </Button>
        </Form.Item>
      </Form>
    </AuthCard>
  );
};

export default ChangePasswordPage;
