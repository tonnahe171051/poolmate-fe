import React from "react";
import { Button, Form, Input, message } from "antd";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../../contexts/AuthContext";
import AuthCard from "../../../components/Auth/AuthCard";

const RegisterPage = () => {
  const { register, registerLoading } = useAuth();
  const navigate = useNavigate();

  const onFinish = async (values) => {
    try {
      const response = await register({
        username: values.username,
        email: values.email,
        password: values.password,
        confirmPassword: values.confirmPassword,
      });

      message.success(
        response.message ||
          "Registration successful! Please check your email to verify your account."
      );
      navigate("/login");
    } catch (error) {
      console.error("Registration failed:", error);
      message.error(error.message || "Registration failed. Please try again.");
    }
  };

  return (
    <AuthCard title="Register">
      <Form layout="vertical" onFinish={onFinish}>
        <Form.Item
          name="email"
          label="Email"
          rules={[
            { required: true, message: "Please input your email!" },
            { type: "email", message: "Please enter a valid email!" },
          ]}
        >
          <Input placeholder="Enter your email" />
        </Form.Item>

        <Form.Item
          name="username"
          label="Username"
          rules={[
            { required: true, message: "Please input your username!" },
            { min: 3, message: "Username must be at least 3 characters long!" },
          ]}
        >
          <Input placeholder="Enter your user name" />
        </Form.Item>

        <Form.Item
          name="password"
          label="Password"
          rules={[{ required: true, message: "Please input your password!" }]}
        >
          <Input.Password placeholder="Enter your Password" />
        </Form.Item>

        <Form.Item
          name="confirmPassword"
          label="Confirm Password"
          dependencies={["password"]}
          rules={[
            { required: true, message: "Please confirm your password!" },
            ({ getFieldValue }) => ({
              validator(_, value) {
                if (!value || getFieldValue("password") === value) {
                  return Promise.resolve();
                }
                return Promise.reject(
                  new Error("The two passwords that you entered do not match!")
                );
              },
            }),
          ]}
        >
          <Input.Password placeholder="Confirm your Password" />
        </Form.Item>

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
