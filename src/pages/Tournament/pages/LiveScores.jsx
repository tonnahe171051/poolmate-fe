import React, { useState, useEffect, useCallback, useRef } from "react";
import { Spin, Empty } from "antd";
import { useTournamentHub } from "../../../hooks/useTournamentHub";
import tournamentService from "../../../services/tournamentService";
import tableService from "../../../services/tableService";
import CountryFlag from "../../../components/common/CountryFlag";
import "../css/liveScores.css";

const LiveScores = ({ tournament, matchUpdateData, bracketUpdateData, disableSignalR = false }) => {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  // Debounce ref for bracket updates
  const bracketUpdateTimeoutRef = useRef(null);

  // Helper functions
  const getMatchStatusDisplay = (status) => {
    if (status === "Completed") return "finished";
    if (status === "InProgress") return "live";
    if (status === "NotStarted") return "pending";
    return "pending";
  };

  // Fetch all tables and their current matches
  const fetchTablesAndMatches = useCallback(async () => {
    if (!tournament?.id) return;

    try {
      setLoading(true);

      // Fetch all tables
      const tablesData = await tableService.getTables(tournament.id);

      // Fetch bracket to get match data
      const bracketData = await tournamentService.getBracket(tournament.id);

      // Create a map of tableId -> match data (ONLY InProgress matches)
      const tableMatchMap = {};
      if (bracketData?.stages) {
        bracketData.stages.forEach((stage) => {
          stage.brackets?.forEach((bracket) => {
            bracket.rounds?.forEach((round) => {
              round.matches?.forEach((match) => {
                // Only map InProgress matches with tableId
                if (match.tableId && match.status === "InProgress") {
                  console.log("🎯 Active match on table:", match.tableId, {
                    matchId: match.id,
                    player1: match.player1,
                    player2: match.player2,
                    scoreP1: match.scoreP1,
                    scoreP2: match.scoreP2,
                  });
                  tableMatchMap[match.tableId] = match;
                }
              });
            });
          });
        });
      }

      console.log("Active matches mapped to tables:", tableMatchMap);
      console.log("Tables data:", tablesData);
      console.log("Bracket stages:", bracketData?.stages);

      // Map all tables with their match data (if any)
      const allMatches = tablesData.map((table) => {
        const match = tableMatchMap[table.id];

        if (match) {
          // Table has an active match
          return {
            id: match.id,
            tableId: table.label || `Table ${table.id}`,
            raceTo: match.raceTo || 9,
            status: getMatchStatusDisplay(match.status),
            player1: {
              name: match.player1?.displayName || match.player1?.name || "TBD",
              country: match.player1?.country || "",
              score: match.scoreP1 ?? 0,
            },
            player2: {
              name: match.player2?.displayName || match.player2?.name || "TBD",
              country: match.player2?.country || "",
              score: match.scoreP2 ?? 0,
            },
          };
        } else {
          // Table has no match - show empty state
          return {
            id: `table-${table.id}`,
            tableId: table.label || `Table ${table.id}`,
            raceTo: 9,
            status: "pending",
            player1: {
              name: "TBD",
              country: "",
              score: null,
            },
            player2: {
              name: "TBD",
              country: "",
              score: null,
            },
          };
        }
      });

      setMatches(allMatches);
    } catch (error) {
      console.error("Error fetching tables and matches:", error);
    } finally {
      setLoading(false);
    }
  }, [tournament?.id]);

  // ✅ SignalR connection using hook (connection shared with ViewTournament parent)
  const handleMatchUpdated = useCallback(
    (matchData) => {
      console.log("[LiveScores] Match updated:", matchData);
      
      // Update local state WITHOUT refetch (keeps UI stable)
      setMatches((prevMatches) => {
        const index = prevMatches.findIndex(
          (m) => m.id === matchData.id || m.id === matchData.matchId
        );
        
        if (index !== -1) {
          // Found the match - update it
          const updated = [...prevMatches];
          const updatedMatch = { ...updated[index] };
          
          if (matchData.scoreP1 !== undefined) {
            updatedMatch.player1 = {
              ...updatedMatch.player1,
              score: matchData.scoreP1,
            };
          }
          if (matchData.scoreP2 !== undefined) {
            updatedMatch.player2 = {
              ...updatedMatch.player2,
              score: matchData.scoreP2,
            };
          }
          if (matchData.status) {
            updatedMatch.status = getMatchStatusDisplay(matchData.status);
          }
          
          updated[index] = updatedMatch;
          return updated;
        }
        
        // Match not found in current view - ignore (don't refetch)
        // User might be viewing a different set of matches
        console.log("[LiveScores] Match not in current view - ignoring");
        return prevMatches;
      });
    },
    [] // Removed fetchTablesAndMatches dependency
  );

  const handleBracketUpdated = useCallback((bracketUpdateData) => {
    console.log("[LiveScores] Bracket updated event:", bracketUpdateData);

    // ✅ Skip refetch for simple score updates (already handled by handleMatchUpdated)
    const isSimpleScoreUpdate =
      bracketUpdateData?.matchId &&
      !bracketUpdateData?.stageCompleted &&
      !bracketUpdateData?.bracketReset &&
      !bracketUpdateData?.isStructureChange &&
      !bracketUpdateData?.matchCompleted;

    if (isSimpleScoreUpdate) {
      console.log(
        "[LiveScores] ⏭ Skipping refetch - simple score update already handled"
      );
      return;
    }

    // For structural changes (match completion, stage completion, etc.), use debounced refetch
    console.log("[LiveScores] 🔄 Structural change detected, fetching tables...");

    // Debounce: If multiple updates come quickly, only process the last one
    if (bracketUpdateTimeoutRef.current) {
      clearTimeout(bracketUpdateTimeoutRef.current);
    }

    bracketUpdateTimeoutRef.current = setTimeout(() => {
      console.log("[LiveScores] Refetching tables after structural change");
      fetchTablesAndMatches();
    }, 300); // 300ms debounce
  }, [fetchTablesAndMatches]);

  const token = localStorage.getItem("token");
  useTournamentHub(tournament?.id, token, {
    autoConnect: !disableSignalR && !!tournament?.id && !!token,
    onMatchUpdated: handleMatchUpdated,
    onBracketUpdated: handleBracketUpdated,
  });

  // Connection status tracking (commented for production)
  // useEffect(() => {
  //   if (!disableSignalR) {
  //     console.log("[LiveScores] SignalR:", { isConnected });
  //   }
  // }, [isConnected, disableSignalR]);

  // ✅ Listen to parent's SignalR data when disableSignalR is true
  useEffect(() => {
    if (disableSignalR && matchUpdateData) {
      handleMatchUpdated(matchUpdateData);
    }
  }, [matchUpdateData, disableSignalR, handleMatchUpdated]);

  useEffect(() => {
    if (disableSignalR && bracketUpdateData) {
      handleBracketUpdated(bracketUpdateData);
    }
  }, [bracketUpdateData, disableSignalR, handleBracketUpdated]);

  // Initial fetch on mount
  useEffect(() => {
    fetchTablesAndMatches();

    // Cleanup: Clear any pending bracket update timeout
    return () => {
      if (bracketUpdateTimeoutRef.current) {
        clearTimeout(bracketUpdateTimeoutRef.current);
      }
    };
  }, [fetchTablesAndMatches]);

  if (loading) {
    return (
      <div
        className="live-scores-wrapper"
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "400px",
        }}
      >
        <Spin size="large" tip="Loading matches..." />
      </div>
    );
  }

  if (!matches || matches.length === 0) {
    return (
      <div
        className="live-scores-wrapper"
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "400px",
        }}
      >
        <Empty description="No active matches on tables" />
      </div>
    );
  }

  return (
    <div className="live-scores-wrapper">
      <div className="live-scores-grid">
        {matches.map((match) => (
          <div key={match.id} className="table-card-wrapper">
            <div className={`table-card status--${match.status}`}>
              {/* Table Header with Race Info */}
              <div className="table-header">
                <div className="table-name">{match.tableId}</div>
                <div className="race-info">Race to {match.raceTo}</div>
                {match.status === "live" && (
                  <div className="live-indicator">
                    <span className="live-dot"></span>
                    LIVE
                  </div>
                )}
              </div>

              {/* Players Section */}
              <div className="players-section">
                {/* Player 1 */}
                <div
                  className={`player-row ${
                    match.player1.score > match.player2.score ? "winning" : ""
                  }`}
                >
                  <div className="player-info">
                    {match.player1.country && (
                      <CountryFlag
                        countryCode={match.player1.country}
                        size="small"
                        showTooltip={false}
                      />
                    )}
                    <span className="player-name">{match.player1.name}</span>
                  </div>
                  <div className="player-score">
                    {match.player1.score !== null ? match.player1.score : "-"}
                  </div>
                </div>

                {/* VS Divider */}
                <div className="vs-divider">
                  <span>VS</span>
                </div>

                {/* Player 2 */}
                <div
                  className={`player-row ${
                    match.player2.score > match.player1.score ? "winning" : ""
                  }`}
                >
                  <div className="player-info">
                    {match.player2.country && (
                      <CountryFlag
                        countryCode={match.player2.country}
                        size="small"
                        showTooltip={false}
                      />
                    )}
                    <span className="player-name">{match.player2.name}</span>
                  </div>
                  <div className="player-score">
                    {match.player2.score !== null ? match.player2.score : "-"}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default LiveScores;
