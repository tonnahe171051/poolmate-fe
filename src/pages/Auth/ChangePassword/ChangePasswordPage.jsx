import React from "react";
import { Button, Form, Input, message } from "antd";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../contexts/AuthContext";
import AuthCard from "../../../components/Auth/AuthCard";

const ChangePasswordPage = () => {
  const navigate = useNavigate();
  const { changePassword, changePasswordLoading } = useAuth();

  const onFinish = async (values) => {
    try {
      await changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      message.success("Password changed successfully!");
      navigate("/profile");
    } catch (error) {
      message.error(error.message || "Failed to change password.");
    }
  };

  return (
    <AuthCard title="Change Password">
      <Form layout="vertical" onFinish={onFinish}>
        <Form.Item
          name="currentPassword"
          label="Current Password"
          rules={[
            { required: true, message: "Please enter your current password!" },
          ]}
        >
          <Input.Password placeholder="Enter your current password" />
        </Form.Item>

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
