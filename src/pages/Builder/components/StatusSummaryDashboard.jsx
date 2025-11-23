import React, { useState, useEffect } from "react";
import {
  Card,
  Row,
  Col,
  Statistic,
  Progress,
  Tag,
  Table,
  Space,
  Typography,
  Spin,
} from "antd";
import {
  TrophyOutlined,
  UserOutlined,
  TableOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  PlayCircleOutlined,
} from "@ant-design/icons";
import tournamentService from "../../../services/tournamentService";
import "./statusSummary.css";

const { Title, Text } = Typography;

const StatusSummaryDashboard = ({ tournament }) => {
  const [bracketData, setBracketData] = useState(null);
  const [playerStats, setPlayerStats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (tournament?.id) {
      fetchDashboardData();
    }
  }, [tournament?.id]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [bracket, stats] = await Promise.all([
        tournamentService.getBracket(tournament.id),
        tournamentService.getPlayerStats(tournament.id),
      ]);
      setBracketData(bracket);
      setPlayerStats(stats || []);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <div style={{ textAlign: "center", padding: "40px 0" }}>
          <Spin size="large" />
        </div>
      </Card>
    );
  }

  // Calculate statistics
  const totalMatches =
    bracketData?.stages?.reduce((sum, stage) => {
      return (
        sum +
        (stage.brackets?.reduce((bSum, bracket) => {
          return bSum + (bracket.matches?.length || 0);
        }, 0) || 0)
      );
    }, 0) || 0;

  const completedMatches =
    bracketData?.stages?.reduce((sum, stage) => {
      return (
        sum +
        (stage.brackets?.reduce((bSum, bracket) => {
          return (
            bSum +
            (bracket.matches?.filter((m) => m.status === "Completed").length ||
              0)
          );
        }, 0) || 0)
      );
    }, 0) || 0;

  const inProgressMatches =
    bracketData?.stages?.reduce((sum, stage) => {
      return (
        sum +
        (stage.brackets?.reduce((bSum, bracket) => {
          return (
            bSum +
            (bracket.matches?.filter((m) => m.status === "InProgress").length ||
              0)
          );
        }, 0) || 0)
      );
    }, 0) || 0;

  const progressPercentage =
    totalMatches > 0 ? Math.round((completedMatches / totalMatches) * 100) : 0;

  const activePlayers = playerStats.filter((p) => !p.isEliminated).length;
  const eliminatedPlayers = playerStats.filter((p) => p.isEliminated).length;

  const topPlayers = [...playerStats]
    .sort((a, b) => {
      if (a.placementRank && b.placementRank) {
        return a.placementRank - b.placementRank;
      }
      if (a.placementRank) return -1;
      if (b.placementRank) return 1;
      return b.wins - a.wins;
    })
    .slice(0, 5);

  const topPlayersColumns = [
    {
      title: "Rank",
      dataIndex: "placementRank",
      key: "rank",
      width: 60,
      render: (rank) => rank || "-",
    },
    {
      title: "Player",
      dataIndex: "displayName",
      key: "name",
    },
    {
      title: "W-L",
      key: "record",
      width: 80,
      render: (_, record) => `${record.wins}-${record.losses}`,
    },
    {
      title: "Status",
      key: "status",
      width: 100,
      render: (_, record) =>
        record.isEliminated ? (
          <Tag color="red">Out</Tag>
        ) : (
          <Tag color="green">Active</Tag>
        ),
    },
  ];

  return (
    <div className="status-summary">
      {/* Overview Stats */}
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Matches"
              value={totalMatches}
              prefix={<TrophyOutlined />}
              valueStyle={{ color: "#1890ff" }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Completed"
              value={completedMatches}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: "#52c41a" }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="In Progress"
              value={inProgressMatches}
              prefix={<PlayCircleOutlined />}
              valueStyle={{ color: "#faad14" }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Active Players"
              value={activePlayers}
              suffix={`/ ${playerStats.length}`}
              prefix={<UserOutlined />}
              valueStyle={{ color: "#722ed1" }}
            />
          </Card>
        </Col>
      </Row>

      {/* Progress Bar */}
      <Card style={{ marginTop: 16 }}>
        <Space direction="vertical" size="large" style={{ width: "100%" }}>
          <div>
            <Title level={5}>Tournament Progress</Title>
            <Progress
              percent={progressPercentage}
              status={progressPercentage === 100 ? "success" : "active"}
              strokeColor={{
                from: "#108ee9",
                to: "#87d068",
              }}
            />
          </div>
          <Row gutter={16}>
            <Col span={8}>
              <Text type="secondary">Completed Matches</Text>
              <div>
                <Text strong style={{ fontSize: 24 }}>
                  {completedMatches}
                </Text>
              </div>
            </Col>
            <Col span={8}>
              <Text type="secondary">Remaining Matches</Text>
              <div>
                <Text strong style={{ fontSize: 24 }}>
                  {totalMatches - completedMatches}
                </Text>
              </div>
            </Col>
            <Col span={8}>
              <Text type="secondary">In Progress</Text>
              <div>
                <Text strong style={{ fontSize: 24 }}>
                  {inProgressMatches}
                </Text>
              </div>
            </Col>
          </Row>
        </Space>
      </Card>

      {/* Stage Status */}
      <Card style={{ marginTop: 16 }} title="Stage Status">
        <Row gutter={[16, 16]}>
          {bracketData?.stages?.map((stage, idx) => {
            const stageMatches =
              stage.brackets?.reduce(
                (sum, bracket) => sum + (bracket.matches?.length || 0),
                0
              ) || 0;
            const stageCompleted =
              stage.brackets?.reduce(
                (sum, bracket) =>
                  sum +
                  (bracket.matches?.filter((m) => m.status === "Completed")
                    .length || 0),
                0
              ) || 0;
            const stageProgress =
              stageMatches > 0
                ? Math.round((stageCompleted / stageMatches) * 100)
                : 0;

            return (
              <Col xs={24} sm={12} lg={8} key={idx}>
                <Card size="small">
                  <Space
                    direction="vertical"
                    size={8}
                    style={{ width: "100%" }}
                  >
                    <Space>
                      <TrophyOutlined />
                      <Text strong>Stage {stage.stageNo + 1}</Text>
                      <Tag
                        color={stage.status === "Completed" ? "green" : "blue"}
                      >
                        {stage.status}
                      </Tag>
                    </Space>
                    <Progress percent={stageProgress} size="small" />
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      {stageCompleted} / {stageMatches} matches completed
                    </Text>
                  </Space>
                </Card>
              </Col>
            );
          })}
        </Row>
      </Card>

      {/* Top Players */}
      <Card style={{ marginTop: 16 }} title="Top Players">
        <Table
          dataSource={topPlayers}
          columns={topPlayersColumns}
          rowKey="tournamentPlayerId"
          pagination={false}
          size="small"
        />
      </Card>
    </div>
  );
};

export default StatusSummaryDashboard;
