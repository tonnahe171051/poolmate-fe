import React, { useState } from "react";
import { Button, Card, Checkbox, Form, Input, message, Typography } from "antd";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../../contexts/AuthContext";
import "./login.css";

const { Title } = Typography;

const LoginPage = () => {
  const { login, loginLoading } = useAuth();
  const navigate = useNavigate();

  const onFinish = async (values) => {
    try {
      await login(values);
      message.success("Login successful!");
      navigate("/");
    } catch (error) {
      message.error(error.message || "Login failed. Please try again.");
    }
  };

  return (
    <div className="login-bg">
      <div className="login-container">
        <Card className="login-card" variant={false}>
          <Title
            level={2}
            style={{
              textAlign: "center",
              fontSize: "48px",
              fontWeight: "400",
            }}
          >
            Login
          </Title>
          <Form layout="vertical" onFinish={onFinish}>
            <Form.Item
              name="username"
              label={<span style={{ fontSize: "16px" }}>User name</span>}
              rules={[
                { required: true, message: "Please enter your username!" },
              ]}
            >
              <Input
                placeholder="Enter your user name"
                style={{
                  height: "50px",
                  borderRadius: "8px",
                  fontSize: "16px",
                }}
              />
            </Form.Item>
            <Form.Item
              name="password"
              label={<span style={{ fontSize: "16px" }}>Password</span>}
              rules={[
                { required: true, message: "Please enter your password!" },
              ]}
            >
              <Input.Password
                placeholder="Enter your Password"
                style={{
                  height: "50px",
                  borderRadius: "8px",
                  fontSize: "16px",
                }}
              />
            </Form.Item>
            <div className="login-options">
              <Checkbox style={{ fontSize: "14px" }}>Remember me</Checkbox>
              <Link
                to="/forgot-password"
                style={{ color: "#999", fontSize: "14px" }}
              >
                Forgot Password ?
              </Link>
            </div>
            <Form.Item style={{ marginBottom: "24px" }}>
              <Button
                type="primary"
                htmlType="submit"
                className="login-btn"
                loading={loginLoading}
                block
                style={{
                  fontWeight: "bold",
                  height: "50px",
                  borderRadius: "8px",
                  fontSize: "18px",
                }}
              >
                Login
              </Button>
            </Form.Item>
            <div className="login-register">
              <span style={{ color: "#999", fontSize: "16px" }}>
                Don't have an Account ?{" "}
              </span>
              <Link
                to="/register"
                style={{ color: "#000", fontSize: "16px", fontWeight: "bold" }}
              >
                Register
              </Link>
            </div>
          </Form>
        </Card>
      </div>
    </div>
  );
};

export default LoginPage;
