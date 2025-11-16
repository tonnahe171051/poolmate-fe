import React, { useState } from "react";
import {
  Card,
  List,
  Avatar,
  Typography,
  Input,
  Space,
  Tag,
  Empty,
  Button,
  Tooltip,
} from "antd";
import {
  UserOutlined,
  SearchOutlined,
  DragOutlined,
  PlusOutlined,
} from "@ant-design/icons";

const { Text } = Typography;
const { Search } = Input;

export const PlayerListPanel = ({
  availablePlayers = [],
  assignedPlayers = {},
  onAssignPlayer,
  onRemovePlayer,
}) => {
  const [searchText, setSearchText] = useState("");
  const [selectedPlayer, setSelectedPlayer] = useState(null);

  const filteredPlayers = availablePlayers.filter((player) => {
    const isAssigned = Object.values(assignedPlayers).some(
      (p) => p?.id === player.id
    );
    const matchesSearch =
      player.displayName?.toLowerCase().includes(searchText.toLowerCase()) ||
      player.nickname?.toLowerCase().includes(searchText.toLowerCase());
    return !isAssigned && matchesSearch;
  });

  const handlePlayerClick = (player) => {
    setSelectedPlayer(selectedPlayer?.id === player.id ? null : player);
  };

  const handleDragStart = (e, player) => {
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("application/json", JSON.stringify(player));
    setSelectedPlayer(player);
  };

  return (
    <Card
      title={
        <Space>
          <UserOutlined />
          <span>Available Players</span>
          <Tag color="blue">{filteredPlayers.length}</Tag>
        </Space>
      }
      size="small"
      style={{ height: "100%", position: "sticky", top: 16 }}
    >
      <Space direction="vertical" size={12} style={{ width: "100%" }}>
        {/* Search */}
        <Search
          placeholder="Search players..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          prefix={<SearchOutlined />}
          allowClear
        />

        {/* Selected Player Info */}
        {selectedPlayer && (
          <Card size="small" style={{ backgroundColor: "#e6f7ff" }}>
            <Space direction="vertical" size={4} style={{ width: "100%" }}>
              <Text strong>{selectedPlayer.displayName}</Text>
              {selectedPlayer.nickname && (
                <Text type="secondary" style={{ fontSize: 12 }}>
                  "{selectedPlayer.nickname}"
                </Text>
              )}
              <Text type="secondary" style={{ fontSize: 12 }}>
                Click on a match slot to assign this player
              </Text>
            </Space>
          </Card>
        )}

        {/* Player List */}
        <div style={{ maxHeight: 600, overflow: "auto" }}>
          {filteredPlayers.length === 0 ? (
            <Empty
              description="No available players"
              image={Empty.PRESENTED_IMAGE_SIMPLE}
            />
          ) : (
            <List
              dataSource={filteredPlayers}
              renderItem={(player) => (
                <List.Item
                  draggable
                  onDragStart={(e) => handleDragStart(e, player)}
                  onClick={() => handlePlayerClick(player)}
                  style={{
                    cursor: "grab",
                    padding: "8px 12px",
                    backgroundColor:
                      selectedPlayer?.id === player.id ? "#e6f7ff" : "white",
                    border:
                      selectedPlayer?.id === player.id
                        ? "1px solid #1890ff"
                        : "1px solid #f0f0f0",
                    borderRadius: 4,
                    marginBottom: 8,
                    transition: "all 0.3s",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = "#1890ff";
                  }}
                  onMouseLeave={(e) => {
                    if (selectedPlayer?.id !== player.id) {
                      e.currentTarget.style.borderColor = "#f0f0f0";
                    }
                  }}
                >
                  <List.Item.Meta
                    avatar={
                      <Avatar
                        icon={<UserOutlined />}
                        style={{ backgroundColor: "#1890ff" }}
                      />
                    }
                    title={
                      <Space>
                        <DragOutlined style={{ color: "#999" }} />
                        <Text strong>{player.displayName}</Text>
                        {player.seed && (
                          <Tag color="green" style={{ fontSize: 11 }}>
                            #{player.seed}
                          </Tag>
                        )}
                      </Space>
                    }
                    description={
                      <Space size={8} wrap>
                        {player.nickname && (
                          <Text type="secondary" style={{ fontSize: 12 }}>
                            "{player.nickname}"
                          </Text>
                        )}
                        {player.skillLevel && (
                          <Tag color="orange" style={{ fontSize: 11 }}>
                            Skill: {player.skillLevel}
                          </Tag>
                        )}
                        {player.country && (
                          <Text type="secondary" style={{ fontSize: 11 }}>
                            {player.country}
                          </Text>
                        )}
                      </Space>
                    }
                  />
                </List.Item>
              )}
            />
          )}
        </div>

        {/* Instructions */}
        <Card size="small" style={{ backgroundColor: "#f6ffed" }}>
          <Space direction="vertical" size={4}>
            <Text strong style={{ fontSize: 12 }}>
              How to assign players:
            </Text>
            <Text style={{ fontSize: 11 }}>
              1. Drag & drop player to match slot
            </Text>
            <Text style={{ fontSize: 11 }}>
              2. Or click player, then click match slot
            </Text>
          </Space>
        </Card>
      </Space>
    </Card>
  );
};
