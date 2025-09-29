import React from 'react';
import { Card, Progress, Button, Tag, Empty, Spin } from 'antd';
import { 
  TrophyOutlined, 
  CalendarOutlined,
  EyeOutlined,
  EditOutlined,
  SettingOutlined
} from '@ant-design/icons';

const MyTournaments = ({ tournaments, loading }) => {
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric'
    });
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'active':
        return 'Đang diễn ra';
      case 'planning':
        return 'Đang chuẩn bị';
      case 'completed':
        return 'Đã kết thúc';
      default:
        return status;
    }
  };

  const getProgressColor = (progress) => {
    if (progress < 30) return '#ff4d4f';
    if (progress < 70) return '#E5B300';
    return '#52c41a';
  };

  const handleViewTournament = (tournament) => {
    console.log('View tournament:', tournament.name);
    // Navigate to tournament details
  };

  const handleEditTournament = (tournament) => {
    console.log('Edit tournament:', tournament.name);
    // Navigate to tournament edit
  };

  const handleManageTournament = (tournament) => {
    console.log('Manage tournament:', tournament.name);
    // Navigate to tournament management
  };

  return (
    <Card
      className="dashboard-card"
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <TrophyOutlined />
          My Tournaments
        </div>
      }
      extra={
        <Button 
          type="primary" 
          size="small"
          style={{ 
            background: 'rgba(255,255,255,0.2)', 
            border: '1px solid rgba(255,255,255,0.3)',
            color: '#ffffff'
          }}
        >
          Create New
        </Button>
      }
      size="small"
    >
      <Spin spinning={loading}>
        {tournaments && tournaments.length > 0 ? (
          <div className="tournaments-list">
            {tournaments.map((tournament) => (
              <div key={tournament.id} className="tournament-item">
                <div className="tournament-header">
                  <div>
                    <div className="tournament-name">{tournament.name}</div>
                    <div className="tournament-type">{tournament.type} tournament</div>
                  </div>
                  <Tag 
                    className={`tournament-status ${tournament.status}`}
                    style={{ 
                      fontSize: '12px', 
                      fontWeight: '500',
                      padding: '4px 12px',
                      borderRadius: '12px',
                      backgroundColor: 
                        tournament.status === 'active' ? '#f6ffed' : 
                        tournament.status === 'planning' ? '#fff3cd' : '#f5f5f5',
                      color: 
                        tournament.status === 'active' ? '#135200' : 
                        tournament.status === 'planning' ? '#a16207' : '#595959',
                      border: 
                        tournament.status === 'active' ? '1px solid #b7eb8f' : 
                        tournament.status === 'planning' ? '1px solid #ffd666' : '1px solid #d9d9d9'
                    }}
                  >
                    {getStatusText(tournament.status)}
                  </Tag>
                </div>

                <div className="tournament-stats">
                  <div className="tournament-stat">
                    <span className="tournament-stat-value">{tournament.participants}</span>
                    <span className="tournament-stat-label">Players</span>
                  </div>
                  <div className="tournament-stat">
                    <span className="tournament-stat-value">{tournament.matches}</span>
                    <span className="tournament-stat-label">Matches</span>
                  </div>
                </div>

                <div className="tournament-progress">
                  <div className="tournament-progress-label">
                    <span className="tournament-progress-text">Progress</span>
                    <span className="tournament-progress-percent">{tournament.progress}%</span>
                  </div>
                  <Progress 
                    percent={tournament.progress} 
                    showInfo={false}
                    strokeColor={getProgressColor(tournament.progress)}
                    strokeWidth={8}
                  />
                </div>

                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  marginTop: '16px',
                  paddingTop: '16px',
                  borderTop: '1px solid #f0f0f0'
                }}>
                  <div style={{ fontSize: '12px', color: '#8c8c8c' }}>
                    <CalendarOutlined style={{ marginRight: '4px' }} />
                    {formatDate(tournament.startDate)} - {formatDate(tournament.endDate)}
                  </div>
                  
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <Button 
                      size="small" 
                      icon={<EyeOutlined />}
                      onClick={() => handleViewTournament(tournament)}
                      style={{ border: 'none', background: 'none', color: '#8c8c8c' }}
                    />
                    <Button 
                      size="small" 
                      icon={<EditOutlined />}
                      onClick={() => handleEditTournament(tournament)}
                      style={{ border: 'none', background: 'none', color: '#8c8c8c' }}
                    />
                    <Button 
                      size="small" 
                      icon={<SettingOutlined />}
                      onClick={() => handleManageTournament(tournament)}
                      style={{ border: 'none', background: 'none', color: '#E5B300' }}
                    />
                  </div>
                </div>
              </div>
            ))}
            
            <div style={{ textAlign: 'center', marginTop: '20px' }}>
              <Button 
                type="link" 
                style={{ color: '#E5B300', padding: '0' }}
              >
                View All Tournaments
              </Button>
            </div>
          </div>
        ) : (
          <Empty 
            description="No tournaments created yet"
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            style={{ margin: '40px 0' }}
          >
            <Button 
              type="primary" 
              style={{ 
                background: '#E5B300', 
                borderColor: '#E5B300' 
              }}
            >
              Create Your First Tournament
            </Button>
          </Empty>
        )}
      </Spin>
    </Card>
  );
};

export default MyTournaments;