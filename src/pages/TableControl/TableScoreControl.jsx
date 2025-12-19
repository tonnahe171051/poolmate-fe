import React, { useState, useEffect, useCallback } from "react";
import { useParams } from "react-router-dom";
import { Spin, message } from "antd";
import {
  PlusOutlined,
  MinusOutlined,
  TrophyOutlined,
  PlayCircleOutlined,
  ClockCircleOutlined,
} from "@ant-design/icons";
import { useTournamentHub } from "../../hooks/useTournamentHub";
import liveScoreService from "../../services/liveScoreService";
import tableService from "../../services/tableService";
import CountryFlag from "../../components/common/CountryFlag";
import "./tableScoreControl.css";

const TableScoreControl = ({
  tableId: propTableId,
  tournamentId: propTournamentId,
  compact = false,
  embedded = false,
  onMatchUpdate,
}) => {
  const { tableId: urlTableId } = useParams();
  const tableId = propTableId || urlTableId;

  // Token-based access control
  const [tableToken, setTableToken] = useState(null);
  const [tokenError, setTokenError] = useState(null);
  const [generatingToken, setGeneratingToken] = useState(false);

  const [loading, setLoading] = useState(true);
  const [match, setMatch] = useState(null);
  const [tableLabel, setTableLabel] = useState(null);
  const [tournamentId, setTournamentId] = useState(propTournamentId);
  const [currentRack, setCurrentRack] = useState(1);
  const [elapsedTime, setElapsedTime] = useState({ hours: 0, minutes: 0 });
  const [updating, setUpdating] = useState(false);

  // Handle match updates from SignalR
  const handleMatchUpdated = useCallback(
    (matchData) => {
      if (match && matchData.id === match.id) {
        // Check for status changes
        const statusChanged =
          matchData.status && matchData.status !== match.status;

        setMatch((prevMatch) => ({
          ...prevMatch,
          player1: {
            ...prevMatch.player1,
            score:
              matchData.scoreP1 !== undefined
                ? matchData.scoreP1
                : prevMatch.player1.score,
          },
          player2: {
            ...prevMatch.player2,
            score:
              matchData.scoreP2 !== undefined
                ? matchData.scoreP2
                : prevMatch.player2.score,
          },
          status: matchData.status || prevMatch.status,
          winner: matchData.winner || prevMatch.winner,
          rowVersion: matchData.rowVersion || prevMatch.rowVersion,
        }));

        // Show notifications for status changes
        if (statusChanged) {
          if (matchData.status === "Completed") {
            const winner = matchData.winner?.name || "Unknown";
            message.success({
              content: `🏆 Match completed! Winner: ${winner}`,
              duration: 5,
            });
          } else if (matchData.status === "NotStarted") {
            message.info("Match has been reset");
          }
        }

        // Update current rack
        const totalRacks = (matchData.scoreP1 || 0) + (matchData.scoreP2 || 0);
        setCurrentRack(totalRacks + 1);

        // Notify parent if callback provided
        if (onMatchUpdate) {
          onMatchUpdate(matchData);
        }
      }
    },
    [match, onMatchUpdate]
  );

  // Handle table updates from SignalR (table reassignment detection)
  const handleTableUpdated = useCallback(
    async (tableData) => {
      console.log("[TableScoreControl] Table updated:", tableData);

      // Check if this is our table
      const parts = tableId.toString().split("-");
      if (parts.length === 2) {
        const tid = parseInt(parts[0]);
        const tid2 = parseInt(parts[1]);

        if (tableData.tableId === tid2 && tableData.tournamentId === tid) {
          // Check if match changed
          if (
            tableData.currentMatchId &&
            tableData.currentMatchId !== match?.id
          ) {
            message.warning(
              "This table has been assigned to a different match. Reloading..."
            );

            // Reload match data
            try {
              const freshMatch = await liveScoreService.getActiveMatchForTable(
                tid,
                tid2,
                tableToken
              );

              if (freshMatch && freshMatch.id !== match?.id) {
                // Different match - reload entire component
                window.location.reload();
              } else if (!freshMatch) {
                // No match on this table anymore
                message.info("No active match on this table");
                setMatch(null);
              }
            } catch (error) {
              console.error("Error reloading match:", error);
              message.error("Failed to reload match data");
            }
          } else if (!tableData.currentMatchId && match) {
            // Table freed - no match assigned
            message.info("Match has been removed from this table");
            setMatch(null);
          }
        }
      }
    },
    [tableId, match, tableToken]
  );

  // Connect to SignalR for realtime updates (no token)
  const { isConnected } = useTournamentHub(tournamentId, null, {
    autoConnect: !!tournamentId,
    onMatchUpdated: handleMatchUpdated,
    onTableUpdated: handleTableUpdated,
  });

  // Fetch active match for this table
  useEffect(() => {
    const fetchMatch = async () => {
      if (!tableId) return;

      try {
        setLoading(true);
        setTokenError(null);

        // Extract tournamentId and tableId from URL if needed
        // Assuming tableId format: "tournamentId-tableId" or just "tableId"
        const parts = tableId.toString().split("-");
        let tid, tid2;

        if (parts.length === 2) {
          tid = parseInt(parts[0]);
          tid2 = parseInt(parts[1]);
        } else {
          // If only tableId, we need to get it from somewhere
          // For now, try to fetch with just tableId
          tid2 = parseInt(tableId);
        }

        // Set tournamentId for SignalR
        if (tid) {
          setTournamentId(tid);
        }

        let matchData = null;

        // Generate table token for access control (60 minutes lifetime)
        if (!tableToken && tid && tid2) {
          try {
            setGeneratingToken(true);
            const tokenData = await liveScoreService.generateTableToken(
              tid,
              tid2,
              60
            );
            if (tokenData && tokenData.token) {
              setTableToken(tokenData.token);
              console.log("✅ Table token generated successfully");

              // Fetch match data with the newly generated token
              matchData = await liveScoreService.getActiveMatchForTable(
                tid,
                tid2,
                tokenData.token
              );
            }
          } catch (tokenError) {
            console.error("❌ Failed to generate table token:", tokenError);
            if (tokenError.response?.status === 409) {
              setTokenError(
                "This table is already being controlled by another device. Only one device can control a table at a time."
              );
            } else if (tokenError.response?.status === 404) {
              setTokenError("Table not found or tournament not started.");
            } else {
              setTokenError(
                "Failed to get access to this table. Please try again."
              );
            }
            setLoading(false);
            setGeneratingToken(false);
            return;
          } finally {
            setGeneratingToken(false);
          }
        } else if (tableToken && tid && tid2) {
          // Token already exists, just fetch match data
          matchData = await liveScoreService.getActiveMatchForTable(
            tid,
            tid2,
            tableToken
          );
        }

        if (matchData) {
          setMatch({
            id: matchData.id,
            matchNumber: matchData.matchNumber,
            raceTo: matchData.raceTo || 9,
            player1: {
              name: matchData.player1?.name || "TBD",
              country: matchData.player1?.country || "",
              score: matchData.scoreP1 || 0,
              fargoRating: matchData.player1?.fargoRating,
            },
            player2: {
              name: matchData.player2?.name || "TBD",
              country: matchData.player2?.country || "",
              score: matchData.scoreP2 || 0,
              fargoRating: matchData.player2?.fargoRating,
            },
            status: matchData.status || "InProgress",
            tableId: tid2,
            rowVersion: matchData.rowVersion,
          });

          // Fetch table label from all tables
          if (tid && tid2) {
            try {
              const allTables = await tableService.getTables(tid);
              const currentTable = allTables.find((t) => t.id === tid2);
              if (currentTable && currentTable.label) {
                setTableLabel(currentTable.label);
              } else {
                setTableLabel(`Table ${tid2}`);
              }
            } catch (error) {
              console.warn("Failed to fetch table list:", error);
              setTableLabel(`Table ${tid2}`);
            }
          }

          const totalRacks =
            (matchData.scoreP1 || 0) + (matchData.scoreP2 || 0);
          setCurrentRack(totalRacks + 1);
        }
      } catch (error) {
        console.error("Error fetching match:", error);
        message.error("Failed to load match data");
      } finally {
        setLoading(false);
      }
    };

    fetchMatch();
  }, [tableId, tableToken]);

  // Timer effect
  useEffect(() => {
    if (match?.status === "InProgress") {
      const interval = setInterval(() => {
        setElapsedTime((prev) => {
          let newMinutes = prev.minutes + 1;
          let newHours = prev.hours;

          if (newMinutes >= 60) {
            newMinutes = 0;
            newHours += 1;
          }

          return { hours: newHours, minutes: newMinutes };
        });
      }, 60000); // Update every minute

      return () => clearInterval(interval);
    }
  }, [match?.status]);

  const handleScoreChange = async (player, delta) => {
    if (!match || updating) return;

    const newScore =
      player === 1
        ? Math.max(0, match.player1.score + delta)
        : Math.max(0, match.player2.score + delta);

    // Prevent decrementing below 0
    if (newScore < 0) return;

    // Prevent score from exceeding raceTo
    if (newScore > match.raceTo) return;

    // Update local state optimistically
    const updatedMatch = {
      ...match,
      [player === 1 ? "player1" : "player2"]: {
        ...match[player === 1 ? "player1" : "player2"],
        score: newScore,
      },
    };

    setMatch(updatedMatch);

    // Update current rack
    const totalRacks = updatedMatch.player1.score + updatedMatch.player2.score;
    setCurrentRack(totalRacks + 1);

    // Check if either player reached raceTo (winning condition)
    const isWinningScore =
      updatedMatch.player1.score === match.raceTo ||
      updatedMatch.player2.score === match.raceTo;

    // Call API to update match score with rowVersion
    try {
      setUpdating(true);

      // Check if token exists
      if (!tableToken) {
        throw new Error("No table access token available");
      }

      let response;

      // If winning score, call complete match API
      if (isWinningScore) {
        response = await liveScoreService.completeMatch(
          match.id,
          {
            scoreP1: updatedMatch.player1.score,
            scoreP2: updatedMatch.player2.score,
            raceTo: match.raceTo,
            rowVersion: match.rowVersion,
          },
          tableToken
        );

        // Show winner celebration
        const winner = response.match.winner?.name || "Unknown";
        message.success({
          content: `🏆 ${winner} wins!`,
          duration: 5,
        });

        // Update match status
        setMatch((prev) => ({
          ...prev,
          status: "Completed",
          winner: response.match.winner,
          rowVersion: response.match.rowVersion,
          player1: { ...prev.player1, score: response.match.scoreP1 || 0 },
          player2: { ...prev.player2, score: response.match.scoreP2 || 0 },
        }));
      } else {
        // Normal score update
        response = await liveScoreService.updateLiveScore(
          match.id,
          {
            scoreP1: updatedMatch.player1.score,
            scoreP2: updatedMatch.player2.score,
            rowVersion: match.rowVersion,
          },
          tableToken
        );

        // Check if match completed (backend might auto-complete in some cases)
        if (response.isCompleted) {
          // Show winner celebration
          const winner = response.match.winner?.name || "Unknown";
          message.success({
            content: `🏆 ${winner} wins!`,
            duration: 5,
          });

          // Update match status
          setMatch((prev) => ({
            ...prev,
            status: "Completed",
            winner: response.match.winner,
            rowVersion: response.match.rowVersion,
          }));
        } else {
          // Update with response data including new rowVersion
          if (response.match) {
            setMatch({
              ...updatedMatch,
              rowVersion: response.match.rowVersion,
              status: response.match.status,
              winner: response.match.winner,
            });
          }

          if (!compact) {
            message.success("Score updated");
          }
        }
      }
    } catch (error) {
      console.error("Error updating score:", error);

      // Handle unauthorized/forbidden (401/403) - token invalid or expired
      if (error.response?.status === 401 || error.response?.status === 403) {
        message.error("Access denied. Another device may have taken control.");
        setTokenError(
          "Access token expired or invalid. Please refresh the page."
        );
        return;
      }

      // Handle conflict (409)
      if (error.response?.status === 409) {
        message.error("Match data has changed. Refreshing...");
        // Reload match data
        const parts = tableId.toString().split("-");
        if (parts.length === 2) {
          const tid = parseInt(parts[0]);
          const tid2 = parseInt(parts[1]);
          const freshMatch = await liveScoreService.getActiveMatchForTable(
            tid,
            tid2,
            tableToken
          );
          if (freshMatch) {
            setMatch({
              ...match,
              player1: { ...match.player1, score: freshMatch.scoreP1 || 0 },
              player2: { ...match.player2, score: freshMatch.scoreP2 || 0 },
              rowVersion: freshMatch.rowVersion,
            });
            const totalRacks =
              (freshMatch.scoreP1 || 0) + (freshMatch.scoreP2 || 0);
            setCurrentRack(totalRacks + 1);
          }
        }
      } else {
        message.error("Failed to update score");

        // Revert on error
        setMatch(match);
        const prevTotalRacks = match.player1.score + match.player2.score;
        setCurrentRack(prevTotalRacks + 1);
      }
    } finally {
      setUpdating(false);
    }
  };
  const handleRefCall = () => {
    message.info("Referee called!");
    // TODO: Implement referee notification system
  };

  if (tokenError) {
    return (
      <div className="table-control-locked">
        <h2>Unable to Access Table Control</h2>
        <p>{tokenError}</p>
        <button
          onClick={() => window.location.reload()}
          style={{
            marginTop: "20px",
            padding: "10px 20px",
            fontSize: "16px",
            cursor: "pointer",
          }}
        >
          Retry
        </button>
      </div>
    );
  }

  if (generatingToken) {
    return (
      <div className="table-control-loading">
        <Spin size="large" tip="Requesting table access..." />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="table-control-loading">
        <Spin size="large" tip="Loading table..." />
      </div>
    );
  }

  if (!match) {
    return (
      <div className="table-control-empty">
        <p>No active match on this table</p>
      </div>
    );
  }

  const formatTime = (hours, minutes) => {
    const sign = hours < 0 || minutes < 0 ? "-" : "";
    const absHours = Math.abs(hours);
    const absMinutes = Math.abs(minutes);
    return `${sign}${absHours} hrs ${absMinutes} mins`;
  };

  // Get match status badge component
  const getMatchStatusBadge = () => {
    if (!match) return null;

    switch (match.status) {
      case "Completed":
        return (
          <div className="match-status-badge completed">
            <TrophyOutlined /> Completed - Winner: {match.winner?.name || "TBD"}
          </div>
        );
      case "InProgress":
        return (
          <div className="match-status-badge in-progress">
            <PlayCircleOutlined /> In Progress
          </div>
        );
      case "NotStarted":
        return (
          <div className="match-status-badge not-started">
            <ClockCircleOutlined /> Not Started
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div
      className={`table-control ${compact ? "table-control--compact" : ""} ${
        embedded ? "table-control--embedded" : ""
      }`}
    >
      {!compact && (
        <div className="table-control__header">
          <div className="table-control__title-section">
            <h1 className="table-control__title">
              {tableLabel || `Table ${match.tableId}`} - Match{" "}
              {match.matchNumber}
            </h1>
            {getMatchStatusBadge()}
          </div>
          <div className="table-control__race">
            <span>
              Race to {match.raceTo}/{match.raceTo}
            </span>
            {isConnected && (
              <span
                className="connection-status connected"
                title="Live updates active"
              >
                ●
              </span>
            )}
          </div>
        </div>
      )}

      {/* Completed Match Banner */}
      {match.status === "Completed" && (
        <div className="match-completed-banner">
          <TrophyOutlined style={{ fontSize: 24, color: "#faad14" }} />
          <span>Match Completed - Winner: {match.winner?.name || "TBD"}</span>
        </div>
      )}

      <div className="table-control__content">
        {/* Player 1 Card */}
        <div className="player-card player-card--left">
          <div className="player-card__header">
            <CountryFlag
              countryCode={match.player1.country}
              size="large"
              showTooltip={false}
              style={{
                width: "60px",
                height: "60px",
                borderRadius: "50%",
              }}
            />
            <div className="player-card__info">
              <h2 className="player-card__name">{match.player1.name}</h2>
            </div>
          </div>
          <div className="player-card__score">{match.player1.score}</div>
          <div className="player-card__controls">
            <button
              className="score-btn score-btn--add"
              onClick={() => handleScoreChange(1, 1)}
              disabled={updating || match.status === "Completed"}
            >
              <PlusOutlined />
            </button>
            <button
              className="score-btn score-btn--subtract"
              onClick={() => handleScoreChange(1, -1)}
              disabled={
                updating ||
                match.status === "Completed" ||
                match.player1.score <= 0
              }
            >
              <MinusOutlined />
            </button>
          </div>
        </div>

        {/* Center Info */}
        <div className="table-control__center">
          <div className="rack-display">
            <span className="rack-label">Rack {currentRack}</span>
          </div>
        </div>

        {/* Player 2 Card */}
        <div className="player-card player-card--right player-card--winner">
          <div className="player-card__header">
            <CountryFlag
              countryCode={match.player2.country}
              size="large"
              showTooltip={false}
              style={{
                width: "60px",
                height: "60px",
                borderRadius: "50%",
              }}
            />
            <div className="player-card__info">
              <h2 className="player-card__name">{match.player2.name}</h2>
            </div>
          </div>
          <div className="player-card__score">{match.player2.score}</div>
          <div className="player-card__controls">
            <button
              className="score-btn score-btn--add"
              onClick={() => handleScoreChange(2, 1)}
              disabled={updating || match.status === "Completed"}
            >
              <PlusOutlined />
            </button>
            <button
              className="score-btn score-btn--subtract"
              onClick={() => handleScoreChange(2, -1)}
              disabled={
                updating ||
                match.status === "Completed" ||
                match.player2.score <= 0
              }
            >
              <MinusOutlined />
            </button>
          </div>
        </div>
      </div>

      {/* Footer */}
      {!compact && (
        <div className="table-control__footer">
          <button className="ref-button" onClick={handleRefCall}>
            REF
          </button>
          <div className="match-time">
            Match Time : {formatTime(elapsedTime.hours, elapsedTime.minutes)}
          </div>
        </div>
      )}
    </div>
  );
};

TableScoreControl.defaultProps = {
  compact: false,
  embedded: false,
};

export default TableScoreControl;
