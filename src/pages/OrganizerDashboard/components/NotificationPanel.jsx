import React from 'react';
import { Card, Badge, Empty, Spin } from 'antd';
import { 
  BellOutlined, 
  TrophyOutlined, 
  UserOutlined, 
  CalendarOutlined,
  ExclamationCircleOutlined 
} from '@ant-design/icons';

const NotificationPanel = ({ notifications, loading }) => {
  const getNotificationIcon = (type) => {
    switch (type) {
      case 'tournament':
        return <TrophyOutlined style={{ color: '#E5B300' }} />;
      case 'player':
        return <UserOutlined style={{ color: '#52c41a' }} />;
      case 'match':
        return <CalendarOutlined style={{ color: '#1890ff' }} />;
      default:
        return <BellOutlined style={{ color: '#8c8c8c' }} />;
    }
  };

  const urgentCount = notifications?.filter(n => n.urgent).length || 0;

  return (
    <Card
      className="dashboard-card"
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <BellOutlined />
          Notifications
          {urgentCount > 0 && (
            <Badge count={urgentCount} style={{ backgroundColor: '#ff4d4f' }} />
          )}
        </div>
      }
      size="small"
    >
      <Spin spinning={loading}>
        {notifications && notifications.length > 0 ? (
          <div className="notifications-list">
            {notifications.map((notification) => (
              <div
                key={notification.id}
                className={`notification-item ${notification.urgent ? 'urgent' : ''}`}
              >
                <div className="notification-header">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {getNotificationIcon(notification.type)}
                    <span className="notification-title">
                      {notification.title}
                    </span>
                    {notification.urgent && (
                      <ExclamationCircleOutlined style={{ color: '#ff4d4f', fontSize: '12px' }} />
                    )}
                  </div>
                  <span className="notification-time">{notification.time}</span>
                </div>
                <div className="notification-message">
                  {notification.message}
                </div>
              </div>
            ))}
            <div style={{ textAlign: 'center', marginTop: '16px' }}>
              <button 
                style={{ 
                  background: 'none',
                  border: 'none',
                  color: '#E5B300', 
                  fontSize: '12px',
                  textDecoration: 'none',
                  cursor: 'pointer'
                }}
                onClick={() => {}}
              >
                View All Notifications
              </button>
            </div>
          </div>
        ) : (
          <Empty 
            description="No notifications"
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            style={{ margin: '20px 0' }}
          />
        )}
      </Spin>
    </Card>
  );
};

export default NotificationPanel;