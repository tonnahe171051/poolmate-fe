import React, { useState, useEffect } from "react";
import {
  Card,
  Button,
  InputNumber,
  message,
  Spin,
  Tag,
  Space,
  Typography,
} from "antd";
import {
  PlusOutlined,
  MinusOutlined,
  CheckOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import liveScoreService from "../../../services/liveScoreService";
import "./liveScoreControl.css";

const { Text, Title } = Typography;

const LiveScoreControl = ({ tournamentId, table }) => {
  const [activeMatch, setActiveMatch] = useState(null);
  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState(false);

  // Fetch active match for this table
  const fetchActiveMatch = async () => {
    if (!table?.id) return;

    try {
      setLoading(true);
      const match = await liveScoreService.getActiveMatchForTable(
        tournamentId,
        table.id
      );
      setActiveMatch(match);
    } catch (error) {
      console.error("Error fetching active match:", error);
      message.error("Failed to load match data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActiveMatch();
  }, [tournamentId, table?.id]);

  // Update score for a player (+1 rack)
  const handleScoreIncrement = async (playerSide) => {
    if (!activeMatch) return;

    const currentScoreP1 = activeMatch.scoreP1 || 0;
    const currentScoreP2 = activeMatch.scoreP2 || 0;

    const newScoreP1 = playerSide === 1 ? currentScoreP1 + 1 : currentScoreP1;
    const newScoreP2 = playerSide === 2 ? currentScoreP2 + 1 : currentScoreP2;

    try {
      setUpdating(true);
      const response = await liveScoreService.updateLiveScore(activeMatch.id, {
        scoreP1: newScoreP1,
        scoreP2: newScoreP2,
        rowVersion: activeMatch.rowVersion,
      });

      setActiveMatch(response.match);
      message.success("Score updated");
    } catch (error) {
      console.error("Error updating score:", error);
      if (error.response?.status === 409) {
        message.error("Match data has changed. Refreshing...");
        fetchActiveMatch();
      } else {
        message.error("Failed to update score");
      }
    } finally {
      setUpdating(false);
    }
  };

  // Decrement score (-1 rack)
  const handleScoreDecrement = async (playerSide) => {
    if (!activeMatch) return;

    const currentScoreP1 = activeMatch.scoreP1 || 0;
    const currentScoreP2 = activeMatch.scoreP2 || 0;

    const newScoreP1 =
      playerSide === 1 ? Math.max(0, currentScoreP1 - 1) : currentScoreP1;
    const newScoreP2 =
      playerSide === 2 ? Math.max(0, currentScoreP2 - 1) : currentScoreP2;

    try {
      setUpdating(true);
      const response = await liveScoreService.updateLiveScore(activeMatch.id, {
        scoreP1: newScoreP1,
        scoreP2: newScoreP2,
        rowVersion: activeMatch.rowVersion,
      });

      setActiveMatch(response.match);
      message.success("Score updated");
    } catch (error) {
      console.error("Error updating score:", error);
      if (error.response?.status === 409) {
        message.error("Match data has changed. Refreshing...");
        fetchActiveMatch();
      } else {
        message.error("Failed to update score");
      }
    } finally {
      setUpdating(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "NotStarted":
        return "default";
      case "InProgress":
        return "processing";
      case "Completed":
        return "success";
      default:
        return "default";
    }
  };

  if (loading) {
    return (
      <Card className="live-score-control">
        <div style={{ textAlign: "center", padding: "40px 0" }}>
          <Spin />
          <p style={{ marginTop: 16 }}>Loading match...</p>
        </div>
      </Card>
    );
  }

  if (!activeMatch) {
    return (
      <Card className="live-score-control">
        <div style={{ textAlign: "center", padding: "40px 0" }}>
          <Text type="secondary">No active match on {table?.label}</Text>
          <br />
          <Button
            icon={<ReloadOutlined />}
            onClick={fetchActiveMatch}
            style={{ marginTop: 16 }}
          >
            Refresh
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <Card
      className="live-score-control"
      title={
        <Space direction="vertical" size={0}>
          <Space>
            <Text strong>Table {table?.label}</Text>
            <Tag color={getStatusColor(activeMatch.status)}>
              {activeMatch.status}
            </Tag>
          </Space>
          <Text type="secondary" style={{ fontSize: 12 }}>
            Race to {activeMatch.raceTo}
          </Text>
        </Space>
      }
      extra={
        <Button
          size="small"
          icon={<ReloadOutlined />}
          onClick={fetchActiveMatch}
          loading={loading}
        />
      }
    >
      <div className="score-control-container">
        {/* Player 1 */}
        <div className="player-section">
          <div className="player-info">
            <Text strong>{activeMatch.player1?.name || "TBD"}</Text>
            {activeMatch.player1?.country && (
              <Text type="secondary" style={{ fontSize: 12 }}>
                {activeMatch.player1.country}
              </Text>
            )}
          </div>
          <div className="score-display">
            <Text style={{ fontSize: 32, fontWeight: "bold" }}>
              {activeMatch.scoreP1 || 0}
            </Text>
          </div>
          <Space>
            <Button
              icon={<MinusOutlined />}
              onClick={() => handleScoreDecrement(1)}
              disabled={updating || !activeMatch.scoreP1}
              danger
            />
            <Button
              icon={<PlusOutlined />}
              onClick={() => handleScoreIncrement(1)}
              disabled={updating}
              type="primary"
            />
          </Space>
        </div>

        <div className="vs-divider">
          <Text type="secondary">VS</Text>
        </div>

        {/* Player 2 */}
        <div className="player-section">
          <div className="player-info">
            <Text strong>{activeMatch.player2?.name || "TBD"}</Text>
            {activeMatch.player2?.country && (
              <Text type="secondary" style={{ fontSize: 12 }}>
                {activeMatch.player2.country}
              </Text>
            )}
          </div>
          <div className="score-display">
            <Text style={{ fontSize: 32, fontWeight: "bold" }}>
              {activeMatch.scoreP2 || 0}
            </Text>
          </div>
          <Space>
            <Button
              icon={<MinusOutlined />}
              onClick={() => handleScoreDecrement(2)}
              disabled={updating || !activeMatch.scoreP2}
              danger
            />
            <Button
              icon={<PlusOutlined />}
              onClick={() => handleScoreIncrement(2)}
              disabled={updating}
              type="primary"
            />
          </Space>
        </div>
      </div>
    </Card>
  );
};

export default LiveScoreControl;
