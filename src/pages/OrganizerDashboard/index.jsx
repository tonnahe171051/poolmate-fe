import {
  BarChartOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  EyeOutlined,
  LockOutlined,
  PlayCircleOutlined,
  PlusOutlined,
  ReloadOutlined,
  SearchOutlined,
  SettingOutlined,
  TeamOutlined,
  TrophyOutlined,
} from "@ant-design/icons";
import {
  Button,
  Card,
  Col,
  Empty,
  Input,
  Pagination,
  Result,
  Row,
  Select,
  Spin,
  Statistic,
  Table,
  Tag,
} from "antd";
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { organizerService } from "../../services";
import PayoutTemplates from "./components/PayoutTemplates";
import "./organizerDashboard.css";

const { Option } = Select;

const OrganizerDashboard = () => {
  const navigate = useNavigate();

  // Auth State
  const [hasPermission, setHasPermission] = useState(true);

  // Stats State
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);

  // Tournaments State
  const [tournaments, setTournaments] = useState([]);
  const [tournamentsLoading, setTournamentsLoading] = useState(true);
  const [tournamentPage, setTournamentPage] = useState(1);
  const [tournamentTotal, setTournamentTotal] = useState(0);
  const [tournamentStatus, setTournamentStatus] = useState(null);
  const [tournamentSearch, setTournamentSearch] = useState("");

  // Players State
  const [players, setPlayers] = useState([]);
  const [playersLoading, setPlayersLoading] = useState(true);
  const [playerPage, setPlayerPage] = useState(1);
  const [playerTotal, setPlayerTotal] = useState(0);
  const [playerTournamentFilter, setPlayerTournamentFilter] = useState(null);
  const [playerSearch, setPlayerSearch] = useState("");

  // Fetch Dashboard Stats
  const fetchStats = useCallback(async () => {
    try {
      setStatsLoading(true);
      const data = await organizerService.getDashboardStats();
      console.log("Dashboard stats:", data);
      setStats(data);
      setHasPermission(true);
    } catch (error) {
      console.error("Failed to fetch stats:", error);
      // Handle 403 - user doesn't have organizer role
      if (error.response?.status === 403) {
        setHasPermission(false);
      }
      setStats(null);
    } finally {
      setStatsLoading(false);
    }
  }, []);

  // Fetch Tournaments
  const fetchTournaments = useCallback(async () => {
    try {
      setTournamentsLoading(true);
      const data = await organizerService.getMyTournaments({
        pageIndex: tournamentPage,
        pageSize: 10,
        status: tournamentStatus,
        search: tournamentSearch || undefined,
      });
      console.log("Tournaments response:", data);
      // Handle different response structures
      const items = data?.items || data || [];
      const total =
        data?.data?.totalRecords ||
        data?.totalCount ||
        data?.totalRecords ||
        items.length;
      setTournaments(Array.isArray(items) ? items : []);
      setTournamentTotal(total);
    } catch (error) {
      console.error("Failed to fetch tournaments:", error);
      setTournaments([]);
      setTournamentTotal(0);
    } finally {
      setTournamentsLoading(false);
    }
  }, [tournamentPage, tournamentStatus, tournamentSearch]);

  // Fetch Players
  const fetchPlayers = useCallback(async () => {
    try {
      setPlayersLoading(true);
      const data = await organizerService.getMyPlayers({
        pageIndex: playerPage,
        pageSize: 5,
        tournamentId: playerTournamentFilter,
        search: playerSearch || undefined,
      });
      console.log("Players response:", data);
      
      // Handle different response structures
      let items = [];
      let total = 0;
      
      if (data?.data?.$values && Array.isArray(data.data.$values)) {
        // Entity Framework Core response format with wrapped data
        items = data.data.$values;
        total = data.data?.totalRecords || items.length;
      } else if (data?.$values && Array.isArray(data.$values)) {
        // Entity Framework Core response format (direct)
        items = data.$values;
        total = data?.totalRecords || items.length;
      } else if (data?.items && Array.isArray(data.items)) {
        // Standard items structure
        items = data.items;
        total = data?.totalRecords || data?.totalCount || items.length;
      } else if (Array.isArray(data)) {
        // Direct array response
        items = data;
        total = items.length;
      } else {
        // Fallback: try to get items from data object
        items = data?.data || [];
        total = data?.totalCount || data?.totalRecords || items.length;
      }
      
      setPlayers(Array.isArray(items) ? items : []);
      setPlayerTotal(total);
    } catch (error) {
      console.error("Failed to fetch players:", error);
      setPlayers([]);
      setPlayerTotal(0);
    } finally {
      setPlayersLoading(false);
    }
  }, [playerPage, playerTournamentFilter, playerSearch]);

  // Initial load
  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    fetchTournaments();
  }, [fetchTournaments]);

  useEffect(() => {
    fetchPlayers();
  }, [fetchPlayers]);

  // Handlers
  const handleTournamentStatusChange = (value) => {
    setTournamentStatus(value);
    setTournamentPage(1);
  };

  const handleTournamentSearch = () => {
    setTournamentPage(1);
    fetchTournaments();
  };

  const handlePlayerSearch = () => {
    setPlayerPage(1);
    fetchPlayers();
  };

  const handleViewTournament = (tournament) => {
    navigate(`/tournaments/view/${tournament.id}`);
  };

  const handleManageTournament = (tournament) => {
    navigate(`/builder/${tournament.id}/dashboard`);
  };

  const handleCreateTournament = () => {
    navigate("/builder/create");
  };

  // Check if user is logged in
  const isLoggedIn = !!localStorage.getItem("token");

  // Show permission denied screen
  if (!hasPermission) {
    return (
      <div className="organizer-dashboard">
        <div className="dashboard-container">
          <Result
            status="403"
            title="Access Denied"
            subTitle={
              isLoggedIn
                ? "You don't have permission to access the Organizer Dashboard. Please contact support if you believe this is an error."
                : "Please log in with an organizer account to access this dashboard."
            }
            icon={<LockOutlined style={{ color: "#E5B300" }} />}
            extra={
              isLoggedIn ? (
                <Button type="primary" onClick={() => navigate("/")}>
                  Go to Home
                </Button>
              ) : (
                <Button type="primary" onClick={() => navigate("/login")}>
                  Log In
                </Button>
              )
            }
          />
        </div>
      </div>
    );
  }

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  // Get status color
  const getStatusColor = (status) => {
    switch (status) {
      case "InProgress":
        return "green";
      case "Upcoming":
        return "orange";
      case "Completed":
        return "default";
      default:
        return "default";
    }
  };

  // Get status label
  const getStatusLabel = (status) => {
    switch (status) {
      case "InProgress":
        return "In Progress";
      case "Upcoming":
        return "Upcoming";
      case "Completed":
        return "Completed";
      default:
        return status;
    }
  };

  // Tournament Table Columns
  const tournamentColumns = [
    {
      title: "Tournament",
      dataIndex: "name",
      key: "name",
      render: (text, record) => (
        <div>
          <div className="tournament-name-text">{text}</div>
          <div className="tournament-game-type">{record.gameType}</div>
        </div>
      ),
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      width: 120,
      render: (status) => (
        <Tag color={getStatusColor(status)}>{getStatusLabel(status)}</Tag>
      ),
    },
    {
      title: "Players",
      dataIndex: "playerCount",
      key: "playerCount",
      width: 80,
      align: "center",
    },
    {
      title: "Matches",
      dataIndex: "matchCount",
      key: "matchCount",
      width: 80,
      align: "center",
    },
    {
      title: "Start Date",
      dataIndex: "startDate",
      key: "startDate",
      width: 120,
      render: (date) => formatDate(date),
    },
    {
      title: "Actions",
      key: "actions",
      width: 100,
      render: (_, record) => (
        <div className="table-actions">
          <Button
            type="text"
            icon={<EyeOutlined />}
            onClick={() => handleViewTournament(record)}
            title="View"
          />
          <Button
            type="text"
            icon={<SettingOutlined />}
            onClick={() => handleManageTournament(record)}
            title="Manage"
          />
        </div>
      ),
    },
  ];

  // Player Table Columns
  const playerColumns = [
    {
      title: "Player",
      dataIndex: "displayName",
      key: "displayName",
      render: (text, record) => (
        <div>
          <div className="player-name-text">{text}</div>
          {record.email && <div className="player-email">{record.email}</div>}
        </div>
      ),
    },
    {
      title: "Tournament",
      dataIndex: "tournamentName",
      key: "tournamentName",
      ellipsis: true,
    },
    {
      title: "Skill",
      dataIndex: "skillLevel",
      key: "skillLevel",
      width: 70,
      align: "center",
      render: (skill) => skill || "-",
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      width: 100,
      render: (status) => (
        <Tag color={status === "Confirmed" ? "green" : "orange"}>{status}</Tag>
      ),
    },
    {
      title: "Joined",
      dataIndex: "joinedDate",
      key: "joinedDate",
      width: 100,
      render: (date) => formatDate(date),
    },
  ];

  return (
    <div className="organizer-dashboard">
      <div className="dashboard-container">
        {/* Header */}
        <div className="dashboard-header">
          <div className="dashboard-header-left">
            <h1 className="dashboard-title">Organizer Dashboard</h1>
            <p className="dashboard-subtitle">
              Manage your tournaments and players
            </p>
          </div>
          <div className="dashboard-header-right">
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleCreateTournament}
              className="create-tournament-btn"
            >
              Create Tournament
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="stats-section">
          <Spin spinning={statsLoading}>
            <Row gutter={[16, 16]}>
              <Col xs={12} sm={8} md={4}>
                <Card className="org-stat-card active">
                  <Statistic
                    title="Active"
                    value={stats?.activeTournaments || 0}
                    prefix={<PlayCircleOutlined />}
                    valueStyle={{ color: "#52c41a" }}
                  />
                </Card>
              </Col>
              <Col xs={12} sm={8} md={4}>
                <Card className="org-stat-card upcoming">
                  <Statistic
                    title="Upcoming"
                    value={stats?.upcomingTournaments || 0}
                    prefix={<ClockCircleOutlined />}
                    valueStyle={{ color: "#E5B300" }}
                  />
                </Card>
              </Col>
              <Col xs={12} sm={8} md={4}>
                <Card className="org-stat-card completed">
                  <Statistic
                    title="Completed"
                    value={stats?.completedTournaments || 0}
                    prefix={<CheckCircleOutlined />}
                    valueStyle={{ color: "#8c8c8c" }}
                  />
                </Card>
              </Col>
              <Col xs={12} sm={8} md={4}>
                <Card className="org-stat-card participants">
                  <Statistic
                    title="Total Players"
                    value={stats?.totalParticipants || 0}
                    prefix={<TeamOutlined />}
                    valueStyle={{ color: "#1890ff" }}
                  />
                </Card>
              </Col>
              <Col xs={12} sm={8} md={4}>
                <Card className="org-stat-card matches">
                  <Statistic
                    title="Total Matches"
                    value={stats?.totalMatches || 0}
                    prefix={<TrophyOutlined />}
                    valueStyle={{ color: "#722ed1" }}
                  />
                </Card>
              </Col>
              <Col xs={12} sm={8} md={4}>
                <Card className="org-stat-card avg">
                  <Statistic
                    title="Avg Players/Tour"
                    value={stats?.avgPlayersPerTournament || 0}
                    precision={1}
                    prefix={<BarChartOutlined />}
                    valueStyle={{ color: "#13c2c2" }}
                  />
                </Card>
              </Col>
            </Row>
          </Spin>
        </div>

        {/* Main Content */}
        <Row gutter={[24, 24]} className="main-content">
          {/* My Tournaments */}
          <Col xs={24} lg={14}>
            <Card
              className="content-card"
              title={
                <div className="card-title-row">
                  <span>
                    <TrophyOutlined /> My Tournaments
                  </span>
                  <span className="card-count">({tournamentTotal})</span>
                </div>
              }
            >
              {/* Filters */}
              <div className="table-filters">
                <Input
                  placeholder="Search tournaments..."
                  value={tournamentSearch}
                  onChange={(e) => setTournamentSearch(e.target.value)}
                  onPressEnter={handleTournamentSearch}
                  prefix={<SearchOutlined />}
                  className="search-input"
                  allowClear
                />
                <Select
                  placeholder="Status"
                  value={tournamentStatus}
                  onChange={handleTournamentStatusChange}
                  allowClear
                  className="status-select"
                >
                  <Option value="Upcoming">Upcoming</Option>
                  <Option value="InProgress">In Progress</Option>
                  <Option value="Completed">Completed</Option>
                </Select>
                <Button
                  icon={<ReloadOutlined />}
                  onClick={() => {
                    setTournamentSearch("");
                    setTournamentStatus(null);
                    setTournamentPage(1);
                  }}
                />
              </div>

              {/* Table */}
              <Table
                dataSource={tournaments}
                columns={tournamentColumns}
                rowKey="id"
                loading={tournamentsLoading}
                pagination={false}
                size="small"
                locale={{
                  emptyText: (
                    <Empty
                      description="No tournaments yet"
                      image={Empty.PRESENTED_IMAGE_SIMPLE}
                    >
                      <Button type="primary" onClick={handleCreateTournament}>
                        Create Your First Tournament
                      </Button>
                    </Empty>
                  ),
                }}
              />

              {/* Pagination */}
              {tournamentTotal > 10 && (
                <div className="table-pagination">
                  <Pagination
                    current={tournamentPage}
                    total={tournamentTotal}
                    pageSize={10}
                    onChange={(page) => setTournamentPage(page)}
                    showSizeChanger={false}
                    showTotal={(total) => `Total ${total} tournaments`}
                  />
                </div>
              )}
            </Card>
          </Col>

          {/* My Players + Payout Templates */}
          <Col xs={24} lg={10}>
            {/* My Players Card */}
            <Card
              className="content-card players-card"
              title={
                <div className="card-title-row">
                  <span>
                    <TeamOutlined /> My Players
                  </span>
                  <span className="card-count">({playerTotal})</span>
                </div>
              }
            >
              {/* Filters */}
              <div className="table-filters">
                <Input
                  placeholder="Search players..."
                  value={playerSearch}
                  onChange={(e) => setPlayerSearch(e.target.value)}
                  onPressEnter={handlePlayerSearch}
                  prefix={<SearchOutlined />}
                  className="search-input"
                  allowClear
                />
                <Select
                  placeholder="Filter by tournament"
                  value={playerTournamentFilter}
                  onChange={(value) => {
                    setPlayerTournamentFilter(value);
                    setPlayerPage(1);
                  }}
                  allowClear
                  className="tournament-select"
                >
                  {tournaments.map((t) => (
                    <Option key={t.id} value={t.id}>
                      {t.name}
                    </Option>
                  ))}
                </Select>
              </div>

              {/* Table - Limited to 5 rows */}
              <Table
                dataSource={players}
                columns={playerColumns}
                rowKey="tournamentPlayerId"
                loading={playersLoading}
                pagination={false}
                size="small"
                scroll={{ x: 500, y: 200 }}
                locale={{
                  emptyText: (
                    <Empty
                      description="No players found"
                      image={Empty.PRESENTED_IMAGE_SIMPLE}
                    />
                  ),
                }}
              />

              {/* Pagination */}
              {playerTotal > 5 && (
                <div className="table-pagination">
                  <Pagination
                    current={playerPage}
                    total={playerTotal}
                    pageSize={5}
                    onChange={(page) => setPlayerPage(page)}
                    showSizeChanger={false}
                    size="small"
                  />
                </div>
              )}
            </Card>

            {/* Payout Templates - Below My Players */}
            <div className="payout-section-inline">
              <PayoutTemplates compact />
            </div>
          </Col>
        </Row>
      </div>
    </div>
  );
};

export default OrganizerDashboard;
