import React from "react";
import { Card, Typography } from "antd";
import "./authCard.css";

const { Title } = Typography;

const AuthCard = ({ title, children, className = "" }) => {
  return (
    <div className="auth-bg">
      <div className="auth-container">
        <Card className={`auth-card ${className}`} bordered={false}>
          <Title
            level={2}
            style={{
              textAlign: "center",
              fontSize: "48px",
              fontWeight: "400",
              marginBottom: "40px",
            }}
          >
            {title}
          </Title>
          {children}
        </Card>
      </div>
    </div>
  );
};

export default AuthCard;
