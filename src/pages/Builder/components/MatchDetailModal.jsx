import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  CloseOutlined,
  EditOutlined,
  EnvironmentOutlined,
  SaveOutlined,
  TrophyOutlined,
} from "@ant-design/icons";
import {
  Alert,
  Button,
  Card,
  Col,
  DatePicker,
  Divider,
  InputNumber,
  message,
  Modal,
  Row,
  Select,
  Space,
  Spin,
  Tag,
  Typography,
} from "antd";
import dayjs from "dayjs";
import { useCallback, useEffect, useState } from "react";
import CountryFlag from "../../../components/common/CountryFlag";
import { useTournamentHub } from "../../../hooks/useTournamentHub";
import tournamentService from "../../../services/tournamentService";
import "./matchDetailModal.css";

const { Text, Title } = Typography;
const { Option } = Select;

const MatchDetailModal = ({
  visible,
  match,
  tournament,
  onClose,
  onUpdate,
  getContainer, // Add getContainer prop for fullscreen support
  style, // Add style prop to accept z-index from parent
}) => {
  const [editMode, setEditMode] = useState(false);
  const [loading] = useState(false);
  const [scoreP1, setScoreP1] = useState(match?.scoreP1 || null);
  const [scoreP2, setScoreP2] = useState(match?.scoreP2 || null);
  const [raceTo, setRaceTo] = useState(match?.raceTo || null);
  const [tableId, setTableId] = useState(match?.tableId || null);
  const [scheduledDate, setScheduledDate] = useState(
    match?.scheduledUtc ? dayjs(match.scheduledUtc) : null
  );
  const [matchStatus, setMatchStatus] = useState(match?.status || "NotStarted");
  const [winnerTpId, setWinnerTpId] = useState(match?.winner?.tpId || null);
  const [tables, setTables] = useState([]);
  const [loadingTables, setLoadingTables] = useState(false);

  // Reset when match changes
  useEffect(() => {
    if (match) {
      setScoreP1(match.scoreP1 || null);
      setScoreP2(match.scoreP2 || null);
      setRaceTo(match.raceTo || null);
      setTableId(match.tableId || null);
      setScheduledDate(match.scheduledUtc ? dayjs(match.scheduledUtc) : null);
      setMatchStatus(match.status || "NotStarted");
      setWinnerTpId(match.winner?.tpId || null);
      setEditMode(false);
    }
  }, [match]);

  // Fetch tournament tables when modal opens
  useEffect(() => {
    const fetchTables = async () => {
      if (visible && tournament?.id) {
        try {
          setLoadingTables(true);
          const tablesData = await tournamentService.getTournamentTables(
            tournament.id
          );
          setTables(tablesData || []);
        } catch (error) {
          console.error("Error fetching tables:", error);
          message.warning("Could not load tournament tables");
        } finally {
          setLoadingTables(false);
        }
      }
    };

    fetchTables();
  }, [visible, tournament?.id]);

  // ✅ SignalR real-time updates
  const handleMatchUpdated = useCallback(
    (matchData) => {
      // Only update if this is the same match we're viewing
      if (matchData.id === match?.id) {
        console.log(
          "[MatchDetailModal] Match updated from SignalR:",
          matchData
        );

        // Update local state with new data
        setScoreP1(matchData.scoreP1 ?? null);
        setScoreP2(matchData.scoreP2 ?? null);
        setRaceTo(matchData.raceTo ?? null);
        setTableId(matchData.tableId ?? null);
        setMatchStatus(matchData.status || "NotStarted");
        setWinnerTpId(matchData.winner?.tpId ?? null);

        if (matchData.scheduledUtc) {
          setScheduledDate(dayjs(matchData.scheduledUtc));
        }

        // Show notification if in edit mode
        if (editMode) {
          message.warning(
            "This match was updated by another user. Your changes may conflict."
          );
        } else {
          message.info("Match updated");
        }

        // Notify parent to refresh
        if (onUpdate) {
          onUpdate(matchData);
        }
      }
    },
    [match?.id, editMode, onUpdate]
  );

  // Connect to SignalR for real-time updates
  const token = localStorage.getItem("token");
  useTournamentHub(tournament?.id, token, {
    autoConnect: !!tournament?.id && !!visible,
    onMatchUpdated: handleMatchUpdated,
  });

  if (!match) {
    return null;
  }

  const handleSave = async () => {
    try {
      // Validate scores
      if (
        (scoreP1 !== null && scoreP1 < 0) ||
        (scoreP2 !== null && scoreP2 < 0)
      ) {
        message.error("Scores cannot be negative");
        return;
      }

      if (raceTo !== null && raceTo <= 0) {
        message.error("Race-to value must be positive");
        return;
      }

      // Additional validation: prevent ambiguous/tie results when both players reach raceTo
      if (
        raceTo &&
        scoreP1 !== null &&
        scoreP2 !== null &&
        scoreP1 >= raceTo &&
        scoreP2 >= raceTo &&
        scoreP1 === scoreP2
      ) {
        message.error(
          "Both players cannot reach the race-to value with the same score. Adjust scores so one player has a higher score."
        );
        return;
      }

      // Determine winner: only if a player reaches raceTo
      let determinedWinner = null;
      if (raceTo && scoreP1 !== null && scoreP2 !== null) {
        // Check if either player reached the raceTo value
        if (scoreP1 >= raceTo && scoreP1 > scoreP2) {
          determinedWinner = match.player1?.tpId;
        } else if (scoreP2 >= raceTo && scoreP2 > scoreP1) {
          determinedWinner = match.player2?.tpId;
        }
      }
      // If scores don't determine a winner, allow manual selection to prevail
      if (!determinedWinner && winnerTpId) determinedWinner = winnerTpId;

      // Prepare update request based on backend DTO
      const updateRequest = {
        scoreP1: scoreP1,
        scoreP2: scoreP2,
        raceTo: raceTo,
        tableId: tableId,
        scheduledUtc: scheduledDate
          ? scheduledDate.format("YYYY-MM-DDTHH:mm:ss")
          : null,
        winnerTpId: determinedWinner,
      };

      let updatedMatch;

      // Use correct-result endpoint if match was already completed
      if (match.status === "Completed" && match.winner) {
        const correctRequest = {
          winnerTpId: determinedWinner || match.winner?.tpId,
          scoreP1: scoreP1,
          scoreP2: scoreP2,
          raceTo: raceTo,
        };
        updatedMatch = await tournamentService.correctMatchResult(
          match.id,
          correctRequest
        );
        message.success("Match result corrected successfully");
      } else {
        // Use normal update endpoint
        updatedMatch = await tournamentService.updateMatch(
          match.id,
          updateRequest
        );
        message.success("Match updated successfully");
      }

      if (onUpdate) {
        onUpdate(updatedMatch);
      }

      setEditMode(false);
    } catch (error) {
      console.error("Error saving match:", error);
      const errorMessage =
        error.response?.data?.message || "Failed to update match";
      message.error(errorMessage);
    } finally {
    }
  };

  const handleCancel = () => {
    setScoreP1(match?.scoreP1 || null);
    setScoreP2(match?.scoreP2 || null);
    setRaceTo(match?.raceTo || null);
    setTableId(match?.tableId || null);
    setScheduledDate(match?.scheduledUtc ? dayjs(match.scheduledUtc) : null);
    setMatchStatus(match?.status || "NotStarted");
    setWinnerTpId(match?.winner?.tpId || null);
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

  const renderPlayerCard = (player, score, setScore, isWinner) => (
    <Card
      size="small"
      className={`match-player-card ${
        isWinner ? "match-player-card--winner" : ""
      }`}
      style={{
        background: isWinner
          ? "linear-gradient(135deg, #ffd700 0%, #ffed4e 100%)"
          : "#fff",
        border: isWinner ? "2px solid #faad14" : "1px solid #d9d9d9",
      }}
    >
      <Space direction="vertical" size={12} style={{ width: "100%" }}>
        {/* Player Info */}
        <Space align="center">
          {player?.country && (
            <CountryFlag countryCode={player.country} size="medium" />
          )}
          <div>
            <Title level={4} style={{ margin: 0 }}>
              {player?.name || "TBD"}
            </Title>
          </div>
          {isWinner && (
            <TrophyOutlined
              style={{ fontSize: 24, color: "#faad14", marginLeft: "auto" }}
            />
          )}
        </Space>

        <Divider style={{ margin: 0 }} />

        {/* Score Display */}
        <Row gutter={16} align="middle">
          <Col span={12}>
            <Space direction="vertical" size={4} style={{ width: "100%" }}>
              <Text type="secondary" style={{ fontSize: 12 }}>
                Score
              </Text>
              {editMode ? (
                <InputNumber
                  min={0}
                  max={99}
                  value={score}
                  onChange={setScore}
                  size="large"
                  style={{ width: "100%" }}
                  disabled={!player || player.name === "TBD"}
                  placeholder="Score"
                />
              ) : (
                <Title
                  level={1}
                  style={{
                    margin: 0,
                    color: isWinner ? "#52c41a" : "#8c8c8c",
                    fontSize: 48,
                    fontWeight: "bold",
                    textAlign: "center",
                  }}
                >
                  {score}
                </Title>
              )}
            </Space>
          </Col>
        </Row>

        {/* Winner Indicator */}
        {isWinner && !editMode && (
          <Tag
            icon={<CheckCircleOutlined />}
            color="success"
            style={{ margin: 0, fontSize: 14, padding: "4px 12px" }}
          >
            WINNER
          </Tag>
        )}
      </Space>
    </Card>
  );

  const isPlayer1Winner = match.winner?.tpId === match.player1?.tpId;
  const isPlayer2Winner = match.winner?.tpId === match.player2?.tpId;

  // Safe accessors for match properties
  const roundNumber = match.roundNo ?? 1; // API returns roundNo starting from 1
  const matchPosition = match.positionInRound ?? 1; // API returns positionInRound starting from 1

  return (
    <Modal
      title={
        <Space size={12}>
          <TrophyOutlined style={{ fontSize: 20, color: "#1890ff" }} />
          <span style={{ fontSize: 18, fontWeight: 600 }}>
            Match {matchPosition} - Round {roundNumber}
          </span>
          <Tag color={getStatusColor(matchStatus)}>
            {getStatusText(matchStatus)}
          </Tag>
        </Space>
      }
      open={visible}
      onCancel={onClose}
      width={900}
      getContainer={getContainer || undefined} // Use custom container for fullscreen support
      style={style} // Forward style prop for z-index
      footer={
        <Space>
          {editMode ? (
            <>
              <Button icon={<CloseOutlined />} onClick={handleCancel}>
                Cancel
              </Button>
              <Button
                type="primary"
                icon={<SaveOutlined />}
                onClick={handleSave}
              >
                Save Changes
              </Button>
            </>
          ) : (
            <>
              <Button onClick={onClose}>Close</Button>
              <Button
                type="default"
                icon={<EditOutlined />}
                onClick={() => setEditMode(true)}
                disabled={matchStatus === "Completed"}
              >
                Edit Match
              </Button>
              {matchStatus === "Completed" && (
                <Button
                  type="primary"
                  danger
                  icon={<EditOutlined />}
                  onClick={() => {
                    Modal.confirm({
                      title: "Correct match result",
                      content:
                        "This match is already completed. Correcting the result will modify the bracket and advance/rollback players as needed. Do you want to continue?",
                      okText: "Yes, correct",
                      cancelText: "Cancel",
                      onOk() {
                        setEditMode(true);
                      },
                    });
                  }}
                >
                  Correct Result
                </Button>
              )}
            </>
          )}
        </Space>
      }
      className="match-detail-modal"
    >
      <Spin spinning={loading}>
        <Space direction="vertical" size={20} style={{ width: "100%" }}>
          {/* Match Info Bar */}

          {/* Race To Section */}
          <Card
            size="small"
            title={
              <Space>
                <TrophyOutlined /> Race Configuration
              </Space>
            }
          >
            <Space direction="vertical" size={4} style={{ width: "100%" }}>
              <Text type="secondary">Race To</Text>
              {editMode ? (
                <InputNumber
                  min={1}
                  max={99}
                  value={raceTo}
                  onChange={setRaceTo}
                  size="large"
                  style={{ width: "100%" }}
                  placeholder="Enter race-to value"
                />
              ) : (
                <Title
                  level={2}
                  style={{
                    margin: 0,
                    color: "#1890ff",
                    fontSize: 36,
                  }}
                >
                  {raceTo || "Not set"}
                </Title>
              )}
            </Space>
          </Card>
          {/* Players - Side by Side */}
          <div style={{ position: "relative" }}>
            <Row gutter={24}>
              <Col span={12}>
                {renderPlayerCard(
                  match.player1,
                  scoreP1,
                  setScoreP1,
                  isPlayer1Winner
                )}
              </Col>
              <Col span={12}>
                {renderPlayerCard(
                  match.player2,
                  scoreP2,
                  setScoreP2,
                  isPlayer2Winner
                )}
              </Col>
            </Row>

            {/* VS Badge */}
            <div
              style={{
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                background: "#1890ff",
                color: "#fff",
                width: 48,
                height: 48,
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 16,
                fontWeight: "bold",
                boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
                zIndex: 1,
              }}
            >
              VS
            </div>
          </div>
          {/* Schedule & Table */}
          <Card
            size="small"
            title={
              <Space>
                <ClockCircleOutlined /> Schedule & Venue
              </Space>
            }
          >
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <Space direction="vertical" size={4} style={{ width: "100%" }}>
                  <Text type="secondary">Scheduled Time</Text>
                  {editMode ? (
                    <DatePicker
                      showTime
                      value={scheduledDate}
                      onChange={setScheduledDate}
                      format="YYYY-MM-DD HH:mm"
                      style={{ width: "100%" }}
                      placeholder="Select date and time"
                    />
                  ) : (
                    <Text strong style={{ fontSize: 16 }}>
                      {match.scheduledDisplay || "Not scheduled"}
                    </Text>
                  )}
                </Space>
              </Col>
              <Col span={12}>
                <Space direction="vertical" size={4} style={{ width: "100%" }}>
                  <Text type="secondary">Table Assignment</Text>
                  {editMode ? (
                    <Select
                      value={tableId}
                      onChange={setTableId}
                      placeholder="Select table"
                      style={{ width: "100%" }}
                      allowClear
                      loading={loadingTables}
                      disabled={loadingTables}
                    >
                      {tables.map((table) => (
                        <Option key={table.id} value={table.id}>
                          <Space>
                            <EnvironmentOutlined />
                            {table.label}
                            {table.isStreaming && (
                              <Tag color="red" style={{ margin: 0 }}>
                                LIVE
                              </Tag>
                            )}
                          </Space>
                        </Option>
                      ))}
                    </Select>
                  ) : (
                    <Text strong style={{ fontSize: 16 }}>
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

          {/* Alerts */}
          {match.isBye && (
            <Alert
              message="Bye Match"
              description="This is a bye match - player advances automatically to the next round."
              type="info"
              showIcon
              icon={<TrophyOutlined />}
            />
          )}

          {editMode && matchStatus === "InProgress" && (
            <Alert
              message="Match In Progress"
              description="Update scores in real-time. The match can be completed when final scores are entered."
              type="warning"
              showIcon
            />
          )}
        </Space>
      </Spin>
    </Modal>
  );
};

export default MatchDetailModal;
