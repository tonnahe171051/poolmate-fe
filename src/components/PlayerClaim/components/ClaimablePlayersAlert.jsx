import React from 'react';
import { Alert, Button, Space, Typography, Tag } from 'antd';
import { TrophyOutlined, UserOutlined } from '@ant-design/icons';
import '../css/playerClaim.css';

const { Text } = Typography;

/**
 * Component hiển thị thông báo gợi ý các Player có thể claim
 * Hiển thị dưới dạng Alert banner với danh sách Players
 */
const ClaimablePlayersAlert = ({ players, onClaim, claimLoading }) => {
  if (!players || players.length === 0) {
    return null;
  }

  return (
    <div className="claimable-players-alert">
      <Alert
        message={
          <div className="alert-header">
            <TrophyOutlined style={{ fontSize: '20px', marginRight: '8px' }} />
            <Text strong style={{ fontSize: '16px' }}>
              🎉 We found {players.length} player profile(s) matching your email!
            </Text>
          </div>
        }
        description={
          <div className="claimable-players-list">
            {players.map((player) => (
              <div key={player.id} className="claimable-player-item">
                <div className="player-info">
                  <UserOutlined className="player-icon" />
                  <div className="player-details">
                    <Text strong className="player-name">
                      {player.fullName || `${player.firstName || ''} ${player.lastName || ''}`.trim()}
                    </Text>
                    <Space size="small" style={{ marginTop: '4px' }}>
                      {player.skillLevel && (
                        <Tag color="blue">Skill: {player.skillLevel}</Tag>
                      )}
                      {player.fargoRating && (
                        <Tag color="green">Fargo: {player.fargoRating}</Tag>
                      )}
                      {player.email && (
                        <Text type="secondary" style={{ fontSize: '12px' }}>
                          {player.email}
                        </Text>
                      )}
                      {(player.city || player.country) && (
                        <Text type="secondary" style={{ fontSize: '12px' }}>
                          📍 {player.city}{player.city && player.country ? ', ' : ''}{player.country}
                        </Text>
                      )}
                    </Space>
                  </div>
                </div>
                <Space>
                  <Button
                    type="primary"
                    size="small"
                    onClick={() => onClaim(player.id)}
                    loading={claimLoading[player.id]}
                  >
                    Claim Now
                  </Button>
                  <Button size="small" type="text">
                    Skip
                  </Button>
                </Space>
              </div>
            ))}
          </div>
        }
        type="info"
        showIcon={false}
        closable
        className="claimable-alert"
      />
    </div>
  );
};

export default ClaimablePlayersAlert;
