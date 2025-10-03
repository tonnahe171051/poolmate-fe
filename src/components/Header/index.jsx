import { LogoutOutlined, UserOutlined, DashboardOutlined } from "@ant-design/icons";
import { Avatar, Button, Layout, Menu, Dropdown, Typography } from "antd";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import "./header.css";
const { Header } = Layout;
const { Title } = Typography;

const items = [
  { key: "builder", label: <Link to="/builder">Builder</Link> },
  { key: "community", label: "Community" },
  { key: "news", label: "News" },
  { key: "about", label: "About" },
];
const PoolmateHeader = ({ showUserInfo = false, userName = "User, Dat" }) => {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const dropdownItems = [
    {
      key: "profile",
      icon: <UserOutlined />,
      label: "Profile",
      onClick: () => navigate("/profile"),
    },
    {
      key: "dashboard",
      icon: <DashboardOutlined />,
      label: "Dashboard",
      onClick: () => navigate("/organizer-dashboard"),
    },
    {
      type: "divider",
    },
    {
      key: "changePassword",
      label: "Change Password",
      icon: <UserOutlined />,
      onClick: () => navigate("/change-password"),
    },
    {
      key: "logout",
      icon: <LogoutOutlined />,
      label: "Logout",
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
            <span level={3} style={{ color: "#35374B", fontWeight: "600" }}>
              PoolMate
            </span>
          </Title>
        </div>
      </Link>
      <Menu mode="horizontal" items={items} className="pm-header__menu" />
      <div className="pm-header__auth">
        {isAuthenticated && user ? (
          // Authenticated user với dropdown
          <>
            <span style={{ marginRight: "16px", color: "#35374B" }}>
              Welcome, {user?.username}!
            </span>
            <Dropdown
              menu={{ items: dropdownItems }}
              placement="bottomRight"
              arrow
            >
              <Button
                type="primary"
                style={{
                  border: "none",
                  fontWeight: "bold",
                  padding: "0 32px",
                  backgroundColor: "#E5B300",
                  color: "#F5F5F5",
                }}
              >
                <UserOutlined /> {user?.username}
              </Button>
            </Dropdown>
          </>
        ) : showUserInfo ? (
          // Profile page với mock user info
          <Button
            type="primary"
            style={{
              border: "none",
              fontWeight: "bold",
              padding: "0 32px",
              backgroundColor: "#E5B300",
              color: "#F5F5F5",
            }}
          >
            {userName}
          </Button>
        ) : (
          // Unauthenticated - show sign in/up buttons
          <>
            <Button
              type="default"
              style={{
                marginRight: "16px",
                fontWeight: "bold",
                padding: "0 32px",
                border: "2px solid #35374B",
                color: "#35374B",
              }}
              onClick={() => navigate("/login")}
            >
              Login
            </Button>
            <Button
              type="primary"
              style={{
                border: "none",
                fontWeight: "bold",
                padding: "0 32px",
                backgroundColor: "#E5B300",
                color: "#F5F5F5",
              }}
              onClick={() => navigate("/register")}
            >
              Register
            </Button>
          </>
        )}
      </div>
    </Header>
  );
};

export default PoolmateHeader;
