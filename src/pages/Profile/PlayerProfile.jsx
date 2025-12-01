import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Card, Button, message, Spin, Empty, Table, Tag, Pagination } from "antd";
import { ArrowLeftOutlined, PlusOutlined } from "@ant-design/icons";
import CountryFlag from "../../components/common/CountryFlag";
import { playerService, fargoService } from "../../services";
import Sidebar from "../../components/Sidebar";
import "./playerProfile.css";

const PlayerProfile = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [playerProfile, setPlayerProfile] = useState(null);
  const [fargoData, setFargoData] = useState(null);
  const [loadingFargo, setLoadingFargo] = useState(false);
  
  // Match History State
  const [matchesData, setMatchesData] = useState(null);
  const [matchesLoading, setMatchesLoading] = useState(false);
  const [matchesPage, setMatchesPage] = useState(1);
  const [matchesPageSize] = useState(10);

  // Tournaments State
  const [tournamentsData, setTournamentsData] = useState(null);
  const [tournamentsLoading, setTournamentsLoading] = useState(false);
  const [tournamentsPage, setTournamentsPage] = useState(1);
  const [tournamentsPageSize] = useState(10);

  useEffect(() => {
    loadPlayerProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Load matches and tournaments when profile is loaded
  useEffect(() => {
    if (playerProfile) {
      loadMyMatches(1);
      loadMyTournaments(1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playerProfile]);

  const loadPlayerProfile = async () => {
    try {
      setLoading(true);
      const profiles = await playerService.getMyProfiles();
      
      if (profiles && profiles.length > 0) {
        const profile = profiles[0];
        setPlayerProfile(profile);
        
        // Load Fargo data if fargoId exists
        if (profile.fargoId) {
          loadFargoData(profile.fargoId);
        }
      } else {
        setPlayerProfile(null);
      }
    } catch (error) {
      console.error("Failed to load player profile:", error);
      if (error.response?.status === 404 || error.status === 404) {
        console.log("No player profile found");
        setPlayerProfile(null);
      } else {
        message.error("Failed to load player profile");
        setPlayerProfile(null);
      }
    } finally {
      setLoading(false);
    }
  };

  const loadMyMatches = async (pageIndex) => {
    try {
      setMatchesLoading(true);
      const data = await playerService.getMyMatches(pageIndex, matchesPageSize);
      setMatchesData(data);
      setMatchesPage(pageIndex);
    } catch (error) {
      console.error("Failed to load matches:", error);
      message.error("Failed to load match history");
    } finally {
      setMatchesLoading(false);
    }
  };

  const loadMyTournaments = async (pageIndex) => {
    try {
      setTournamentsLoading(true);
      const data = await playerService.getMyTournaments(pageIndex, tournamentsPageSize);
      setTournamentsData(data);
      setTournamentsPage(pageIndex);
    } catch (error) {
      console.error("Failed to load tournaments:", error);
      message.error("Failed to load tournaments");
    } finally {
      setTournamentsLoading(false);
    }
  };

  const handleCreateProfile = async () => {
    try {
      setCreating(true);
      message.loading({ content: "Creating player profile...", key: "create", duration: 0 });
      
      console.log('📝 Calling POST /api/players...');
      
      const newProfile = await playerService.createPlayerProfile();
      
      console.log('✅ Player profile created:', newProfile);
      message.success({ content: "Player profile created successfully!", key: "create", duration: 2 });
      setPlayerProfile(newProfile);
      
      if (newProfile.fargoId) {
        loadFargoData(newProfile.fargoId);
      }
    } catch (error) {
      console.error("❌ Failed to create player profile:", error);
      console.error("Error response:", error.response);
      console.error("Error data:", error.response?.data);
      message.destroy("create");
      
      if (error.response?.status === 409 || error.status === 409) {
        message.warning("You already have a player profile. Refreshing...");
        loadPlayerProfile();
      } else if (error.response?.status === 401 || error.status === 401) {
        message.error("Please login to create player profile");
      } else if (error.response?.status === 400 || error.status === 400) {
        const errorMsg = error.response?.data?.message || error.message || "User account not found";
        message.error(errorMsg);
      } else if (error.response?.status === 500 || error.status === 500) {
        const errorMsg = error.response?.data?.message || "Server error. Please contact support.";
        message.error(`Server Error: ${errorMsg}`);
        console.error("💥 Server returned 500. Check backend logs for details.");
      } else {
        const errorMsg = error.response?.data?.message || error.message || "Failed to create player profile";
        message.error(errorMsg);
      }
    } finally {
      setCreating(false);
    }
  };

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

  const handleBackClick = () => {
    navigate("/profile");
  };

  // Format match result with color
  const getResultColor = (result) => {
    return result === "Win" ? "green" : "red";
  };

  const getResultText = (result) => {
    return result === "Win" ? "✓ Win" : "✗ Loss";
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

  // Tournament Table Columns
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
      width: 200,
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
      render: (status) => {
        const color = status === "Completed" ? "green" : status === "InProgress" ? "orange" : "blue";
        return <Tag color={color}>{status}</Tag>;
      },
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

  if (loading) {
    return (
      <div className="player-profile-page">
        <Sidebar />
        <div className="player-profile-main">
          <div className="player-profile-loading-container">
            <Spin size="large" />
            <p>Loading player profile...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!playerProfile) {
    return (
      <div className="player-profile-page">
        <Sidebar />
        <div className="player-profile-main">
          <div className="player-profile-header">
            <div className="player-profile-header-content">
              <Button
                className="player-profile-back-btn"
                icon={<ArrowLeftOutlined />}
                onClick={handleBackClick}
              >
                Back to Profile
              </Button>
            </div>
          </div>

          <div className="player-profile-empty-container">
            <Card style={{ maxWidth: 600, margin: '0 auto', textAlign: 'center', padding: '40px 20px' }}>
              <Empty 
                description={null}
                image={Empty.PRESENTED_IMAGE_SIMPLE}
              />
              <h2 style={{ marginTop: 24, marginBottom: 12, fontSize: 20, fontWeight: 600 }}>
                No Player Profile Yet
              </h2>
              <p style={{ color: '#6B7280', marginBottom: 24, fontSize: 14 }}>
                Create your player profile to participate in tournaments and track your stats.
                Your profile will be automatically created from your account information.
              </p>
              <Button
                type="primary"
                size="large"
                icon={<PlusOutlined />}
                onClick={handleCreateProfile}
                loading={creating}
                style={{ height: 44, fontSize: 16, padding: '0 32px' }}
              >
                {creating ? "Creating Profile..." : "Create Player Profile"}
              </Button>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="player-profile-page">
      <Sidebar />
      
      <div className="player-profile-main">
        <div className="player-profile-header">
          <div className="player-profile-header-content">
            <Button
              className="player-profile-back-btn"
              icon={<ArrowLeftOutlined />}
              onClick={handleBackClick}
            >
              Back to Profile
            </Button>
          </div>
        </div>

        <div className="player-profile-content">
          <Card className="player-profile-info-card" style={{ padding: '40px' }}>
            <div style={{ 
              display: 'flex', 
              gap: 40, 
              alignItems: 'flex-start',
              flexWrap: 'wrap'
            }}>
              <div style={{ 
                display: 'flex', 
                flexDirection: 'column',
                alignItems: 'center',
                minWidth: 200
              }}>
                <div style={{
                  width: 150,
                  height: 150,
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #E5B300 0%, #D4A500 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 64,
                  fontWeight: 700,
                  color: '#fff',
                  border: '5px solid #fff',
                  boxShadow: '0 4px 12px rgba(229, 179, 0, 0.3)',
                  marginBottom: 16
                }}>
                  {playerProfile.fullName?.charAt(0).toUpperCase() || 'P'}
                </div>
                
                {playerProfile.createdAt && (
                  <div style={{ 
                    textAlign: 'center',
                    color: 'rgba(73, 69, 79, 0.70)',
                    fontSize: 13
                  }}>
                    Member since<br/>
                    <strong style={{ color: '#413B89' }}>
                      {new Date(playerProfile.createdAt).toLocaleDateString('en-US', { 
                        month: 'short', 
                        year: 'numeric' 
                      })}
                    </strong>
                  </div>
                )}
              </div>

              <div style={{ flex: 1, minWidth: 600 }}>
                <div style={{ marginBottom: 24 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                    {playerProfile.country && (
                      <CountryFlag 
                        countryCode={playerProfile.country} 
                        size="large"
                        showTooltip={false}
                      />
                    )}
                    <h1 style={{ 
                      fontSize: 32, 
                      fontWeight: 700, 
                      margin: 0,
                      color: '#413B89'
                    }}>
                      {playerProfile.fullName || "Player"}
                    </h1>
                    {playerProfile.nickname && (
                      <span style={{
                        color: '#E5B300',
                        fontSize: 18,
                        fontStyle: 'italic'
                      }}>
                        "{playerProfile.nickname}"
                      </span>
                    )}
                  </div>
                  
                  <div style={{ 
                    display: 'flex', 
                    gap: 24, 
                    flexWrap: 'wrap',
                    color: 'rgba(73, 69, 79, 0.80)',
                    fontSize: 14
                  }}>
                    {playerProfile.email && <span>📧 {playerProfile.email}</span>}
                    {playerProfile.phone && <span>📞 {playerProfile.phone}</span>}
                    {playerProfile.city && playerProfile.country && (
                      <span>📍 {playerProfile.city}, {playerProfile.country}</span>
                    )}
                  </div>
                </div>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                  gap: 16
                }}>
                  {playerProfile.skillLevel && (
                    <div style={{
                      background: 'rgba(229, 179, 0, 0.1)',
                      border: '2px solid #E5B300',
                      borderRadius: 10,
                      padding: 16,
                      textAlign: 'center'
                    }}>
                      <div style={{ fontSize: 11, color: 'rgba(73, 69, 79, 0.70)', marginBottom: 8, textTransform: 'uppercase', fontWeight: 500 }}>
                        Skill Level
                      </div>
                      <div style={{ fontSize: 28, fontWeight: 700, color: '#E5B300' }}>
                        {playerProfile.skillLevel}
                      </div>
                    </div>
                  )}

                  <div style={{
                    background: '#fff',
                    border: '2px solid #EBEBEE',
                    borderRadius: 10,
                    padding: 16,
                    textAlign: 'center'
                  }}>
                    <div style={{ fontSize: 11, color: 'rgba(73, 69, 79, 0.70)', marginBottom: 8, textTransform: 'uppercase', fontWeight: 500 }}>
                      FargoRate
                    </div>
                    {loadingFargo ? (
                      <Spin size="small" />
                    ) : (
                      <>
                        <div style={{ fontSize: 28, fontWeight: 700, color: '#413B89' }}>
                          {fargoData?.rating || "N/A"}
                        </div>
                        <div style={{ fontSize: 10, color: 'rgba(73, 69, 79, 0.60)' }}>
                          {fargoData?.robustness ? `Rob: ${fargoData.robustness}` : playerProfile.fargoId ? `ID: ${playerProfile.fargoId}` : 'No ID'}
                        </div>
                      </>
                    )}
                  </div>

                  <div style={{
                    background: '#fff',
                    border: '2px solid #EBEBEE',
                    borderRadius: 10,
                    padding: 16,
                    textAlign: 'center'
                  }}>
                    <div style={{ fontSize: 11, color: 'rgba(73, 69, 79, 0.70)', marginBottom: 8, textTransform: 'uppercase', fontWeight: 500 }}>
                      Total Matches
                    </div>
                    <div style={{ fontSize: 28, fontWeight: 700, color: '#413B89' }}>
                      {matchesData?.totalRecords || 0}
                    </div>
                    <div style={{ fontSize: 10, color: 'rgba(73, 69, 79, 0.60)' }}>Completed</div>
                  </div>

                  <div style={{
                    background: '#fff',
                    border: '2px solid #EBEBEE',
                    borderRadius: 10,
                    padding: 16,
                    textAlign: 'center'
                  }}>
                    <div style={{ fontSize: 11, color: 'rgba(73, 69, 79, 0.70)', marginBottom: 8, textTransform: 'uppercase', fontWeight: 500 }}>
                      Win Rate
                    </div>
                    <div style={{ fontSize: 28, fontWeight: 700, color: '#0EAD69' }}>
                      {matchesData?.items && matchesData.items.length > 0
                        ? Math.round((matchesData.items.filter(m => m.result === "Win").length / matchesData.items.length) * 100)
                        : 0
                      }%
                    </div>
                    <div style={{ fontSize: 10, color: 'rgba(73, 69, 79, 0.60)' }}>Overall</div>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* Match History Section */}
          <Card className="player-profile-match-history-card">
            <h2 className="player-profile-section-title">Match History</h2>
            {matchesLoading ? (
              <div style={{ textAlign: 'center', padding: '40px 0' }}>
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
                  <div style={{ marginTop: 16, textAlign: 'center' }}>
                    <Pagination
                      current={matchesPage}
                      total={matchesData.totalRecords}
                      pageSize={matchesPageSize}
                      onChange={(page) => loadMyMatches(page)}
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
          </Card>

          {/* My Tournaments Section */}
          <Card className="player-profile-match-history-card">
            <h2 className="player-profile-section-title">My Tournaments</h2>
            {tournamentsLoading ? (
              <div style={{ textAlign: 'center', padding: '40px 0' }}>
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
                  <div style={{ marginTop: 16, textAlign: 'center' }}>
                    <Pagination
                      current={tournamentsPage}
                      total={tournamentsData.totalCount}
                      pageSize={tournamentsPageSize}
                      onChange={(page) => loadMyTournaments(page)}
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
          </Card>

        </div>
      </div>
    </div>
  );
};

export default PlayerProfile;
