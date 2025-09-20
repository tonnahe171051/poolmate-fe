import React from "react";
import { Layout, Menu, Button, Typography, Avatar } from "antd";
import { UserOutlined } from "@ant-design/icons";
import { Link } from "react-router-dom";
import "./header.css";
const { Header } = Layout;
const { Title } = Typography;

const items = [
  { key: "builder", label: "Builder" },
  { key: "community", label: "Community" },
  { key: "news", label: "News" },
  { key: "about", label: "About" },
];
const PoolmateHeader = ({ showUserInfo = false, userName = "User, Dat" }) => {
  return (
    <Header className="pm-header">
      <Link to="/" className="pm-header__logo">
        <Avatar
          src={require("../../assets/logo.jpg")}
          size={56}
          icon={<UserOutlined />}
        />
        <div>
          <Title>
            <span level={3} style={{ color: "#35374B", fontWeight: "600" }}>
              PoolMate
            </span>
          </Title>
        </div>
      </Link>
      <Menu mode="horizontal" items={items} className="pm-header__menu" />
      <div className="pm-header__auth">
        {showUserInfo ? (
          <Button
            type="primary"
            style={{
              border: "none",
              fontWeight: "bold",
              padding: "0 32px",
              backgroundColor: "#E5B300",
              color: "#F5F5F5"
            }}
          >
            {userName}
          </Button>
        ) : (
          <>
            <Link to="/login">
              <Button
                type="text"
                style={{ fontWeight: "bold", color: "#35374B", padding: "0 32px" }}
              >
                LOGIN
              </Button>
            </Link>
            <Link to="/register">
              <Button
                type="primary"
                style={{
                  border: "none",
                  fontWeight: "bold",
                  padding: "0 32px",
                }}
              >
                SIGN UP
              </Button>
            </Link>
          </>
        )}
      </div>
    </Header>
  );
};

export default PoolmateHeader;
