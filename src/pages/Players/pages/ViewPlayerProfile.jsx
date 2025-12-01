import React, { useState, useEffect, useCallback } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { Card, Button, Spin, Empty, Table, Tag, Pagination, Tabs, message } from "antd";
import { ArrowLeftOutlined, TrophyOutlined, HistoryOutlined } from "@ant-design/icons";
import CountryFlag from "../../../components/common/CountryFlag";
import { playerService, fargoService } from "../../../services";
import "./viewPlayerProfile.css";

const ViewPlayerProfile = () => {
  const navigate = useNavigate();
  const { slug } = useParams();
  
  // Player Profile States
  const [loading, setLoading] = useState(true);
  const [playerProfile, setPlayerProfile] = useState(null);
  
  // Fargo States
  const [fargoData, setFargoData] = useState(null);
  const [loadingFargo, setLoadingFargo] = useState(false);
  
  // Stats States
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(false);
  
  // Match History States
  const [matchesData, setMatchesData] = useState(null);
  const [matchesLoading, setMatchesLoading] = useState(false);
  const [matchesPage, setMatchesPage] = useState(1);
  const [matchesPageSize] = useState(10);
  
  // Tournaments States
  const [tournamentsData, setTournamentsData] = useState(null);
  const [tournamentsLoading, setTournamentsLoading] = useState(false);
  const [tournamentsPage, setTournamentsPage] = useState(1);
  const [tournamentsPageSize] = useState(10);

  // Load player stats
  const loadStats = async (playerId) => {
    try {
      setStatsLoading(true);
      const data = await playerService.getPlayerStats(playerId);
      setStats(data);
    } catch (error) {
      console.error("Failed to load stats:", error);
    } finally {
      setStatsLoading(false);
    }
  };

  // Load Fargo data
  const loadFargoData = async (fargoId) => {
    try {
      setLoadingFargo(true);
      const data = await fargoService.getPlayerByFargoId(fargoId);
      setFargoData(data);
    } catch (error) {
      console.error("Failed to load Fargo data:", error);
    } finally {
      setLoadingFargo(false);
    }
  };

  // Load player matches
  const loadMatches = useCallback(async (playerId, page) => {
    try {
      setMatchesLoading(true);
      const data = await playerService.getPlayerMatches(playerId, page, matchesPageSize);
      setMatchesData(data);
      setMatchesPage(page);
    } catch (error) {
      console.error("Failed to load matches:", error);
    } finally {
      setMatchesLoading(false);
    }
  }, [matchesPageSize]);

  // Load player tournaments
  const loadTournaments = useCallback(async (playerId, page) => {
    try {
      setTournamentsLoading(true);
      const data = await playerService.getPlayerTournaments(playerId, page, tournamentsPageSize);
      setTournamentsData(data);
      setTournamentsPage(page);
    } catch (error) {
      console.error("Failed to load tournaments:", error);
    } finally {
      setTournamentsLoading(false);
    }
  }, [tournamentsPageSize]);

  // Load player profile by slug
  const loadPlayerProfile = useCallback(async () => {
    try {
      setLoading(true);
      const profile = await playerService.getPlayerBySlug(slug);
      setPlayerProfile(profile);
      
      // Load additional data if we have playerId
      if (profile?.id) {
        loadStats(profile.id);
        loadMatches(profile.id, 1);
        loadTournaments(profile.id, 1);
        
        // Load Fargo data if fargoId exists
        if (profile.fargoId) {
          loadFargoData(profile.fargoId);
        }
      }
    } catch (error) {
      console.error("Failed to load player profile:", error);
      if (error.status === 404) {
        message.error("Player not found");
      } else {
        message.error("Failed to load player profile");
      }
      setPlayerProfile(null);
    } finally {
      setLoading(false);
    }
  }, [slug, loadMatches, loadTournaments]);

  useEffect(() => {
    if (slug) {
      loadPlayerProfile();
    }
  }, [slug, loadPlayerProfile]);

  const handleBackClick = () => {
    navigate("/players");
  };

  // Format match result with color
  const getResultColor = (result) => {
    return result === "Win" ? "green" : "red";
  };

  const getResultText = (result) => {
    return result === "Win" ? "✓ Win" : "✗ Loss";
  };

  // Get status color for tournaments
  const getTournamentStatusColor = (status) => {
    switch (status) {
      case "Completed": return "green";
      case "InProgress": return "orange";
      case "Upcoming": return "blue";
      default: return "default";
    }
  };

  // Match History Table Columns
  const matchColumns = [
    {
      title: "Tournament",
      dataIndex: "tournamentName",
      key: "tournamentName",
      render: (text) => <strong>{text}</strong>,
      width: 200,
    },
    {
      title: "Opponent",
      dataIndex: "opponentName",
      key: "opponentName",
      width: 150,
    },
    {
      title: "Round",
      dataIndex: "roundName",
      key: "roundName",
      render: (text) => <small>{text}</small>,
      width: 100,
    },
    {
      title: "Score",
      dataIndex: "score",
      key: "score",
      render: (text) => <strong>{text}</strong>,
      width: 100,
    },
    {
      title: "Result",
      dataIndex: "result",
      key: "result",
      render: (result) => (
        <Tag color={getResultColor(result)}>
          {getResultText(result)}
        </Tag>
      ),
      width: 80,
    },
    {
      title: "Game Type",
      dataIndex: "gameType",
      key: "gameType",
      render: (text) => <small>{text}</small>,
      width: 100,
    },
    {
      title: "Date",
      dataIndex: "matchDate",
      key: "matchDate",
      render: (date) => (
        <small>
          {date ? new Date(date).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric"
          }) : "-"}
        </small>
      ),
      width: 120,
    },
  ];

  // Tournaments Table Columns
  const tournamentColumns = [
    {
      title: "Tournament",
      dataIndex: "tournamentName",
      key: "tournamentName",
      render: (text, record) => (
        <Link 
          to={`/tournaments/view/${record.tournamentId}`}
          style={{ color: '#413B89', fontWeight: 'bold' }}
        >
          {text}
        </Link>
      ),
      width: 250,
    },
    {
      title: "Game Type",
      dataIndex: "gameType",
      key: "gameType",
      width: 100,
    },
    {
      title: "Bracket",
      dataIndex: "bracketType",
      key: "bracketType",
      render: (text) => <small>{text}</small>,
      width: 120,
    },
    {
      title: "Venue",
      dataIndex: "venueName",
      key: "venueName",
      render: (text) => text || "-",
      width: 150,
    },
    {
      title: "Seed",
      dataIndex: "seed",
      key: "seed",
      render: (text) => text || "-",
      width: 60,
      align: "center",
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status) => (
        <Tag color={getTournamentStatusColor(status)}>
          {status}
        </Tag>
      ),
      width: 100,
    },
    {
      title: "Date",
      dataIndex: "startDate",
      key: "startDate",
      render: (date) => (
        <small>
          {date ? new Date(date).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric"
          }) : "-"}
        </small>
      ),
      width: 120,
    },
  ];

  // Render stats by game type
  const renderStatsByGameType = () => {
    if (!stats?.statsByGameType || stats.statsByGameType.length === 0) {
      return null;
    }

    return (
      <div className="stats-by-gametype">
        <h4 className="gametype-stats-title">Stats by Game Type</h4>
        <div className="gametype-cards">
          {stats.statsByGameType.map((gameStat, index) => (
            <div key={index} className="gametype-card">
              <div className="gametype-name">{gameStat.gameType}</div>
              <div className="gametype-record">
                <span className="wins">{gameStat.wins}W</span>
                <span className="separator">-</span>
                <span className="losses">{gameStat.losses}L</span>
              </div>
              <div className="gametype-winrate">{gameStat.winRate.toFixed(1)}%</div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="view-player-profile-page">
        <div className="view-player-profile-main">
          <div className="view-player-profile-loading">
            <Spin size="large" />
            <p>Loading player profile...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!playerProfile) {
    return (
      <div className="view-player-profile-page">
        <div className="view-player-profile-main">
          <div className="view-player-profile-header">
            <div className="view-player-profile-header-content">
              <Button
                className="view-player-profile-back-btn"
                icon={<ArrowLeftOutlined />}
                onClick={handleBackClick}
              >
                Back to Players
              </Button>
            </div>
          </div>
          <div className="view-player-profile-empty">
            <Empty 
              description="Player not found"
              image={Empty.PRESENTED_IMAGE_SIMPLE}
            />
            <Button type="primary" onClick={handleBackClick}>
              Browse All Players
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Tab items for Matches and Tournaments
  const tabItems = [
    {
      key: "matches",
      label: (
        <span>
          <HistoryOutlined />
          Match History
        </span>
      ),
      children: (
        <div className="tab-content">
          {matchesLoading ? (
            <div className="tab-loading">
              <Spin size="large" tip="Loading matches..." />
            </div>
          ) : matchesData?.items && matchesData.items.length > 0 ? (
            <>
              <Table
                dataSource={matchesData.items}
                columns={matchColumns}
                rowKey="matchId"
                pagination={false}
                size="small"
                scroll={{ x: 1000 }}
              />
              {matchesData.totalPages > 1 && (
                <div className="tab-pagination">
                  <Pagination
                    current={matchesPage}
                    total={matchesData.totalCount}
                    pageSize={matchesPageSize}
                    onChange={(page) => loadMatches(playerProfile.id, page)}
                    showSizeChanger={false}
                    showTotal={(total, range) => `${range[0]}-${range[1]} of ${total}`}
                  />
                </div>
              )}
            </>
          ) : (
            <Empty 
              description="No matches played yet"
              image={Empty.PRESENTED_IMAGE_SIMPLE}
            />
          )}
        </div>
      ),
    },
    {
      key: "tournaments",
      label: (
        <span>
          <TrophyOutlined />
          Tournaments
        </span>
      ),
      children: (
        <div className="tab-content">
          {tournamentsLoading ? (
            <div className="tab-loading">
              <Spin size="large" tip="Loading tournaments..." />
            </div>
          ) : tournamentsData?.items && tournamentsData.items.length > 0 ? (
            <>
              <Table
                dataSource={tournamentsData.items}
                columns={tournamentColumns}
                rowKey="tournamentId"
                pagination={false}
                size="small"
                scroll={{ x: 1000 }}
              />
              {tournamentsData.totalPages > 1 && (
                <div className="tab-pagination">
                  <Pagination
                    current={tournamentsPage}
                    total={tournamentsData.totalCount}
                    pageSize={tournamentsPageSize}
                    onChange={(page) => loadTournaments(playerProfile.id, page)}
                    showSizeChanger={false}
                    showTotal={(total, range) => `${range[0]}-${range[1]} of ${total}`}
                  />
                </div>
              )}
            </>
          ) : (
            <Empty 
              description="No tournaments participated yet"
              image={Empty.PRESENTED_IMAGE_SIMPLE}
            />
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="view-player-profile-page">
      <div className="view-player-profile-main">
        {/* Header */}
        <div className="view-player-profile-header">
          <div className="view-player-profile-header-content">
            <Button
              className="view-player-profile-back-btn"
              icon={<ArrowLeftOutlined />}
              onClick={handleBackClick}
            >
              Back to Players
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="view-player-profile-content">
          {/* Player Info Card */}
          <Card className="view-player-profile-info-card">
            <div className="profile-info-container">
              {/* Avatar Section */}
              <div className="profile-avatar-section">
                <div className="profile-avatar">
                  {playerProfile.fullName?.charAt(0).toUpperCase() || 'P'}
                </div>
                
                {playerProfile.createdAt && (
                  <div className="profile-member-since">
                    Member since<br/>
                    <strong>
                      {new Date(playerProfile.createdAt).toLocaleDateString('en-US', { 
                        month: 'short', 
                        year: 'numeric' 
                      })}
                    </strong>
                  </div>
                )}
              </div>

              {/* Info Section */}
              <div className="profile-details-section">
                {/* Name Row */}
                <div className="profile-name-row">
                  {playerProfile.country && (
                    <CountryFlag 
                      countryCode={playerProfile.country} 
                      size="large"
                      showTooltip={false}
                    />
                  )}
                  <h1 className="profile-name">
                    {playerProfile.fullName || "Player"}
                  </h1>
                  {playerProfile.nickname && (
                    <span className="profile-nickname">
                      "{playerProfile.nickname}"
                    </span>
                  )}
                </div>
                
                {/* Meta Info */}
                <div className="profile-meta">
                  {playerProfile.email && <span>📧 {playerProfile.email}</span>}
                  {playerProfile.phone && <span>📞 {playerProfile.phone}</span>}
                  {playerProfile.city && playerProfile.country && (
                    <span>📍 {playerProfile.city}, {playerProfile.country}</span>
                  )}
                </div>

                {/* Stats Cards */}
                <div className="profile-stats-grid">
                  {playerProfile.skillLevel && (
                    <div className="profile-stat-card skill-level">
                      <div className="stat-label">Skill Level</div>
                      <div className="stat-value primary">{playerProfile.skillLevel}</div>
                    </div>
                  )}

                  <div className="profile-stat-card">
                    <div className="stat-label">FargoRate</div>
                    {loadingFargo ? (
                      <Spin size="small" />
                    ) : (
                      <>
                        <div className="stat-value">{fargoData?.rating || "N/A"}</div>
                        <div className="stat-sublabel">
                          {fargoData?.robustness ? `Rob: ${fargoData.robustness}` : 'No Fargo ID'}
                        </div>
                      </>
                    )}
                  </div>

                  <div className="profile-stat-card">
                    <div className="stat-label">Win Rate</div>
                    {statsLoading ? (
                      <Spin size="small" />
                    ) : (
                      <>
                        <div className="stat-value success">{stats?.winRate?.toFixed(1) || 0}%</div>
                        <div className="stat-sublabel">
                          {stats?.totalWins || 0}W - {stats?.totalLosses || 0}L
                        </div>
                      </>
                    )}
                  </div>

                  <div className="profile-stat-card">
                    <div className="stat-label">Tournaments</div>
                    {statsLoading ? (
                      <Spin size="small" />
                    ) : (
                      <>
                        <div className="stat-value">{stats?.totalTournaments || 0}</div>
                        <div className="stat-sublabel">Participated</div>
                      </>
                    )}
                  </div>
                </div>

                {/* Stats by Game Type */}
                {!statsLoading && renderStatsByGameType()}
              </div>
            </div>
          </Card>

          {/* Matches & Tournaments Tabs */}
          <Card className="view-player-profile-tabs-card">
            <Tabs 
              items={tabItems}
              defaultActiveKey="matches"
              className="profile-tabs"
            />
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ViewPlayerProfile;
