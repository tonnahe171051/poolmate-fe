import React from "react";
import { Layout, Menu, Button, Typography, Avatar, Dropdown } from "antd";
import { UserOutlined, LogoutOutlined } from "@ant-design/icons";
import { Link, useNavigate } from "react-router-dom";
import "./header.css";
import { useAuth } from "../../contexts/AuthContext";

const { Header } = Layout;
const { Title } = Typography;

const items = [
  { key: "builder", label: "Builder" },
  { key: "community", label: "Community" },
  { key: "news", label: "News" },
  { key: "about", label: "About" },
];

const PoolmateHeader = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  // Debug log để kiểm tra state
  console.log("Header - isAuthenticated:", isAuthenticated);
  console.log("Header - user:", user);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const userMenuItems = [
    { key: "profile", label: "Profile", icon: <UserOutlined /> },
    {
      key: "changePassword",
      label: "Change Password",
      icon: <UserOutlined />,
      onClick: () => navigate("/change-password"),
    },
    {
      key: "logout",
      label: "Logout",
      icon: <LogoutOutlined />,
      onClick: handleLogout,
    },
  ];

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
            <span level={3} style={{ color: "#35374B" }}>
              PoolMate
            </span>
          </Title>
        </div>
      </Link>
      <Menu mode="horizontal" items={items} className="pm-header__menu" />
      <div className="pm-header__auth">
        {isAuthenticated ? (
          <>
            <span
              style={{ marginRight: 16, fontWeight: "bold", color: "#35374B" }}
            >
              Welcome, {user?.username}
            </span>
            <Dropdown
              menu={{ items: userMenuItems }}
              placement="bottomRight"
              trigger={["click"]}
            >
              <Avatar
                size={40}
                icon={<UserOutlined />}
                style={{ cursor: "pointer", backgroundColor: "#F2C94C" }}
              />
            </Dropdown>
          </>
        ) : (
          <>
            <Link to="/login">
              <Button
                type="text"
                style={{
                  fontWeight: "bold",
                  color: "#35374B",
                  padding: "0 32px",
                }}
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
