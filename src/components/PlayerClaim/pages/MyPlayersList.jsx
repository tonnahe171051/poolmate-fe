import React from 'react';
import { Card, Space, Typography, Tag, Button, Avatar, Empty } from 'antd';
import {
  UserOutlined,
  TrophyOutlined,
  MailOutlined,
  DeleteOutlined,
} from '@ant-design/icons';
import '../css/playerClaim.css';

const { Text, Title } = Typography;


const MyPlayersList = ({ players, onUnclaim, unclaimLoading }) => {
  if (!players || players.length === 0) {
    return (
      <div className="my-players-empty">
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description={
            <Text type="secondary">
              You don't have any player profiles yet. Check the suggested profiles above!
            </Text>
          }
        />
      </div>
    );
  }

  return (
    <div className="my-players-list">
      <div className="my-players-header">
        <Title level={4}>
          <TrophyOutlined /> My Player Profiles ({players.length})
        </Title>
      </div>
      <div className="players-grid">
        {players.map((player) => (
          <Card
            key={player.id}
            className="player-card"
            hoverable
            actions={[
              <Button
                type="text"
                danger
                icon={<DeleteOutlined />}
                onClick={() => onUnclaim(player.id)}
                loading={unclaimLoading[player.id]}
                size="small"
              >
                Unlink
              </Button>,
            ]}
          >
            <Card.Meta
              avatar={
                <Avatar
                  size={64}
                  icon={<UserOutlined />}
                  src={player.avatarUrl}
                  style={{ backgroundColor: '#1890ff' }}
                />
              }
              title={
                <div className="player-card-title">
                  <Text strong className="player-card-name">
                    {player.fullName || `${player.firstName || ''} ${player.lastName || ''}`.trim()}
                  </Text>
                </div>
              }
              description={
                <Space direction="vertical" size="small" style={{ width: '100%' }}>
                  <Text style={{ fontSize: '13px' }}>
                    <Text strong style={{ color: '#555' }}>Nickname: </Text>
                    <Text strong style={{ color: player.nickname ? '#1a5490' : '#aaa', fontStyle: player.nickname ? 'normal' : 'italic' }}>
                      "{player.nickname || 'Not updated'}"
                    </Text>
                  </Text>
                  <Text type="secondary" className="player-email" style={{ fontSize: '13px' }}>
                    <Text strong style={{ color: '#555' }}>Email: </Text>
                    <MailOutlined style={{ color: '#1a5490' }} /> <span style={{ color: player.email ? 'inherit' : '#aaa', fontStyle: player.email ? 'normal' : 'italic' }}>{player.email || 'Not updated'}</span>
                  </Text>
                  <Text type="secondary" style={{ fontSize: '12px' }}>
                    <Text strong style={{ color: '#555' }}>Phone: </Text>
                    📞 <span style={{ color: player.phone ? 'inherit' : '#aaa', fontStyle: player.phone ? 'normal' : 'italic' }}>{player.phone || 'Not updated'}</span>
                  </Text>
                  <Text type="secondary" style={{ fontSize: '12px' }}>
                    <Text strong style={{ color: '#555' }}>Location: </Text>
                    📍 <span style={{ color: (player.city || player.country) ? 'inherit' : '#aaa', fontStyle: (player.city || player.country) ? 'normal' : 'italic' }}>{player.city || 'Not updated'}, {player.country || 'Not updated'}</span>
                  </Text>
                  <Space wrap size="small">
                    <Tag color="blue" icon={<TrophyOutlined />}>
                      Skill Level: {player.skillLevel || <span style={{ color: '#aaa', fontStyle: 'italic' }}>Not updated</span>}
                    </Tag>
                    {player.fargoRating && (
                      <Tag color="green">Fargo: {player.fargoRating}</Tag>
                    )}
                  </Space>
                  {(player.wins !== undefined || player.losses !== undefined) && (
                    <div className="player-stats">
                      <Text type="secondary" style={{ fontSize: '12px' }}>
                        Record: {player.wins || 0}W - {player.losses || 0}L
                      </Text>
                    </div>
                  )}
                </Space>
              }
            />
          </Card>
        ))}
      </div>
    </div>
  );
};

export default MyPlayersList;
