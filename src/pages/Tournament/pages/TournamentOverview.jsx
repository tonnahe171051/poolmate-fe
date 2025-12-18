import React, { useMemo, useState, useEffect } from "react";
import { Empty, Modal, Button, Form, Input, message, Alert, Spin } from "antd";
import { useNavigate, Link } from "react-router-dom";
import {
  TournamentStatus,
  getStatusLabel,
  getPlayerTypeLabel,
  getBracketTypeLabel,
  getGameTypeLabel,
  getRuleLabel,
  getBreakFormatLabel,
  getBracketOrderingLabel,
  getStatusColor,
} from "../../../constants/tournamentEnums";
import tournamentService from "../../../services/tournamentService";
import { playerService } from "../../../services";
import { useAuth } from "../../../contexts/AuthContext";
import CountryFlag from "../../../components/common/CountryFlag";
import "../css/tournamentOverview.css";

const TournamentOverview = ({ tournament, onSwitchToPlayers }) => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [playerStats, setPlayerStats] = useState([]);
  const [playersMap, setPlayersMap] = useState({});

  // Join Tournament Modal State
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [joinLoading, setJoinLoading] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState(null);
  const [joinForm] = Form.useForm();

  // Fetch players list to get country data
  useEffect(() => {
    if (!tournament?.id) return;

    (async () => {
      try {
        const response = await tournamentService.getTournamentPlayers(
          tournament.id
        );
        const players = Array.isArray(response)
          ? response
          : response?.data || [];
        // Create a map of playerId/displayName to country
        const pMap = {};
        players.forEach((p) => {
          if (p.tournamentPlayerId) pMap[p.tournamentPlayerId] = p.country;
          if (p.playerId) pMap[p.playerId] = p.country;
          if (p.displayName) pMap[p.displayName.toLowerCase()] = p.country;
        });
        setPlayersMap(pMap);
      } catch (err) {
        console.warn("Players list not available:", err);
      }
    })();
  }, [tournament?.id]);

  // Fetch player stats for results
  useEffect(() => {
    if (!tournament?.id) return;

    const isInProgress =
      tournament?.status === "InProgress" ||
      tournament?.status === "In Progress" ||
      tournament?.status === 1;
    const isCompleted =
      tournament?.status === "Completed" || tournament?.status === 2;

    if ((isInProgress || isCompleted) && !tournament?.playerStats?.length) {
      (async () => {
        try {
          const response = await tournamentService.getPlayerStats(
            tournament.id
          );
          const stats = Array.isArray(response)
            ? response
            : response?.data || [];
          setPlayerStats(stats);
        } catch (err) {
          console.warn("Player stats not available:", err);
          // Fallback to standings data
          if (tournament?.standings) {
            const fallbackStats = [];
            if (tournament.standings.champion) {
              fallbackStats.push({
                ...tournament.standings.champion,
                ranking: 1,
              });
            }
            if (tournament.standings.runnerUp) {
              fallbackStats.push({
                ...tournament.standings.runnerUp,
                ranking: 2,
              });
            }
            if (tournament.standings.additionalPlacements) {
              tournament.standings.additionalPlacements.forEach((p, idx) => {
                fallbackStats.push({
                  ...p,
                  ranking: p.placementRank || 3 + idx,
                });
              });
            }
            setPlayerStats(fallbackStats);
          }
        }
      })();
    } else if (tournament?.playerStats?.length) {
      setPlayerStats(tournament.playerStats);
    }
  }, [
    tournament?.id,
    tournament?.status,
    tournament?.playerStats,
    tournament?.standings,
  ]);

  // Calculate progress from matches data
  const calculateProgress = () => {
    if (!tournament) return { percentage: 0, completed: 0, total: 0 };

    // ✅ FIX: Calculate based on actual completed matches, not champion existence
    const totalMatches = tournament.matches?.total || 0;
    const completedMatches = tournament.matches?.completed || 0;

    // ✅ FIX: Use toFixed(1) to show exact percentage like 99.6% instead of rounding to 100%
    const rawPercentage =
      totalMatches > 0 ? (completedMatches / totalMatches) * 100 : 0;
    const percentage =
      rawPercentage % 1 === 0
        ? rawPercentage
        : parseFloat(rawPercentage.toFixed(1));

    return { percentage, completed: completedMatches, total: totalMatches };
  };

  // ========== JOIN TOURNAMENT HANDLERS ==========

  // Handle Join Tournament button click
  const handleJoinClick = async () => {
    if (!isAuthenticated) {
      // Redirect to login with return URL
      navigate("/login", {
        state: {
          from: `/tournaments/${tournament.id}`,
          action: "join-tournament",
        },
      });
      return;
    }

    // Open modal and fetch player profile
    setShowJoinModal(true);
    setProfileLoading(true);
    setProfileError(null);

    try {
      const profiles = await playerService.getMyProfiles();
      if (profiles && profiles.length > 0) {
        const profile = profiles[0]; // Get first profile

        // Pre-fill form with profile data
        joinForm.setFieldsValue({
          displayName: profile.fullName || profile.displayName || "",
          nickname: profile.nickname || "",
          email: profile.email || "",
          phone: profile.phone || "",
          country: profile.country || "",
          city: profile.city || "",
        });
      } else {
        setProfileError("no-profile");
      }
    } catch (error) {
      console.error("Error fetching player profile:", error);
      if (
        error.response?.status === 404 ||
        error.message?.includes("not found")
      ) {
        setProfileError("no-profile");
      } else {
        setProfileError("fetch-error");
      }
    } finally {
      setProfileLoading(false);
    }
  };

  // Handle Join Tournament form submit
  const handleJoinSubmit = async (values) => {
    setJoinLoading(true);

    try {
      const result = await tournamentService.registerForTournament(
        tournament.id,
        {
          displayName: values.displayName,
          nickname: values.nickname || null,
          email: values.email || null,
          phone: values.phone || null,
          country: values.country || null,
          city: values.city || null,
        }
      );

      const successMessage = result.message || 'Registration successful! Your registration is pending approval from the organizer.';
      console.log('[Join Tournament] Success:', result);
      message.success(successMessage, 3);
      setShowJoinModal(false);
      joinForm.resetFields();
      
      // Delay reload to show success message
      setTimeout(() => {
        window.location.reload();
      }, 1500);
    } catch (error) {
      console.error('Error registering for tournament:', error);
      console.error('Error response:', error.response?.data);
      
      // Parse error from backend - handle both message format and ModelState errors
      let errorMsg = 'Failed to register. Please try again.';
      
      if (error.response?.data) {
        const errorData = error.response.data;
        
        // Check if it's a simple message
        if (errorData.message) {
          errorMsg = errorData.message;
        }
        // Check if it's ModelState validation errors (object with field names as keys)
        else if (typeof errorData === 'object' && !Array.isArray(errorData)) {
          const errors = [];
          Object.keys(errorData).forEach(key => {
            const fieldErrors = errorData[key];
            if (Array.isArray(fieldErrors)) {
              errors.push(...fieldErrors);
            } else if (typeof fieldErrors === 'string') {
              errors.push(fieldErrors);
            }
          });
          
          if (errors.length > 0) {
            errorMsg = errors.join('. ');
          }
        }
      }
      
      message.error(errorMsg);
    } finally {
      setJoinLoading(false);
    }
  };

  // Get sorted players for results table
  const sortedPlayerStats = useMemo(() => {
    const stats = playerStats || tournament?.playerStats || [];
    if (!stats.length) return [];

    return [...stats].sort((a, b) => {
      // Sort by ranking first
      if (a.ranking && b.ranking) return a.ranking - b.ranking;
      if (a.placementRank && b.placementRank) return a.placementRank - b.placementRank;
      // Then by wins (✅ FIX: API trả về wins, không phải matchesWon)
      if ((a.wins || a.matchesWon) !== (b.wins || b.matchesWon)) {
        return (b.wins || b.matchesWon || 0) - (a.wins || a.matchesWon || 0);
      }
      return 0;
    });
  }, [playerStats, tournament?.playerStats]);

  // Get top 3 for podium
  const podiumPlayers = useMemo(() => {
    const champion = tournament?.standings?.champion;
    const runnerUp = tournament?.standings?.runnerUp;
    const thirdPlace = tournament?.standings?.additionalPlacements?.[0];

    return { champion, runnerUp, thirdPlace };
  }, [tournament?.standings]);

  // Render match history badges (W/L)
  const renderMatchHistory = (player) => {
    // ✅ FIX: Backend API trả về wins/losses, không phải matchesWon/matchesLost
    const wins = player.wins || player.matchesWon || 0;
    const losses = player.losses || player.matchesLost || 0;
    
    const badges = [];
    // Generate W badges
    for (let i = 0; i < Math.min(wins, 6); i++) {
      badges.push(
        <span key={`w-${i}`} className="match-badge win">
          W
        </span>
      );
    }
    // Generate L badges
    for (let i = 0; i < Math.min(losses, 4); i++) {
      badges.push(
        <span key={`l-${i}`} className="match-badge loss">
          L
        </span>
      );
    }

    return badges.length > 0 ? badges : <span className="no-matches">-</span>;
  };

  // Get place display
  const getPlaceDisplay = (player, index) => {
    if (player.ranking) return player.ranking;
    if (player.placementRank) return player.placementRank;
    if (player.placement === "Champion") return 1;
    if (player.placement === "Runner-Up") return 2;
    if (player.placement === "Semi-Finalist") return index <= 3 ? "3" : "3";
    return index + 1;
  };

  // Get medal for top 3
  const getMedal = (place) => {
    if (place === 1) return "🥇";
    if (place === 2) return "🥈";
    if (place === 3 || place === "3") return "🥉";
    return null;
  };

  // Get country for player (from player data or playersMap)
  const getPlayerCountry = (player) => {
    if (player.country) return player.country;
    if (player.tournamentPlayerId && playersMap[player.tournamentPlayerId]) {
      return playersMap[player.tournamentPlayerId];
    }
    if (player.playerId && playersMap[player.playerId]) {
      return playersMap[player.playerId];
    }
    if (player.displayName && playersMap[player.displayName.toLowerCase()]) {
      return playersMap[player.displayName.toLowerCase()];
    }
    return null;
  };

  if (!tournament) {
    return (
      <div className="view-tournament__empty">
        <Empty description="No tournament data available" />
      </div>
    );
  }

  // Helper to normalize status (handle both string and number from backend)
  const isStatusUpcoming = (status) => {
    return status === "Upcoming" || status === TournamentStatus.UPCOMING;
  };

  const isStatusInProgress = (status) => {
    return (
      status === "InProgress" ||
      status === "In Progress" ||
      status === TournamentStatus.IN_PROGRESS
    );
  };

  const isStatusCompleted = (status) => {
    return status === "Completed" || status === TournamentStatus.COMPLETED;
  };

  // Format date helper
  const formatDate = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleString("en-US", {
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZoneName: "short",
    });
  };

  // Get status badge
  const renderStatusBadge = () => {
    const statusColor = getStatusColor(tournament.status);
    return (
      <div
        className="tournament-status-badge"
        style={{
          backgroundColor: statusColor.bg,
          color: statusColor.text,
          border: `1px solid ${statusColor.border}`,
        }}
      >
        {getStatusLabel(tournament.status)}
      </div>
    );
  };

  // Render registration section based on status
  const renderRegistrationSection = () => {
    console.log("🎯 Render Registration Section:", {
      status: tournament.status,
      onlineRegistrationEnabled: tournament.onlineRegistrationEnabled,
      isUpcoming: isStatusUpcoming(tournament.status),
      checkBoth:
        isStatusUpcoming(tournament.status) &&
        tournament.onlineRegistrationEnabled,
    });

    if (
      isStatusUpcoming(tournament.status) &&
      tournament.onlineRegistrationEnabled
    ) {
      const isFull =
        tournament.bracketSizeEstimate &&
        tournament.totalPlayers >= tournament.bracketSizeEstimate;

      return (
        <div className="view-tournament__section">
          <div className="view-tournament__section-header">
            <h2>ONLINE REGISTRATION (OPEN)</h2>
            {renderStatusBadge()}
          </div>
          <div className="additional-info-grid">
            <div className="info-item">
              <span className="info-label">Total Players</span>
              <span className="info-value">
                {tournament.totalPlayers} registered
              </span>
            </div>
            {tournament.bracketSizeEstimate && (
              <div className="info-item">
                <span className="info-label">Bracket Size</span>
                <span className="info-value">
                  {Math.max(
                    0,
                    tournament.bracketSizeEstimate - tournament.totalPlayers
                  )}{" "}
                  spots left
                </span>
              </div>
            )}
            {tournament.entryFee && (
              <div className="info-item">
                <span className="info-label">Entry Fee</span>
                <span className="info-value">
                  {tournament.entryFee.toLocaleString("vi-VN")} VND
                </span>
              </div>
            )}
          </div>
          <Button
            type="primary"
            size="large"
            className="join-tournament-btn"
            onClick={handleJoinClick}
            disabled={isFull}
            style={{
              backgroundColor: isFull ? "#d9d9d9" : "#E5B300",
              borderColor: isFull ? "#d9d9d9" : "#E5B300",
              width: "100%",
              height: "48px",
              fontWeight: 600,
              marginTop: "16px",
            }}
          >
            {isFull ? "Tournament Full" : "Join Tournament"}
          </Button>
        </div>
      );
    } else if (isStatusInProgress(tournament.status)) {
      const progress = calculateProgress();
      return (
        <div className="view-tournament__section in-progress-section">
          <div className="view-tournament__section-header">
            <h2>OVERVIEW</h2>
            {renderStatusBadge()}
          </div>

          {/* Progress Bar Section - InProgress Tournament */}
          <div className="tournament-progress-container">
            <div className="tournament-progress-bar">
              <div
                className="tournament-progress-fill"
                style={{ width: `${progress.percentage}%` }}
              />
              <span className="tournament-progress-text">
                {progress.percentage}% Complete ({progress.completed} of{" "}
                {progress.total} matches)
              </span>
            </div>
          </div>

          {/* Stats Row */}
          <div className="in-progress-stats">
            <div className="stat-box">
              <span className="stat-box-label">PLAYERS</span>
              <span className="stat-box-value">{tournament.totalPlayers}</span>
            </div>
            <div className="stat-box">
              <span className="stat-box-label">TABLES</span>
              <span className="stat-box-value">{tournament.totalTables}</span>
            </div>
          </div>
        </div>
      );
    } else if (isStatusCompleted(tournament.status)) {
      return (
        <div className="view-tournament__section">
          <div className="view-tournament__section-header">
            <h2>TOURNAMENT STATUS</h2>
            {renderStatusBadge()}
          </div>
          <div className="tournament-completed">
            <div className="completed-icon">🏆</div>
            <div className="completed-text">Tournament has ended</div>
            <div className="completed-info">
              <div className="info-row">
                <span>Ended on:</span>
                <span>{formatDate(tournament.endUtc)}</span>
              </div>
              <div className="info-row">
                <span>Total Players:</span>
                <span>{tournament.totalPlayers}</span>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="view-tournament__section">
        <div className="view-tournament__section-header">
          <h2>REGISTRATION</h2>
          {renderStatusBadge()}
        </div>
        <div className="registration-closed">
          <div className="closed-icon">🔒</div>
          <div className="closed-text">Online registration is closed</div>
        </div>
      </div>
    );
  };

  return (
    <div className="view-tournament__body">
      {/* Left Column - Overview Details */}
      <div className="view-tournament__left">
        <div className="view-tournament__section">
          <div className="view-tournament__section-header">
            <h2>OVERVIEW</h2>
            <div className="view-tournament__section-tabs">
              <button className="active">DETAILS</button>
              <button onClick={onSwitchToPlayers}>
                PLAYERS ({tournament.totalPlayers})
              </button>
            </div>
          </div>

          <div className="view-tournament__details">
            <div className="detail-row">
              <span className="detail-label">Name</span>
              <span className="detail-value">{tournament.name}</span>
            </div>

            {tournament.description && (
              <div className="detail-row">
                <span className="detail-label">Description</span>
                <span className="detail-value">{tournament.description}</span>
              </div>
            )}

            <div className="detail-row">
              <span className="detail-label">Status</span>
              <span className="detail-value">
                {getStatusLabel(tournament.status)}
              </span>
            </div>

            <div className="detail-row">
              <span className="detail-label">Start date</span>
              <span className="detail-value">
                {formatDate(tournament.startUtc)}
              </span>
            </div>

            {tournament.endUtc && (
              <div className="detail-row">
                <span className="detail-label">End date</span>
                <span className="detail-value">
                  {formatDate(tournament.endUtc)}
                </span>
              </div>
            )}

            <div className="detail-row">
              <span className="detail-label">Organizer</span>
              <span className="detail-value">
                {(() => {
                  const creatorId =
                    tournament.creatorId ||
                    tournament.userId ||
                    tournament.organizerId ||
                    tournament.ownerId ||
                    tournament.ownerUserId ||
                    tournament.createdBy ||
                    tournament?.creator?.id;
                  return creatorId ? (
                    <Link
                      to={`/user/${creatorId}/posts`}
                      style={{
                        color: "#E5B300",
                        textDecoration: "underline",
                        cursor: "pointer",
                        position: "relative",
                        zIndex: 10,
                      }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      {tournament.creatorName}
                    </Link>
                  ) : (
                    tournament.creatorName
                  );
                })()}
              </span>
            </div>

            <div className="detail-row">
              <span className="detail-label">Player type</span>
              <span className="detail-value">
                {getPlayerTypeLabel(tournament.playerType)}
              </span>
            </div>

            <div className="detail-row">
              <span className="detail-label">Tournament format</span>
              <span className="detail-value">
                {getBracketTypeLabel(tournament.bracketType)}
              </span>
            </div>

            <div className="detail-row">
              <span className="detail-label">Game type</span>
              <span className="detail-value">
                {getGameTypeLabel(tournament.gameType)}
              </span>
            </div>

            <div className="detail-row">
              <span className="detail-label">Draw type</span>
              <span className="detail-value">
                {getBracketOrderingLabel(tournament.bracketOrdering)}
              </span>
            </div>

            {tournament.bracketSizeEstimate && (
              <div className="detail-row">
                <span className="detail-label">Bracket size</span>
                <span className="detail-value">
                  {tournament.bracketSizeEstimate}
                </span>
              </div>
            )}

            <div className="detail-row">
              <span className="detail-label">Total Players</span>
              <span className="detail-value">{tournament.totalPlayers}</span>
            </div>

            <div className="detail-row">
              <span className="detail-label">Tables</span>
              <span className="detail-value">{tournament.totalTables}</span>
            </div>

            {tournament.winnersRaceTo && (
              <div className="detail-row">
                <span className="detail-label">Winners race to</span>
                <span className="detail-value">{tournament.winnersRaceTo}</span>
              </div>
            )}

            {tournament.losersRaceTo && (
              <div className="detail-row">
                <span className="detail-label">Losers race to</span>
                <span className="detail-value">{tournament.losersRaceTo}</span>
              </div>
            )}

            {tournament.finalsRaceTo && (
              <div className="detail-row">
                <span className="detail-label">Finals race to</span>
                <span className="detail-value">{tournament.finalsRaceTo}</span>
              </div>
            )}

            <div className="detail-row">
              <span className="detail-label">Rules</span>
              <span className="detail-value">
                {getRuleLabel(tournament.rule)}
              </span>
            </div>

            {tournament.breakFormat !== null &&
              tournament.breakFormat !== undefined && (
                <div className="detail-row">
                  <span className="detail-label">Break format</span>
                  <span className="detail-value">
                    {getBreakFormatLabel(tournament.breakFormat)}
                  </span>
                </div>
              )}

            <div className="detail-row">
              <span className="detail-label">Visibility</span>
              <span className="detail-value">
                {tournament.isPublic ? "Public" : "Private"}
              </span>
            </div>

            <div className="detail-row">
              <span className="detail-label">Online registration</span>
              <span className="detail-value">
                {tournament.onlineRegistrationEnabled ? "Enabled" : "Disabled"}
              </span>
            </div>

            {tournament.createdAt && (
              <div className="detail-row">
                <span className="detail-label">Created at</span>
                <span className="detail-value">
                  {formatDate(tournament.createdAt)}
                </span>
              </div>
            )}

            {tournament.updatedAt && (
              <div className="detail-row">
                <span className="detail-label">Last updated</span>
                <span className="detail-value">
                  {formatDate(tournament.updatedAt)}
                </span>
              </div>
            )}

            {tournament.flyerUrl && (
              <div className="detail-row">
                <span className="detail-label">Flyer</span>
                <span className="detail-value">Uploaded</span>
              </div>
            )}

            {tournament.entryFee !== null &&
              tournament.entryFee !== undefined && (
                <div className="detail-row">
                  <span className="detail-label">Entry fee</span>
                  <span className="detail-value">
                    {tournament.entryFee.toLocaleString("vi-VN")} VND
                  </span>
                </div>
              )}

            {tournament.adminFee !== null &&
              tournament.adminFee !== undefined && (
                <div className="detail-row">
                  <span className="detail-label">Admin fee</span>
                  <span className="detail-value">
                    {tournament.adminFee.toLocaleString("vi-VN")} VND
                  </span>
                </div>
              )}

            {tournament.addedMoney !== null &&
              tournament.addedMoney !== undefined && (
                <div className="detail-row">
                  <span className="detail-label">Added money</span>
                  <span className="detail-value">
                    {tournament.addedMoney.toLocaleString("vi-VN")} VND
                  </span>
                </div>
              )}

            {tournament.totalPrize !== null &&
              tournament.totalPrize !== undefined && (
                <div className="detail-row">
                  <span className="detail-label">Total Prize</span>
                  <span className="detail-value prize-highlight">
                    {tournament.totalPrize.toLocaleString("vi-VN")} VND
                  </span>
                </div>
              )}
          </div>
        </div>

        {/* Venue Section */}
        {tournament.venue && (
          <div className="view-tournament__section">
            <div className="view-tournament__section-header">
              <h2>VENUE</h2>
            </div>
            <div className="venue-info">
              <div className="venue-icon">📍</div>
              <div className="venue-details">
                <div className="venue-name">{tournament.venue.name}</div>
                {tournament.venue.address && (
                  <div className="venue-address">
                    {tournament.venue.address}
                  </div>
                )}
                {tournament.venue.city && (
                  <div className="venue-city">{tournament.venue.city}</div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Right Column - Registration/Status & Results */}
      <div className="view-tournament__right">
        {/* Dynamic registration/status section based on tournament status */}
        {renderRegistrationSection()}

        {/* Results Section - Show for in-progress and completed tournaments */}
        {(isStatusInProgress(tournament.status) ||
          isStatusCompleted(tournament.status)) && (
          <div className="view-tournament__section results-section">
            <div className="view-tournament__section-header">
              <h2>RESULTS</h2>
            </div>

            {/* Podium - Top 3 */}
            {(podiumPlayers.champion ||
              podiumPlayers.runnerUp ||
              podiumPlayers.thirdPlace) && (
              <div className="results-podium">
                {/* 2nd Place - Left */}
                <div className="podium-item podium-second">
                  {podiumPlayers.runnerUp ? (
                    <>
                      <div className="podium-rank">②</div>
                      <div className="podium-name">
                        {podiumPlayers.runnerUp.displayName}
                      </div>
                    </>
                  ) : (
                    <div className="podium-empty">-</div>
                  )}
                </div>

                {/* 1st Place - Center (Elevated) */}
                <div className="podium-item podium-first">
                  {podiumPlayers.champion ? (
                    <>
                      <div className="podium-rank">①</div>
                      <div className="podium-name">
                        {podiumPlayers.champion.displayName}
                      </div>
                    </>
                  ) : (
                    <div className="podium-empty">-</div>
                  )}
                </div>

                {/* 3rd Place - Right */}
                <div className="podium-item podium-third">
                  {podiumPlayers.thirdPlace ? (
                    <>
                      <div className="podium-rank">③</div>
                      <div className="podium-name">
                        {podiumPlayers.thirdPlace.displayName}
                      </div>
                    </>
                  ) : (
                    <div className="podium-empty">-</div>
                  )}
                </div>
              </div>
            )}

            {/* Podium Base Bar */}
            {(podiumPlayers.champion ||
              podiumPlayers.runnerUp ||
              podiumPlayers.thirdPlace) && (
              <div className="podium-base">
                <div className="podium-bar second">2nd</div>
                <div className="podium-bar first">1st</div>
                <div className="podium-bar third">3rd</div>
              </div>
            )}

            {/* Results Table */}
            {sortedPlayerStats.length > 0 ? (
              <div className="results-table">
                <div className="results-table-header">
                  <div className="col-place">Place</div>
                  <div className="col-name">Name</div>
                  <div className="col-history">Match History</div>
                </div>
                <div className="results-table-body">
                  {sortedPlayerStats.map((player, index) => {
                    const place = getPlaceDisplay(player, index);
                    const medal = getMedal(place);
                    const country = getPlayerCountry(player);
                    return (
                      <div
                        key={player.tournamentPlayerId || index}
                        className="result-row"
                      >
                        <div className="col-place">
                          {medal && <span className="medal">{medal}</span>}
                          <span className="place-number">{place}</span>
                        </div>
                        <div className="col-name">
                          {country && (
                            <CountryFlag countryCode={country} size="small" />
                          )}
                          <span className="player-name">
                            {player.displayName || player.name || "Unknown"}
                          </span>
                        </div>
                        <div className="col-history">
                          {renderMatchHistory(player)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="results-empty">
                <div className="empty-icon">🏆</div>
                <div className="empty-text">Results will be available soon</div>
              </div>
            )}
          </div>
        )}

        {/* Tournament Image/Flyer */}
        {tournament.flyerUrl && (
          <div className="view-tournament__section">
            <div className="view-tournament__section-header">
              <h2>TOURNAMENT FLYER</h2>
            </div>
            <div className="tournament-flyer">
              <img src={tournament.flyerUrl} alt={tournament.name} />
            </div>
          </div>
        )}
      </div>

      {/* Join Tournament Modal */}
      <Modal
        title="Join Tournament"
        open={showJoinModal}
        onCancel={() => {
          setShowJoinModal(false);
          joinForm.resetFields();
          setProfileError(null);
        }}
        footer={null}
        width={500}
        destroyOnClose
      >
        {profileLoading ? (
          <div style={{ textAlign: "center", padding: "40px 0" }}>
            <Spin size="large" />
            <div style={{ marginTop: 16, color: "#666" }}>
              Loading your profile...
            </div>
          </div>
        ) : profileError === "no-profile" ? (
          <div style={{ textAlign: "center", padding: "20px 0" }}>
            <Alert
              type="warning"
              showIcon
              message="Player Profile Required"
              description="You must create a player profile before registering for tournaments."
              style={{ marginBottom: 20 }}
            />
            <Button
              type="primary"
              onClick={() => {
                setShowJoinModal(false);
                navigate("/profile/player");
              }}
            >
              Create Player Profile
            </Button>
          </div>
        ) : profileError === "fetch-error" ? (
          <Alert
            type="error"
            showIcon
            message="Error"
            description="Failed to load your profile. Please try again."
          />
        ) : (
          <>
            <Alert
              type="info"
              showIcon
              message="Registration Info"
              description={`You are registering for "${tournament.name}". Your registration will be pending until the organizer approves it.`}
              style={{ marginBottom: 20 }}
            />

            <Form
              form={joinForm}
              layout="vertical"
              onFinish={handleJoinSubmit}
              requiredMark="optional"
            >
              <Form.Item
                name="displayName"
                label="Display Name"
                rules={[
                  { required: true, message: "Please enter your display name" },
                ]}
              >
                <Input placeholder="Your name as shown in tournament" />
              </Form.Item>

              <Form.Item name="nickname" label="Nickname">
                <Input placeholder="Optional nickname" />
              </Form.Item>

              <Form.Item
                name="email"
                label="Email"
                rules={[
                  { type: "email", message: "Please enter a valid email" },
                ]}
              >
                <Input placeholder="your@email.com" />
              </Form.Item>

              <Form.Item
                name="phone"
                label="Phone"
                rules={[
                  {
                    pattern: /^\+?\d{10,15}$/,
                    message: "Phone must be 10-15 digits (optional leading +)",
                  },
                ]}
              >
                <Input placeholder="0901234567 or +84901234567" />
              </Form.Item>

              <div style={{ display: "flex", gap: 16 }}>
                <Form.Item
                  name="country"
                  label="Country"
                  style={{ flex: 1 }}
                  rules={[
                    {
                      max: 2,
                      message:
                        "Country code must be 2 characters (e.g., VN, US)",
                    },
                  ]}
                >
                  <Input
                    placeholder="VN"
                    maxLength={2}
                    style={{ textTransform: "uppercase" }}
                  />
                </Form.Item>

                <Form.Item name="city" label="City" style={{ flex: 2 }}>
                  <Input placeholder="Hà Nội" />
                </Form.Item>
              </div>

              <Form.Item style={{ marginBottom: 0, marginTop: 16 }}>
                <div
                  style={{
                    display: "flex",
                    gap: 12,
                    justifyContent: "flex-end",
                  }}
                >
                  <Button onClick={() => setShowJoinModal(false)}>
                    Cancel
                  </Button>
                  <Button
                    type="primary"
                    htmlType="submit"
                    loading={joinLoading}
                    style={{
                      backgroundColor: "#E5B300",
                      borderColor: "#E5B300",
                    }}
                  >
                    Register for Tournament
                  </Button>
                </div>
              </Form.Item>
            </Form>
          </>
        )}
      </Modal>
    </div>
  );
};

export default TournamentOverview;
