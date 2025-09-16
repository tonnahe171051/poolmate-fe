import React from "react";
import { Form, Input, Button, Checkbox, Typography, Card } from "antd";
import { Link } from "react-router-dom";
import "./login.css";

const { Title } = Typography;

const LoginPage = () => {
  return (
    <div className="login-bg">
      <div className="login-container">
        <Card className="login-card" bordered={false}>
          <Title
            level={2}
            style={{
              textAlign: "center",
              marginBottom: 32,
              color: "#000",
              fontSize: "48px",
              fontWeight: "400",
            }}
          >
            Login
          </Title>
          <Form layout="vertical">
            <Form.Item
              name="username"
              label={
                <span
                  style={{ color: "#000", fontSize: "16px", fontWeight: "400" }}
                >
                  Username
                </span>
              }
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
              label={
                <span
                  style={{ color: "#000", fontSize: "16px", fontWeight: "400" }}
                >
                  Password
                </span>
              }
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
