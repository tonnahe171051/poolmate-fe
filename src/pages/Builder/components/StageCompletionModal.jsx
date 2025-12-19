import React, { useState, useEffect } from "react";
import {
  Modal,
  Table,
  Button,
  Radio,
  message,
  Spin,
  Alert,
  Space,
  Typography,
  Tag,
} from "antd";
import { CheckCircleOutlined, TrophyOutlined } from "@ant-design/icons";
import tournamentService from "../../../services/tournamentService";
import StageAssignmentModal from "./StageAssignmentModal";

const { Title, Text } = Typography;

const StageCompletionModal = ({
  visible,
  tournamentId,
  stageNo,
  onClose,
  onComplete,
  getContainer, // Add getContainer prop for fullscreen support
  style, // Add style prop to accept z-index from parent
}) => {
  const [loading, setLoading] = useState(false);
  const [completing, setCompleting] = useState(false);
  const [playerStats, setPlayerStats] = useState([]);
  const [stage2Type, setStage2Type] = useState("Automatic"); // Automatic | Manual
  const [assignmentModalVisible, setAssignmentModalVisible] = useState(false);
  const [manualAssignmentData, setManualAssignmentData] = useState(null);

  const fetchPlayerStats = async () => {
    try {
      setLoading(true);
      const response = await tournamentService.getPlayerStats(tournamentId);
      setPlayerStats(response || []);
    } catch (error) {
      console.error("Error fetching player stats:", error);
      message.error("Failed to load player statistics");
    } finally {
      setLoading(false);
    }
  };

  // Fetch player stats when modal opens
  useEffect(() => {
    if (visible && tournamentId) {
      fetchPlayerStats();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, tournamentId]);

  const handleComplete = async () => {
    // If Manual mode selected, open assignment modal first
    if (stage2Type === "Manual" && !manualAssignmentData) {
      setAssignmentModalVisible(true);
      return;
    }

    try {
      setCompleting(true);

      const requestData = {
        stage2: manualAssignmentData || {
          type: stage2Type,
          manualAssignments: null,
        },
      };

      const result = await tournamentService.completeStage(
        tournamentId,
        stageNo,
        requestData
      );

      message.success(
        result.createdStage2
          ? "Stage completed and next stage created!"
          : "Stage completed successfully!"
      );

      onComplete?.(result);
      onClose();
    } catch (error) {
      console.error("Error completing stage:", error);
      message.error(
        error.response?.data?.message || "Failed to complete stage"
      );
    } finally {
      setCompleting(false);
    }
  };

  // Handle assignment modal confirm
  const handleAssignmentConfirm = (assignmentData) => {
    setManualAssignmentData(assignmentData);
    setAssignmentModalVisible(false);

    // Automatically proceed with completion after manual assignment
    setTimeout(() => {
      completeWithManualData(assignmentData);
    }, 100);
  };

  // Complete stage with manual assignment data
  const completeWithManualData = async (assignmentData) => {
    try {
      setCompleting(true);

      const requestData = {
        stage2: assignmentData,
      };

      const result = await tournamentService.completeStage(
        tournamentId,
        stageNo,
        requestData
      );

      message.success(
        result.createdStage2
          ? "Stage completed and next stage created!"
          : "Stage completed successfully!"
      );

      onComplete?.(result);
      onClose();
    } catch (error) {
      console.error("Error completing stage:", error);
      message.error(
        error.response?.data?.message || "Failed to complete stage"
      );
    } finally {
      setCompleting(false);
    }
  };

  // Filter survivors (not eliminated players)
  const survivors = playerStats.filter((p) => !p.isEliminated);
  const eliminated = playerStats.filter((p) => p.isEliminated);

  const columns = [
    {
      title: "Rank",
      dataIndex: "placementRank",
      key: "rank",
      width: 70,
      render: (rank, record) => {
        if (rank === 1) {
          return (
            <Tag color="gold" icon={<TrophyOutlined />}>
              1st
            </Tag>
          );
        }
        if (rank === 2) {
          return (
            <Tag color="silver" icon={<TrophyOutlined />}>
              2nd
            </Tag>
          );
        }
        if (rank === 3) {
          return (
            <Tag color="orange" icon={<TrophyOutlined />}>
              3rd
            </Tag>
          );
        }
        return rank || "-";
      },
    },
    {
      title: "Player",
      dataIndex: "displayName",
      key: "name",
      width: 200,
    },
    {
      title: "Seed",
      dataIndex: "seed",
      key: "seed",
      width: 70,
      align: "center",
    },
    {
      title: "Matches",
      key: "matches",
      width: 100,
      align: "center",
      render: (_, record) => `${record.wins}-${record.losses}`,
    },
    {
      title: "Racks",
      key: "racks",
      width: 100,
      align: "center",
      render: (_, record) => `${record.racksWon} W - ${record.racksLost} L`,
    },
    {
      title: "Status",
      key: "status",
      width: 120,
      render: (_, record) =>
        record.isEliminated ? (
          <Tag color="red">Eliminated</Tag>
        ) : (
          <Tag color="green" icon={<CheckCircleOutlined />}>
            Active
          </Tag>
        ),
    },
  ];

  return (
    <Modal
      title={
        <Space>
          <TrophyOutlined style={{ color: "#1890ff" }} />
          <span>Complete Stage {stageNo}</span>
        </Space>
      }
      open={visible}
      onCancel={onClose}
      width={900}
      getContainer={getContainer || undefined} // Use custom container for fullscreen support
      style={style} // Forward style prop for z-index
      footer={[
        <Button key="cancel" onClick={onClose} disabled={completing}>
          Cancel
        </Button>,
        <Button
          key="complete"
          type="primary"
          icon={<CheckCircleOutlined />}
          onClick={handleComplete}
          loading={completing}
        >
          Complete Stage
        </Button>,
      ]}
    >
      {loading ? (
        <div style={{ textAlign: "center", padding: "40px 0" }}>
          <Spin size="large" />
        </div>
      ) : (
        <Space direction="vertical" size="large" style={{ width: "100%" }}>
          {/* Survivors Section */}
          <div>
            <Title level={5}>
              Survivors ({survivors.length}) - Advancing to Next Stage
            </Title>
            <Alert
              message={`${survivors.length} players will advance to the next stage`}
              type="success"
              showIcon
              style={{ marginBottom: 16 }}
            />
            <Table
              dataSource={survivors}
              columns={columns}
              rowKey="tournamentPlayerId"
              pagination={false}
              size="small"
            />
          </div>

          {/* Eliminated Section */}
          {eliminated.length > 0 && (
            <div>
              <Title level={5}>Eliminated Players ({eliminated.length})</Title>
              <Table
                dataSource={eliminated}
                columns={columns}
                rowKey="tournamentPlayerId"
                pagination={false}
                size="small"
              />
            </div>
          )}

          {/* Next Stage Configuration */}
          <div>
            <Title level={5}>Next Stage Configuration</Title>
            <Radio.Group
              value={stage2Type}
              onChange={(e) => setStage2Type(e.target.value)}
              style={{ width: "100%" }}
            >
              <Space direction="vertical">
                <Radio value="Automatic">
                  <Space direction="vertical" size={0}>
                    <Text strong>Automatic Seeding</Text>
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      System will automatically seed players based on their
                      current rankings
                    </Text>
                  </Space>
                </Radio>
                <Radio value="Manual">
                  <Space direction="vertical" size={0}>
                    <Text strong>Manual Assignment</Text>
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      Manually assign players to bracket positions via drag &
                      drop
                    </Text>
                  </Space>
                </Radio>
              </Space>
            </Radio.Group>
          </div>
        </Space>
      )}

      {/* Stage Assignment Modal */}
      <StageAssignmentModal
        visible={assignmentModalVisible}
        tournamentId={tournamentId}
        nextStageNo={stageNo + 1}
        onClose={() => setAssignmentModalVisible(false)}
        onConfirm={handleAssignmentConfirm}
        getContainer={getContainer} // Forward getContainer for nested modal
      />
    </Modal>
  );
};

export default StageCompletionModal;
