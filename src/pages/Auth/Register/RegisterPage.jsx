import React from "react";
import { Form, Input, Button, Checkbox, Typography, Card } from "antd";
import { Link } from "react-router-dom";
import "./register.css";

const { Title } = Typography;

const RegisterPage = () => {
  return (
    <div className="register-bg">
      <div className="register-container">
        <Card className="register-card" bordered={false}>
          <Title
            level={2}
            style={{
              textAlign: "center",
              fontSize: "48px",
              fontWeight: "400",
            }}
          >
            Register
          </Title>
          <Form layout="vertical">
            <Form.Item
              name="email"
              label={<span style={{ fontSize: "16px" }}>Email</span>}
              rules={[
                {
                  required: true,
                  message: "Please input your email!",
                },
                {
                  type: "email",
                  message: "Please enter a valid email!",
                },
              ]}
            >
              <Input
                placeholder="Enter your email"
                style={{
                  height: "50px",
                  borderRadius: "8px",
                  fontSize: "16px",
                }}
              />
            </Form.Item>
            <Form.Item
              name="username"
              label={<span style={{ fontSize: "16px" }}>Username</span>}
              rules={[
                {
                  required: true,
                  message: "Please input your username!",
                },
                {
                  min: 3,
                  message: "Username must be at least 3 characters long!",
                },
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
                {
                  required: true,
                  message: "Please input your password!",
                },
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
            <Form.Item
              name="confirmPassword"
              label={<span style={{ fontSize: "16px" }}>Confirm Password</span>}
              dependencies={["password"]}
              rules={[
                {
                  required: true,
                  message: "Please confirm your password!",
                },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue("password") === value) {
                      return Promise.resolve();
                    }
                    return Promise.reject(
                      new Error(
                        "The two passwords that you entered do not match!"
                      )
                    );
                  },
                }),
              ]}
            >
              <Input.Password
                placeholder="Confirm your Password"
                style={{
                  height: "50px",
                  borderRadius: "8px",
                  fontSize: "16px",
                }}
              />
            </Form.Item>

            <Form.Item style={{ marginBottom: "24px" }}>
              <Button
                type="primary"
                htmlType="submit"
                className="register-btn"
                block
                style={{
                  fontWeight: "bold",
                  height: "50px",
                  borderRadius: "8px",
                  fontSize: "18px",
                }}
              >
                Register
              </Button>
            </Form.Item>
            <div className="register-login">
              <span style={{ color: "#999", fontSize: "16px" }}>
                Already have an Account ?{" "}
              </span>
              <Link
                to="/login"
                style={{ color: "#000", fontSize: "16px", fontWeight: "bold" }}
              >
                Login
              </Link>
            </div>
          </Form>
        </Card>
      </div>
    </div>
  );
};

export default RegisterPage;
