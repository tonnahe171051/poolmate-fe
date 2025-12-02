import { useState, useEffect } from 'react';
import { Layout, Menu, Typography, Spin, Result, Button } from 'antd';
import {
  DashboardOutlined,
  UserOutlined,
  TeamOutlined,
  SettingOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
} from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';
import './AdminLayout.css';

const { Sider, Content } = Layout;
const { Text } = Typography;

const AdminLayout = ({ children }) => {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, loading, isAuthenticated } = useAuth();

  // Kiểm tra quyền Admin
  const isAdmin = user?.roles?.includes('Admin');

  // Redirect nếu không phải Admin
  useEffect(() => {
    if (!loading && (!isAuthenticated || !isAdmin)) {
      navigate('/login', { replace: true });
    }
  }, [loading, isAuthenticated, isAdmin, navigate]);

  // Hiển thị loading khi đang kiểm tra auth
  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <Spin size="large" tip="Loading..." />
      </div>
    );
  }

  // Hiển thị access denied nếu không phải Admin
  if (!isAuthenticated || !isAdmin) {
    return (
      <Result
        status="403"
        title="403"
        subTitle="Sorry, you are not authorized to access this page."
        extra={
          <Button type="primary" onClick={() => navigate('/')}>
            Back Home
          </Button>
        }
      />
    );
  }

  const menuItems = [
    {
      key: '/admin/dashboard',
      icon: <DashboardOutlined />,
      label: 'Dashboard',
      onClick: () => navigate('/admin/dashboard'),
    },
    {
      key: '/admin/users',
      icon: <UserOutlined />,
      label: 'Manage Users',
      onClick: () => navigate('/admin/users'),
    },
    {
      key: '/admin/players',
      icon: <TeamOutlined />,
      label: 'Manage Players',
      onClick: () => navigate('/admin/players'),
    },
    {
      key: '/admin/settings',
      icon: <SettingOutlined />,
      label: 'Settings',
      onClick: () => navigate('/admin/settings'),
      disabled: true,
    },
  ];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        trigger={null}
        className="admin-sider"
        breakpoint="lg"
        collapsedWidth={80}
        width={250}
      >
        <div className="admin-logo">
          {!collapsed ? (
            <div>
              <Text strong style={{ color: 'white', fontSize: '18px', display: 'block', lineHeight: '1.2' }}>
                Admin Panel
              </Text>
              <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: '12px' }}>
                Management System
              </Text>
            </div>
          ) : (
            <Text strong style={{ color: 'white', fontSize: '16px' }}>
              AP
            </Text>
          )}
        </div>
        <Menu
          theme="light"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          className="admin-menu"
        />
        <div className="collapse-trigger" onClick={() => setCollapsed(!collapsed)}>
          {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          {!collapsed && <span style={{ marginLeft: '8px', fontSize: '13px' }}>Collapse</span>}
        </div>
      </Sider>
      <Layout>
        <Content style={{ margin: 0, background: '#f9fafb' }}>
          {children}
        </Content>
      </Layout>
    </Layout>
  );
};

export default AdminLayout;
