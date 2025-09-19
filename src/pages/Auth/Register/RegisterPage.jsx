import { Button, Card, Form, Input, message, Typography } from "antd";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../../contexts/AuthContext";
import "./register.css";

const { Title } = Typography;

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
    <div className="register-bg">
      <div className="register-container">
        <Card className="register-card" variant={false}>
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
          <Form layout="vertical" onFinish={onFinish}>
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
                loading={registerLoading}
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
