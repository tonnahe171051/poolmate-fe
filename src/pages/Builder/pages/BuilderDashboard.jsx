import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  ArrowLeftOutlined,
} from "@ant-design/icons";
import { Spin, Empty, message, Button, Modal } from "antd";
import tournamentService from "../../../services/tournamentService";
import {
  getPlayerTypeLabel,
  getBracketTypeLabel,
  getGameTypeLabel,
  getRuleLabel,
  getBreakFormatLabel,
  getBracketOrderingLabel,
} from "../../../constants/tournamentEnums";
import BuilderSidebar from "../../../components/Sidebar/BuilderSidebar";
import "../css/builderDashboard.css";

const BuilderDashboard = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tournament, setTournament] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if player count exceeds bracket assigned count
    const checkPlayerBracketMismatch = async (tournamentData, players) => {
      try {
        // Fetch bracket to check assigned players
        let bracket = null;
        try {
          bracket = await tournamentService.getBracket(id);
        } catch {
          // No bracket yet, skip check
          return;
        }

        const playerCount = Array.isArray(players) ? players.length : 0;

        // Compute number of distinct players currently assigned in stage 1 matches
        let assignedCount = 0;
        if (
          bracket &&
          Array.isArray(bracket.stages) &&
          bracket.stages.length > 0
        ) {
          const stage1 = bracket.stages[0];
          const assignedSet = new Set();
          (stage1.brackets || []).forEach((bracketSide) => {
            (bracketSide.rounds || []).forEach((round) => {
              (round.matches || []).forEach((m) => {
                if (m.player1 && m.player1.tpId)
                  assignedSet.add(m.player1.tpId);
                if (m.player2 && m.player2.tpId)
                  assignedSet.add(m.player2.tpId);
              });
            });
          });
          assignedCount = assignedSet.size;
        }

        // If there is an existing bracket with assigned players, and current tournament players
        // now exceed the assigned players, warn the user to reset the bracket.
        if (assignedCount > 0 && playerCount > assignedCount) {
          const extra = playerCount - assignedCount;
          Modal.confirm({
            title: "Players added since bracket creation",
            content: `There are ${extra} new player(s) that are not present in the current bracket assignments (${assignedCount}). You should reset the bracket before starting the tournament to ensure bracket integrity.`,
            okText: "Reset Bracket",
            cancelText: "Continue Anyway",
            onOk: async () => {
              try {
                await tournamentService.resetBracket(id);
                message.success("Bracket has been reset.");
                // Reload page to refresh data
                window.location.reload();
              } catch (err) {
                console.error(err);
                message.error("Failed to reset bracket.");
              }
            },
          });
        }
      } catch (err) {
        console.error("Player-bracket mismatch check failed:", err);
      }
    };

    const fetchTournamentData = async () => {
      try {
        setLoading(true);
        const data = await tournamentService.getTournamentDetail(id);

        // Fetch players to calculate proper stats
        let players = [];
        try {
          players = await tournamentService.getTournamentPlayers(id);
        } catch (error) {
          console.warn("Failed to fetch tournament players:", error);
        }

        // Calculate player stats based on status
        const confirmedPlayers = players.filter(
          (p) => p.status === "Confirmed"
        ).length;
        const unconfirmedPlayers = players.filter(
          (p) => p.status === "Pending"
        ).length;
        const waitingListPlayers = players.filter(
          (p) => p.status === "Waiting"
        ).length;

        data.confirmedPlayers = confirmedPlayers;
        data.unconfirmedPlayers = unconfirmedPlayers;
        data.waitingListPlayers = waitingListPlayers;

        // Fetch status summary if tournament is started to get real match stats
        if (data.isStarted) {
          try {
            const statusSummary = await tournamentService.getStatusSummary(id);
            // Merge status-summary data for accurate progress
            data.matches = statusSummary.matches;
            data.completionPercent = statusSummary.completionPercent;
            // ✅ NEW: Merge standings (champion, runnerUp, additionalPlacements)
            data.standings = {
              champion: statusSummary.champion,
              runnerUp: statusSummary.runnerUp,
              additionalPlacements: statusSummary.additionalPlacements,
            };
          } catch (error) {
            console.warn("Failed to fetch status summary:", error);
          }
        }

        setTournament(data);
        console.log("Tournament Data:", data);

        // ✅ Check player count vs bracket assigned count (only if tournament not started)
        if (!data.isStarted) {
          checkPlayerBracketMismatch(data, players);
        }
      } catch (error) {
        console.error("Error fetching tournament:", error);
        message.error("Failed to load tournament data");
      } finally {
        setLoading(false);
      }
    };

    fetchTournamentData();
  }, [id]);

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

  const calculateProgress = () => {
    if (!tournament)
      return { percentage: 0, completed: 0, total: 0, stageProgress: "" };

    // Use matches object from status-summary API if available
    const totalMatches =
      tournament.matches?.total || tournament.totalMatches || 0;
    const completedMatches =
      tournament.matches?.completed || tournament.completedMatches || 0;

    // ✅ FIX: Calculate based on actual completed matches, not champion existence
    const percentage =
      tournament.completionPercent ||
      (totalMatches > 0
        ? Math.round((completedMatches / totalMatches) * 100)
        : 0);

    const stageProgress = `${completedMatches} of ${totalMatches} matches`;

    return {
      percentage,
      completed: completedMatches,
      total: totalMatches,
      stageProgress,
    };
  };

  const getTodoList = () => {
    if (!tournament) return [];
    return [
      {
        id: "add-players",
        title: "Add Players",
        description: "Add at least 1 player to the tournament",
        status: tournament.totalPlayers > 0 ? "complete" : "pending",
      },
      {
        id: "add-tables",
        title: "Add Tables",
        description: "Add at least 1 table to the tournament",
        status: tournament.totalTables > 0 ? "complete" : "pending",
      },
      {
        id: "start-tournament",
        title: "Start Tournament",
        description: "Seed the bracket and start the tournament",
        status: tournament.isStarted ? "complete" : "pending",
      },
    ];
  };

  const handleNavigateToViewer = () => {
    navigate(`/builder/${id}/viewer`);
    // Scroll to top when navigating
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleNavigateToSetup = () => {
    navigate(`/builder/edit/${id}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleNavigateToPlayers = () => {
    navigate(`/builder/${id}/players`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleNavigateToTables = () => {
    navigate(`/builder/${id}/tables`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleNavigateToMatches = () => {
    navigate(`/builder/${id}/matches`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleBackToBuilder = () => {
    navigate("/builder");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (loading) {
    return (
      <div className="builder-dashboard">
        <BuilderSidebar tournamentId={id} activePage="dashboard" />
        <div className="builder-dashboard__container">
          <div className="builder-dashboard__loading">
            <Spin size="large" />
            <p>Loading tournament dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!tournament) {
    return (
      <div className="builder-dashboard">
        <BuilderSidebar tournamentId={id} activePage="dashboard" />
        <div className="builder-dashboard__container">
          <div className="builder-dashboard__empty">
            <Empty description="Tournament not found" />
          </div>
        </div>
      </div>
    );
  }

  const todoList = getTodoList();
  const progress = calculateProgress();

  return (
    <div className="builder-dashboard">
      <BuilderSidebar tournamentId={id} activePage="dashboard" />

      <div className="builder-dashboard__container">
        {/* Back Button */}
        <div
          style={{ padding: "16px 24px", borderBottom: "1px solid #f0f0f0" }}
        >
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            onClick={handleBackToBuilder}
            style={{ fontSize: "14px" }}
          >
            Back to Builder
          </Button>
        </div>

        <div className="builder-dashboard__content">
          {/* Left Column - TODO List */}
          <div className="builder-dashboard__left">
            <div className="todo-list">
              <h2 className="todo-list__title">TODO LIST</h2>

              <div className="todo-list__items">
                {todoList.map((task) => (
                  <div
                    key={task.id}
                    className={`todo-item ${
                      task.status === "complete" ? "complete" : ""
                    }`}
                  >
                    <div className="todo-item__icon">
                      {task.status === "complete" ? (
                        <CheckCircleOutlined
                          style={{ color: "#10B981", fontSize: "20px" }}
                        />
                      ) : (
                        <ClockCircleOutlined
                          style={{ color: "#6B7280", fontSize: "20px" }}
                        />
                      )}
                    </div>
                    <div className="todo-item__content">
                      <div className="todo-item__header">
                        <span className="todo-item__title">{task.title}</span>
                        <span className={`todo-item__status ${task.status}`}>
                          {task.status === "complete" ? "Complete" : "Pending"}
                        </span>
                      </div>
                      <p className="todo-item__description">
                        {task.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="todo-list__actions">
                <button
                  className="btn-primary btn-setup"
                  onClick={handleNavigateToSetup}
                >
                  <span className="btn-icon">⚙️</span>
                  Tournament Setup
                </button>
                <button
                  className="btn-secondary btn-viewer"
                  onClick={handleNavigateToViewer}
                >
                  <span className="btn-icon">👁️</span>
                  Go to Viewer
                </button>
              </div>
            </div>

            {/* Venue Section */}
            {tournament.venue && (
              <div className="venue-card">
                <h3 className="venue-card__title">VENUE</h3>
                <div className="venue-card__content">
                  <div className="venue-icon">📍</div>
                  <div className="venue-info">
                    <div className="venue-name">{tournament.venue.name}</div>
                    {(tournament.venue.address || tournament.venue.city) && (
                      <div className="venue-address">
                        {tournament.venue.address}
                        {tournament.venue.address &&
                          tournament.venue.city &&
                          ", "}
                        {tournament.venue.city}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Tournament Flyer */}
            {tournament.flyerUrl && (
              <div className="flyer-card">
                <h3 className="flyer-card__title">TOURNAMENT FLYER</h3>
                <div className="flyer-card__content">
                  <img
                    src={tournament.flyerUrl}
                    alt={tournament.name}
                    className="flyer-image"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Overview */}
          <div className="builder-dashboard__right">
            <div className="overview-card">
              <h2 className="overview-card__title">OVERVIEW</h2>

              {/* Progress Bar */}
              <div className="progress-section">
                <div className="progress-header">
                  <div className="progress-text">
                    <span className="progress-percentage-large">
                      {progress.percentage}%
                    </span>
                    <span className="progress-subtitle">
                      {progress.stageInfo} - {progress.stageProgress}
                    </span>
                  </div>
                </div>
                <div className="progress-bar">
                  <div
                    className="progress-bar__fill"
                    style={{ width: `${progress.percentage}%` }}
                  />
                </div>
              </div>

              {/* Tournament Details with Scroll */}
              <div className="overview-details">
                <div className="detail-row">
                  <span className="detail-label">Name</span>
                  <span className="detail-value">
                    {tournament.name} (ID: {tournament.id})
                  </span>
                </div>

                {tournament.description && (
                  <div className="detail-row">
                    <span className="detail-label">Description</span>
                    <span className="detail-value">
                      {tournament.description}
                    </span>
                  </div>
                )}

                <div className="detail-row">
                  <span className="detail-label">Status</span>
                  <span className="detail-value">
                    {tournament.isStarted
                      ? tournament.standings?.champion
                        ? "Completed"
                        : "In Progress"
                      : "Upcoming"}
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
                        tournament.ownerId;
                      return creatorId ? (
                        <a
                          href={`https://localhost:7127/api/Post/user/${creatorId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            color: "#E5B300",
                            textDecoration: "underline",
                            cursor: "pointer",
                          }}
                        >
                          {tournament.creatorName}
                        </a>
                      ) : (
                        tournament.creatorName
                      );
                    })()}
                  </span>
                </div>

                {tournament.venue && (
                  <div className="detail-row">
                    <span className="detail-label">Venue</span>
                    <span className="detail-value venue-link">
                      {tournament.venue.name}
                    </span>
                  </div>
                )}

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
                  <span className="detail-value">
                    {tournament.totalPlayers}
                  </span>
                </div>

                <div className="detail-row">
                  <span className="detail-label">Tables</span>
                  <span className="detail-value">{tournament.totalTables}</span>
                </div>

                {tournament.winnersRaceTo && (
                  <div className="detail-row">
                    <span className="detail-label">Winners race to</span>
                    <span className="detail-value">
                      {tournament.winnersRaceTo}
                    </span>
                  </div>
                )}

                {tournament.losersRaceTo && (
                  <div className="detail-row">
                    <span className="detail-label">Losers race to</span>
                    <span className="detail-value">
                      {tournament.losersRaceTo}
                    </span>
                  </div>
                )}

                {tournament.finalsRaceTo && (
                  <div className="detail-row">
                    <span className="detail-label">Finals race to</span>
                    <span className="detail-value">
                      {tournament.finalsRaceTo}
                    </span>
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
                    {tournament.onlineRegistrationEnabled
                      ? "Enabled"
                      : "Disabled"}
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

            {/* Statistics Cards */}
            <div className="statistics-grid">
              {/* Matches Card */}
              <div className="dashboard-stat-card">
                <div className="dashboard-stat-card__header">
                  <h3 className="dashboard-stat-card__title">
                    MATCHES ({progress.total || 0})
                  </h3>
                  <button
                    className="dashboard-stat-card__link"
                    onClick={handleNavigateToMatches}
                  >
                    View All
                  </button>
                </div>
                <div className="dashboard-stat-card__content">
                  <div className="dashboard-stat-item">
                    <span className="dashboard-stat-label">Completed</span>
                    <span className="dashboard-stat-value">
                      {progress.completed || 0}
                    </span>
                  </div>
                  <div className="dashboard-stat-item">
                    <span className="dashboard-stat-label">In progress</span>
                    <span className="dashboard-stat-value">
                      {tournament.inProgressMatches || 0}
                    </span>
                  </div>
                  <div className="dashboard-stat-item">
                    <span className="dashboard-stat-label">Upcoming</span>
                    <span className="dashboard-stat-value">
                      {Math.max(
                        0,
                        (progress.total || 0) -
                          (progress.completed || 0) -
                          (tournament.inProgressMatches || 0)
                      )}
                    </span>
                  </div>
                </div>
              </div>

              {/* Players Card */}
              <div className="dashboard-stat-card">
                <div className="dashboard-stat-card__header">
                  <h3 className="dashboard-stat-card__title">
                    PLAYERS ({tournament.totalPlayers || 0})
                  </h3>
                  <button
                    className="dashboard-stat-card__link"
                    onClick={handleNavigateToPlayers}
                  >
                    View All
                  </button>
                </div>
                <div className="dashboard-stat-card__content">
                  <div className="dashboard-stat-item">
                    <span className="dashboard-stat-label">Confirmed</span>
                    <span className="dashboard-stat-value">
                      {tournament.confirmedPlayers || 0}
                    </span>
                  </div>
                  <div className="dashboard-stat-item">
                    <span className="dashboard-stat-label">Unconfirmed</span>
                    <span className="dashboard-stat-value">
                      {tournament.unconfirmedPlayers || 0}
                    </span>
                  </div>
                  <div className="dashboard-stat-item">
                    <span className="dashboard-stat-label">Waiting list</span>
                    <span className="dashboard-stat-value">
                      {tournament.waitingListPlayers || 0}
                    </span>
                  </div>
                </div>
              </div>

              {/* Tables Card */}
              <div className="dashboard-stat-card">
                <div className="dashboard-stat-card__header">
                  <h3 className="dashboard-stat-card__title">
                    TABLES ({tournament.totalTables || 0})
                  </h3>
                  <button
                    className="dashboard-stat-card__link"
                    onClick={handleNavigateToTables}
                  >
                    View All
                  </button>
                </div>
                <div className="dashboard-stat-card__content">
                  <div className="dashboard-stat-item">
                    <span className="dashboard-stat-label">In use</span>
                    <span className="dashboard-stat-value">
                      {tournament.tablesInUse || 0}
                    </span>
                  </div>
                  <div className="dashboard-stat-item">
                    <span className="dashboard-stat-label">Available</span>
                    <span className="dashboard-stat-value">
                      {Math.max(
                        0,
                        (tournament.totalTables || 0) -
                          (tournament.tablesInUse || 0)
                      )}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BuilderDashboard;
