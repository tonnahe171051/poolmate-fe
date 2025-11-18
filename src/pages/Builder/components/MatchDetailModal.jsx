import React, { useState } from "react";
import {
  Modal,
  Row,
  Col,
  Card,
  Space,
  Typography,
  Button,
  InputNumber,
  Select,
  Tag,
  Divider,
  Alert,
  DatePicker,
} from "antd";
import {
  TrophyOutlined,
  ClockCircleOutlined,
  EnvironmentOutlined,
  EditOutlined,
  SaveOutlined,
  CloseOutlined,
} from "@ant-design/icons";
import CountryFlag from "../../../components/common/CountryFlag";
import dayjs from "dayjs";
import "./matchDetailModal.css";

const { Text, Title } = Typography;
const { Option } = Select;

const MatchDetailModal = ({
  visible,
  match,
  tournament,
  onClose,
  onUpdate,
}) => {
  const [editMode, setEditMode] = useState(false);
  const [scoreP1, setScoreP1] = useState(match?.scoreP1 || 0);
  const [scoreP2, setScoreP2] = useState(match?.scoreP2 || 0);
  const [tableId, setTableId] = useState(match?.tableId || null);
  const [scheduledDate, setScheduledDate] = useState(
    match?.scheduledUtc ? dayjs(match.scheduledUtc) : null
  );

  // Reset when match changes
  React.useEffect(() => {
    if (match) {
      setScoreP1(match.scoreP1 || 0);
      setScoreP2(match.scoreP2 || 0);
      setTableId(match.tableId || null);
      setScheduledDate(match.scheduledUtc ? dayjs(match.scheduledUtc) : null);
      setEditMode(false);
    }
  }, [match]);

  if (!match) return null;

  const handleSave = async () => {
    // TODO: API call to update match
    console.log("💾 Saving match:", {
      matchId: match.id,
      scoreP1,
      scoreP2,
      tableId,
      scheduledDate: scheduledDate?.toISOString(),
    });

    // Simulate API call
    setTimeout(() => {
      setEditMode(false);
      onUpdate?.();
    }, 500);
  };

  const handleCancel = () => {
    setScoreP1(match.scoreP1 || 0);
    setScoreP2(match.scoreP2 || 0);
    setTableId(match.tableId || null);
    setScheduledDate(match.scheduledUtc ? dayjs(match.scheduledUtc) : null);
    setEditMode(false);
  };

  const getStatusColor = (status) => {
    const colors = {
      NotStarted: "default",
      InProgress: "processing",
      Completed: "success",
      Cancelled: "error",
    };
    return colors[status] || "default";
  };

  const getStatusText = (status) => {
    const texts = {
      NotStarted: "Not Started",
      InProgress: "In Progress",
      Completed: "Completed",
      Cancelled: "Cancelled",
    };
    return texts[status] || status;
  };

  const renderPlayerCard = (player, score, isWinner) => (
    <Card
      size="small"
      className={`match-player-card ${
        isWinner ? "match-player-card--winner" : ""
      }`}
    >
      <Space direction="vertical" size={8} style={{ width: "100%" }}>
        <Space>
          {player?.country && (
            <CountryFlag countryCode={player.country} size="medium" />
          )}
          <Title level={4} style={{ margin: 0 }}>
            {player?.name || "TBD"}
          </Title>
          {isWinner && <TrophyOutlined style={{ color: "#faad14" }} />}
        </Space>

        {player && (
          <Space size={16} wrap>
            <Text type="secondary">Seed: {player.seed || "-"}</Text>
            {player.fargoRating && (
              <Text type="secondary">FR: {player.fargoRating}</Text>
            )}
          </Space>
        )}

        <Divider style={{ margin: "8px 0" }} />

        <div className="match-score">
          <Text type="secondary">Score:</Text>
          {editMode ? (
            <InputNumber
              min={0}
              value={score}
              onChange={(val) =>
                player === match.player1 ? setScoreP1(val) : setScoreP2(val)
              }
              style={{ width: 80 }}
            />
          ) : (
            <Title
              level={2}
              style={{ margin: 0, color: isWinner ? "#52c41a" : "#8c8c8c" }}
            >
              {score}
            </Title>
          )}
        </div>
      </Space>
    </Card>
  );

  const isPlayer1Winner = match.winner?.tpId === match.player1?.tpId;
  const isPlayer2Winner = match.winner?.tpId === match.player2?.tpId;

  return (
    <Modal
      title={
        <Space>
          <TrophyOutlined />
          <span>Match Details - Round {match.roundNo + 1}</span>
        </Space>
      }
      open={visible}
      onCancel={onClose}
      width={800}
      footer={
        editMode ? (
          <Space>
            <Button icon={<CloseOutlined />} onClick={handleCancel}>
              Cancel
            </Button>
            <Button type="primary" icon={<SaveOutlined />} onClick={handleSave}>
              Save Changes
            </Button>
          </Space>
        ) : (
          <Space>
            <Button onClick={onClose}>Close</Button>
            <Button
              type="primary"
              icon={<EditOutlined />}
              onClick={() => setEditMode(true)}
              disabled={match.status === "Completed"}
            >
              Edit Match
            </Button>
          </Space>
        )
      }
      className="match-detail-modal"
    >
      <Space direction="vertical" size={16} style={{ width: "100%" }}>
        {/* Match Status */}
        <Card size="small">
          <Row gutter={[16, 16]}>
            <Col span={12}>
              <Space>
                <Text type="secondary">Status:</Text>
                <Tag color={getStatusColor(match.status)}>
                  {getStatusText(match.status)}
                </Tag>
              </Space>
            </Col>
            <Col span={12}>
              <Space>
                <Text type="secondary">Bracket:</Text>
                <Tag color={match.bracket === "Winners" ? "blue" : "orange"}>
                  {match.bracket}
                </Tag>
              </Space>
            </Col>
            <Col span={12}>
              <Space>
                <Text type="secondary">Position:</Text>
                <Text strong>{match.positionInRound + 1}</Text>
              </Space>
            </Col>
            <Col span={12}>
              <Space>
                <Text type="secondary">Race To:</Text>
                <Text strong>{match.raceTo || "-"}</Text>
              </Space>
            </Col>
          </Row>
        </Card>

        {/* Schedule & Table */}
        <Card
          size="small"
          title={
            <Space>
              <ClockCircleOutlined /> Schedule & Table
            </Space>
          }
        >
          <Row gutter={[16, 16]}>
            <Col span={12}>
              <Space direction="vertical" size={4}>
                <Text type="secondary">Scheduled Time:</Text>
                {editMode ? (
                  <DatePicker
                    showTime
                    value={scheduledDate}
                    onChange={setScheduledDate}
                    format="YYYY-MM-DD HH:mm"
                    style={{ width: "100%" }}
                  />
                ) : (
                  <Text strong>
                    {match.scheduledDisplay || "Not scheduled"}
                  </Text>
                )}
              </Space>
            </Col>
            <Col span={12}>
              <Space direction="vertical" size={4}>
                <Text type="secondary">Table:</Text>
                {editMode ? (
                  <Select
                    value={tableId}
                    onChange={setTableId}
                    placeholder="Select table"
                    style={{ width: "100%" }}
                  >
                    <Option value={1}>Table 1</Option>
                    <Option value={2}>Table 2</Option>
                    <Option value={3}>Table 3</Option>
                    <Option value={4}>Table 4</Option>
                  </Select>
                ) : (
                  <Text strong>
                    <Space>
                      <EnvironmentOutlined />
                      {match.tableLabel || "Not assigned"}
                    </Space>
                  </Text>
                )}
              </Space>
            </Col>
          </Row>
        </Card>

        {/* Players */}
        <Row gutter={16}>
          <Col span={12}>
            {renderPlayerCard(match.player1, scoreP1, isPlayer1Winner)}
          </Col>
          <Col span={12}>
            {renderPlayerCard(match.player2, scoreP2, isPlayer2Winner)}
          </Col>
        </Row>

        {/* Match Info */}
        {match.isBye && (
          <Alert
            message="Bye Match"
            description="This is a bye match - player advances automatically."
            type="info"
            showIcon
          />
        )}

        {/* Next Matches */}
        <Card size="small" title="Next Matches">
          <Space direction="vertical" size={8} style={{ width: "100%" }}>
            {match.nextWinnerMatchId && (
              <Text>
                <strong>Winner advances to:</strong> Match #
                {match.nextWinnerMatchId}
              </Text>
            )}
            {match.nextLoserMatchId && (
              <Text>
                <strong>Loser goes to:</strong> Match #{match.nextLoserMatchId}
              </Text>
            )}
            {!match.nextWinnerMatchId && !match.nextLoserMatchId && (
              <Text type="secondary">This is a final match</Text>
            )}
          </Space>
        </Card>
      </Space>
    </Modal>
  );
};

export default MatchDetailModal;
