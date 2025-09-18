import React, { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { Card, Typography, Spin, Result, Button } from "antd";
import { CheckCircleOutlined, CloseCircleOutlined } from "@ant-design/icons";
import axios from "axios";

const { Title } = Typography;

const ConfirmEmailPage = () => {
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const confirmEmail = async () => {
      const userId = searchParams.get("userId");
      const token = searchParams.get("token");

      if (!userId || !token) {
        setMessage("Invalid confirmation link. Missing parameters.");
        setLoading(false);
        setSuccess(false);
        return;
      }

      try {
        const response = await axios.get(
          `${process.env.REACT_APP_BACKEND_URL}/Auth/confirm-email`,
          {
            params: { userId, token },
          }
        );

        if (response.data.status === "Success") {
          setMessage(
            "Email confirmed successfully! You can now login to your account."
          );
          setSuccess(true);
        } else {
          setMessage(response.data.message || "Email confirmation failed.");
          setSuccess(false);
        }
      } catch (error) {
        console.error("Email confirmation error:", error);
        setMessage(
          error.response?.data?.message ||
            "Email confirmation failed. The link may be expired or invalid."
        );
        setSuccess(false);
      } finally {
        setLoading(false);
      }
    };

    confirmEmail();
  }, [searchParams]);

  if (loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          background: "#f5f5f5",
        }}
      >
        <Card style={{ textAlign: "center", padding: "40px" }}>
          <Spin size="large" />
          <Title level={3} style={{ marginTop: 16 }}>
            Confirming your email...
          </Title>
        </Card>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background: "#f5f5f5",
        padding: "20px",
      }}
    >
      <Card style={{ maxWidth: 500, width: "100%" }}>
        <Result
          icon={success ? <CheckCircleOutlined /> : <CloseCircleOutlined />}
          status={success ? "success" : "error"}
          title={success ? "Email Confirmed!" : "Confirmation Failed"}
          subTitle={message}
          extra={[
            <Link to="/login" key="login">
              <Button type="primary" size="large">
                Go to Login
              </Button>
            </Link>,
            <Link to="/" key="home">
              <Button size="large">Back to Home</Button>
            </Link>,
          ]}
        />
      </Card>
    </div>
  );
};

export default ConfirmEmailPage;
