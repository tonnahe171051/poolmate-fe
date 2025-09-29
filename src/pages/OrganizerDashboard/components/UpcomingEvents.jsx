import React from 'react';
import { Card, Tag, Empty, Spin } from 'antd';
import { 
  CalendarOutlined, 
  ClockCircleOutlined, 
  EnvironmentOutlined,
  UserOutlined
} from '@ant-design/icons';

const UpcomingEvents = ({ events, loading }) => {
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'upcoming':
        return 'Sắp diễn ra';
      case 'planning':
        return 'Đang chuẩn bị';
      case 'active':
        return 'Đang diễn ra';
      default:
        return status;
    }
  };

  return (
    <Card
      className="dashboard-card"
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <CalendarOutlined />
          Upcoming Events
        </div>
      }
      size="small"
    >
      <Spin spinning={loading}>
        {events && events.length > 0 ? (
          <div className="events-list">
            {events.map((event) => (
              <div key={event.id} className="event-item">
                <div className="event-header">
                  <span className="event-title">{event.title}</span>
                  <Tag 
                    className={`event-status ${event.status}`}
                    style={{ 
                      fontSize: '11px', 
                      fontWeight: '500',
                      padding: '3px 10px',
                      borderRadius: '12px',
                      backgroundColor: 
                        event.status === 'upcoming' ? '#e6f7ff' : 
                        event.status === 'planning' ? '#fff3cd' : 
                        event.status === 'active' ? '#f6ffed' : '#f5f5f5',
                      color: 
                        event.status === 'upcoming' ? '#003a8c' : 
                        event.status === 'planning' ? '#a16207' : 
                        event.status === 'active' ? '#135200' : '#595959',
                      border: 
                        event.status === 'upcoming' ? '1px solid #91d5ff' : 
                        event.status === 'planning' ? '1px solid #ffd666' : 
                        event.status === 'active' ? '1px solid #b7eb8f' : '1px solid #d9d9d9'
                    }}
                  >
                    {getStatusText(event.status)}
                  </Tag>
                </div>
                <div className="event-details">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '2px' }}>
                    <CalendarOutlined style={{ fontSize: '10px' }} />
                    {formatDate(event.date)}
                    <ClockCircleOutlined style={{ fontSize: '10px', marginLeft: '8px' }} />
                    {event.time}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '2px' }}>
                    <EnvironmentOutlined style={{ fontSize: '10px' }} />
                    {event.venue}
                  </div>
                </div>
                <div className="event-participants">
                  <UserOutlined style={{ fontSize: '10px', marginRight: '4px' }} />
                  {event.participants} participants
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
                View Calendar
              </button>
            </div>
          </div>
        ) : (
          <Empty 
            description="No upcoming events"
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            style={{ margin: '20px 0' }}
          />
        )}
      </Spin>
    </Card>
  );
};

export default UpcomingEvents;