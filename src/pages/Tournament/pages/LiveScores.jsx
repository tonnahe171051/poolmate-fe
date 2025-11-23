import React, { useState, useEffect, useCallback } from "react";
import { Spin, Empty } from "antd";
import { useAuth } from "../../../contexts/AuthContext";
import { useTournamentHub } from "../../../hooks/useTournamentHub";
import tournamentService from "../../../services/tournamentService";
import tableService from "../../../services/tableService";
import CountryFlag from "../../../components/common/CountryFlag";
import "../css/liveScores.css";

const LiveScores = ({ tournament }) => {
  const { token } = useAuth();
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  // Connect to SignalR for realtime updates
  const handleMatchUpdated = useCallback((matchData) => {
    setMatches((prevMatches) => {
      const index = prevMatches.findIndex((m) => m.id === matchData.id);
      if (index !== -1) {
        const updated = [...prevMatches];
        // Update match with new data
        const updatedMatch = { ...updated[index] };
        if (matchData.scoreP1 !== undefined) {
          updatedMatch.player1.score = matchData.scoreP1;
        }
        if (matchData.scoreP2 !== undefined) {
          updatedMatch.player2.score = matchData.scoreP2;
        }
        if (matchData.status) {
          updatedMatch.status = getMatchStatusDisplay(matchData.status);
        }
        updatedMatch.progress = calculateProgressFromScores(
          matchData.scoreP1 || 0,
          matchData.scoreP2 || 0,
          updatedMatch.raceTo
        );
        updated[index] = updatedMatch;
        return updated;
      }
      return prevMatches;
    });
  }, []);

  const { isConnected } = useTournamentHub(tournament?.id, token, {
    autoConnect: !!tournament?.id,
    onMatchUpdated: handleMatchUpdated,
  });

  // Fetch all tables and their current matches
  useEffect(() => {
    const fetchTablesAndMatches = async () => {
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
              tableId: table.label || `T${table.id}`,
              raceTo: match.raceTo || 9,
              status: getMatchStatusDisplay(match.status),
              player1: {
                name: match.player1?.name || "TBD",
                country: match.player1?.country || "",
                score: match.scoreP1,
              },
              player2: {
                name: match.player2?.name || "TBD",
                country: match.player2?.country || "",
                score: match.scoreP2,
              },
              matchNumber: match.matchNumber,
              elapsedMinutes: 0, // TODO: Calculate from match start time
              progress: calculateProgressFromScores(
                match.scoreP1 || 0,
                match.scoreP2 || 0,
                match.raceTo || 9
              ),
            };
          } else {
            // Table has no match - show empty state
            return {
              id: `table-${table.id}`,
              tableId: table.label || `T${table.id}`,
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
              matchNumber: null,
              elapsedMinutes: 0,
              progress: 0,
            };
          }
        });

        setMatches(allMatches);
      } catch (error) {
        console.error("Error fetching tables and matches:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchTablesAndMatches();
  }, [tournament?.id]);

  const getMatchStatusDisplay = (status) => {
    if (status === "Completed") return "finished";
    if (status === "InProgress") return "live";
    if (status === "NotStarted") return "pending";
    return "pending";
  };

  const calculateProgressFromScores = (scoreP1, scoreP2, raceTo) => {
    const totalRacks = scoreP1 + scoreP2;
    return Math.min(100, Math.round((totalRacks / raceTo) * 100));
  };

  // Format time display
  const formatElapsedTime = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours} hrs ${mins} min`;
  };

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
          <section key={match.id}>
            <p className="race-label">Race to {match.raceTo}</p>
            <article
              className={`score-card status--${match.status}`}
              aria-label={`${match.player1.name} vs ${match.player2.name}`}
            >
              {/* Table ID Pill */}
              <div className="table-pill">
                <div className="pill-content">{match.tableId}</div>
              </div>

              {/* Players */}
              <div className="card-body">
                {/* Player 1 */}
                <div className="player-row">
                  <CountryFlag
                    countryCode={match.player1.country}
                    size="small"
                    showTooltip={false}
                    style={{
                      width: "20px",
                      height: "20px",
                      borderRadius: "50%",
                    }}
                  />
                  <span
                    className={`player-name ${
                      match.player1.score !== null &&
                      match.player1.score < match.player2.score
                        ? "player-name--muted"
                        : ""
                    }`}
                  >
                    {match.player1.name}
                  </span>
                </div>

                {/* Player 2 */}
                <div className="player-row">
                  <CountryFlag
                    countryCode={match.player2.country}
                    size="small"
                    showTooltip={false}
                    style={{
                      width: "20px",
                      height: "20px",
                      borderRadius: "50%",
                    }}
                  />
                  <span
                    className={`player-name ${
                      match.player2.score !== null &&
                      match.player2.score < match.player1.score
                        ? "player-name--muted"
                        : ""
                    }`}
                  >
                    {match.player2.name}
                  </span>
                </div>
              </div>

              {/* Scores */}
              <div className="score-column">
                <div
                  className={`score-num ${
                    match.player1.score !== null &&
                    match.player1.score > match.player2.score
                      ? "win"
                      : ""
                  }`}
                >
                  {match.player1.score !== null ? match.player1.score : " "}
                </div>
                <div
                  className={`score-num ${
                    match.player2.score !== null &&
                    match.player2.score > match.player1.score
                      ? "win"
                      : ""
                  }`}
                >
                  {match.player2.score !== null ? match.player2.score : " "}
                </div>
              </div>
            </article>

            {/* Progress Bar Section */}
            <div className="match-progress">
              <div className="progress-bar-container">
                <div
                  className="progress-bar-fill"
                  style={{ width: `${match.progress}%` }}
                ></div>
                <span className="progress-percentage">{match.progress}%</span>
              </div>
              <div className="match-info">
                <span className="match-label">Match {match.matchNumber}</span>
                <span className="match-time">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    style={{ marginRight: "4px", verticalAlign: "middle" }}
                  >
                    <circle cx="12" cy="12" r="10"></circle>
                    <polyline points="12 6 12 12 16 14"></polyline>
                  </svg>
                  {formatElapsedTime(match.elapsedMinutes)}
                </span>
              </div>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
};

export default LiveScores;
