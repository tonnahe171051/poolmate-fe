import { CheckCircleOutlined, CloseCircleOutlined } from "@ant-design/icons";
import { useQuery } from "@tanstack/react-query";
import { Button, Card, Result, Spin, Typography } from "antd";
import { Link, useSearchParams } from "react-router-dom";
import authService from "../../../services/authService";
import "./confirmEmail.css";

const { Title } = Typography;

const ConfirmEmailPage = () => {
  const [searchParams] = useSearchParams();
  const userId = searchParams.get("userId");
  const token = searchParams.get("token");

  const { data, isLoading, error } = useQuery({
    queryKey: ["confirm-email", userId, token],
    queryFn: () => authService.confirmEmail({ userId, token }),
    enabled: !!(userId && token),
    retry: false,
    staleTime: Infinity, // Không cần refetch
  });

  // Early return for missing params
  if (!userId || !token) {
    return (
      <div className="confirm-email-container">
        <Card style={{ maxWidth: 500, width: "100%" }}>
          <Result
            status="error"
            title="Invalid Link"
            subTitle="Invalid confirmation link. Missing parameters."
            extra={[
              <Link to="/login" key="login">
                <Button type="primary" size="large">
                  Go to Login
                </Button>
              </Link>,
            ]}
          />
        </Card>
      </div>
    );
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="confirm-email-container">
        <Card style={{ textAlign: "center", padding: "40px" }}>
          <Spin size="large" />
          <Title level={3} style={{ marginTop: 16 }}>
            Confirming your email...
          </Title>
        </Card>
      </div>
    );
  }

  // Success/Error result
  const success = data?.status === "Success";
  const message = success
    ? "Email confirmed successfully! You can now login to your account."
    : error?.message || data?.message || "Email confirmation failed.";

  return (
    <div className="confirm-email-container">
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
