import {
  LogoutOutlined,
  UserOutlined,
  DashboardOutlined,
  LockOutlined,
} from "@ant-design/icons";
import { Avatar, Button, Layout, Menu, Dropdown, Typography, Spin } from "antd";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import "./header.css";

const { Header } = Layout;
const { Title } = Typography;

const items = [
  { key: "builder", label: <Link to="/builder">Builder</Link> },
  { key: "tournament", label: <Link to="/tournaments">Tournaments</Link> },
  { key: "players", label: <Link to="/players">Players</Link> },
  { key: "about", label: "About" },
];

const PoolmateHeader = ({ showUserInfo = false, userName = "User, Dat" }) => {
  const { isAuthenticated, user, logout, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Check if current page is admin page
  const isAdminPage = location.pathname.startsWith('/admin');
  const isAdmin = user?.roles?.includes('Admin');

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  // Dropdown items cho Admin khi ở trang Admin (chỉ Change Password và Logout)
  const adminDropdownItems = [
    {
      key: "changePassword",
      label: "Change Password",
      icon: <LockOutlined />,
      onClick: () => navigate("/change-password"),
    },
    {
      type: "divider",
    },
    {
      key: "logout",
      icon: <LogoutOutlined />,
      label: "Logout",
      onClick: handleLogout,
    },
  ];

  // Dropdown items cho user thường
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
      onClick: () => navigate("/dashboard"),
    },
    {
      type: "divider",
    },
    {
      key: "changePassword",
      label: "Change Password",
      icon: <LockOutlined />,
      onClick: () => navigate("/change-password"),
    },
    {
      key: "logout",
      icon: <LogoutOutlined />,
      label: "Logout",
      onClick: handleLogout,
    },
  ];

  // Show loading spinner while checking auth
  const renderAuthSection = () => {
    if (loading) {
      return (
        <div style={{ display: "flex", alignItems: "center" }}>
          <Spin size="small" />
          <span style={{ marginLeft: 8, color: "#35374B" }}>Loading...</span>
        </div>
      );
    }

    if (isAuthenticated && user) {
      // Chọn dropdown items phù hợp: Admin ở trang admin chỉ có Change Password + Logout
      const currentDropdownItems = (isAdmin && isAdminPage) ? adminDropdownItems : dropdownItems;
      
      return (
        <>
          <span style={{ marginRight: "16px", color: "#35374B" }}>
            Welcome, {user?.username}!
          </span>
          <Dropdown
            menu={{ items: currentDropdownItems }}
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
      );
    }

    if (showUserInfo) {
      return (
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
      );
    }

    return (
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
    );
  };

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
      {/* Ẩn menu khi ở trang Admin */}
      {!isAdminPage && (
        <Menu mode="horizontal" items={items} className="pm-header__menu" />
      )}
      <div className="pm-header__auth">{renderAuthSection()}</div>
    </Header>
  );
};

export default PoolmateHeader;
