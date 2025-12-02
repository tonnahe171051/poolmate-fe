import { useState } from 'react';
import { Layout, Menu, Typography } from 'antd';
import {
  DashboardOutlined,
  UserOutlined,
  TeamOutlined,
  SettingOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
} from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import './AdminLayout.css';

const { Sider, Content } = Layout;
const { Text } = Typography;

const AdminLayout = ({ children }) => {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    {
      key: '/dashboard',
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
