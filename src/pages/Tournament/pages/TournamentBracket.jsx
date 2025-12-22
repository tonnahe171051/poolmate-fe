import React, { useState, useMemo, useCallback, useEffect, useRef } from "react";
import ReactCountryFlag from "react-country-flag";
import {
  LeftOutlined,
  TrophyOutlined,
  FilterOutlined,
  EyeOutlined,
} from "@ant-design/icons";
import { Spin, Select, Radio, Space, Alert, Empty } from "antd";
import ViewBracket from "../../../components/Bracket/ViewBracket";
import tournamentService from "../../../services/tournamentService";
import { useTournamentHub } from "../../../hooks/useTournamentHub";
import { useAuth } from "../../../contexts/AuthContext";
import "../css/tournamentBracket.css";

const { Option } = Select;

const TournamentBracket = ({
  tournamentData,
  tournamentId: propTournamentId,
  matchUpdateData,
  bracketUpdateData,
  disableSignalR = false,
}) => {
  const { token } = useAuth();
  const [showBracket, setShowBracket] = useState(false);
  const [bracketData, setBracketData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedStage, setSelectedStage] = useState(0);
  const [filterMode, setFilterMode] = useState("all");

  // Debounce ref for bracket updates
  const bracketUpdateTimeoutRef = useRef(null);

  // Get tournamentId from props (passed from ViewTournament)
  const tournamentId = propTournamentId || tournamentData?.id;

  // Helper to clean and validate bracket data
  const cleanBrackets = useCallback((brackets) => {
    if (!brackets || !Array.isArray(brackets)) return [];

    return brackets
      .filter((bracket) => bracket && bracket.rounds)
      .map((bracket) => ({
        ...bracket,
        rounds: bracket.rounds
          .filter((round) => round && round.matches)
          .map((round) => ({
            ...round,
            matches: round.matches.filter((match) => match && match.id),
          }))
          .filter((round) => round.matches.length > 0),
      }))
      .filter((bracket) => bracket.rounds.length > 0);
  }, []);

  // Fetch bracket data
  const fetchBracket = useCallback(async () => {
    if (!tournamentId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const data = await tournamentService.getBracket(tournamentId);
      
      // Clean and validate bracket data
      const cleanedData = {
        ...data,
        stages:
          data.stages?.map((stage) => ({
            ...stage,
            brackets: cleanBrackets(stage.brackets || []),
          })) || [],
      };
      
      setBracketData(cleanedData);
    } catch (err) {
      console.error("Error loading bracket:", err);
      setError(err.response?.data?.message || "Failed to load bracket");
    } finally {
      setLoading(false);
    }
  }, [tournamentId, cleanBrackets]);

  // ✅ SignalR connection using hook - SMART UPDATE like ViewerBracket
  const handleMatchUpdated = useCallback(async (matchData) => {
    console.log("[TournamentBracket] Match updated:", matchData.id);

    // ✅ CRITICAL: Detect match completion (score reached raceTo)
    // When a match completes, players are assigned to next matches
    // We need to refetch the full bracket to see these assignments
    const isMatchCompleted =
      matchData.scoreP1 === matchData.raceTo ||
      matchData.scoreP2 === matchData.raceTo ||
      matchData.status === "Completed";

    if (isMatchCompleted) {
      console.log(
        "🏆 Match completed! Refetching bracket to update player assignments..."
      );

      // Trigger full bracket refetch to get winner/loser assignments
      if (tournamentId) {
        try {
          const data = await tournamentService.getBracket(tournamentId);

          const cleanedData = {
            ...data,
            stages:
              data.stages?.map((stage) => ({
                ...stage,
                brackets: cleanBrackets(stage.brackets || []),
              })) || [],
          };

          setBracketData(cleanedData);
          console.log(
            "✅ Bracket refetched - winner/loser assignments updated"
          );
          return; // Don't do partial update, use full refetched data
        } catch (err) {
          console.error(
            "Failed to refetch bracket after match completion:",
            err
          );
          // Fall through to partial update as fallback
        }
      }
    }

    // For incomplete matches, do optimistic partial update
    setBracketData((prev) => {
      if (!prev) return prev;

      // Deep clone to avoid mutation
      const updated = JSON.parse(JSON.stringify(prev));

      // Find and update the match in stages
      updated.stages?.forEach((stage) => {
        stage.brackets?.forEach((bracket) => {
          bracket.rounds?.forEach((round) => {
            const matchIndex = round.matches?.findIndex(
              (m) => m.id === matchData.id
            );
            if (matchIndex !== -1) {
              round.matches[matchIndex] = {
                ...round.matches[matchIndex],
                ...matchData,
              };
            }
          });
        });
      });

      return updated;
    });
  }, [tournamentId, cleanBrackets]);

  const handleBracketUpdated = useCallback(async (bracketUpdateData) => {
    console.log("[TournamentBracket] Bracket updated event:", bracketUpdateData);

    // ✅ Skip refetch for simple score updates (already handled by handleMatchUpdated)
    const isSimpleScoreUpdate =
      bracketUpdateData?.matchId &&
      !bracketUpdateData?.stageCompleted &&
      !bracketUpdateData?.bracketReset &&
      !bracketUpdateData?.isStructureChange &&
      !bracketUpdateData?.matchCompleted;

    if (isSimpleScoreUpdate) {
      console.log(
        "⏭ Skipping bracket fetch - simple score update already handled"
      );
      return;
    }

    // For structural changes, use debounced refetch
    console.log("🔄 Structural change detected, fetching bracket...");

    // Debounce: If multiple updates come quickly, only process the last one
    if (bracketUpdateTimeoutRef.current) {
      clearTimeout(bracketUpdateTimeoutRef.current);
    }

    bracketUpdateTimeoutRef.current = setTimeout(async () => {
      if (!tournamentId) return;

      try {
        // Fetch latest bracket data
        const data = await tournamentService.getBracket(tournamentId);

        const cleanedData = {
          ...data,
          stages:
            data.stages?.map((stage) => ({
              ...stage,
              brackets: cleanBrackets(stage.brackets || []),
            })) || [],
        };

        // ✅ CRITICAL: Smart update to preserve selectedStage
        setBracketData((prev) => {
          if (!prev) return cleanedData;

          // If stage count changed, it's a major update
          if (prev.stages?.length !== cleanedData.stages?.length) {
            console.log("🔄 Major bracket change: stage count changed");
            return cleanedData;
          }

          // Check if selected stage's match count changed
          const prevMatchCount = prev.stages?.[selectedStage]?.brackets?.reduce(
            (count, bracket) =>
              count +
                (bracket.rounds?.reduce(
                  (rCount, round) => rCount + (round.matches?.length || 0),
                  0
                ) || 0),
            0
          );
          const newMatchCount = cleanedData.stages?.[selectedStage]?.brackets?.reduce(
            (count, bracket) =>
              count +
                (bracket.rounds?.reduce(
                  (rCount, round) => rCount + (round.matches?.length || 0),
                  0
                ) || 0),
            0
          );

          if (prevMatchCount !== newMatchCount) {
            console.log("✨ Bracket structure changed: updating");
            return cleanedData;
          }

          // No significant changes, keep current state to preserve UI
          console.log(
            "⏭️ No significant bracket changes, keeping current state"
          );
          return prev;
        });
      } catch (err) {
        console.error("Failed to reload bracket:", err);
      }
    }, 300); // 300ms debounce
  }, [tournamentId, cleanBrackets, selectedStage]);

  useTournamentHub(tournamentId, token, {
    autoConnect: !disableSignalR && !!tournamentId && !!token,
    onMatchUpdated: handleMatchUpdated,
    onTableUpdated: handleMatchUpdated, // Table updates also affect bracket
    onBracketUpdated: handleBracketUpdated,
  });

  // Connection status tracking (commented for production)
  // useEffect(() => {
  //   if (!disableSignalR) {
  //     console.log("[TournamentBracket] SignalR:", { isConnected, tournamentId });
  //   }
  // }, [isConnected, tournamentId, disableSignalR]);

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

  // Initial fetch
  useEffect(() => {
    fetchBracket();

    // Cleanup: Clear any pending bracket update timeout
    return () => {
      if (bracketUpdateTimeoutRef.current) {
        clearTimeout(bracketUpdateTimeoutRef.current);
      }
    };
  }, [tournamentId, fetchBracket]);

  // Get current stage
  const currentStage = useMemo(() => {
    return bracketData?.stages?.[selectedStage];
  }, [bracketData, selectedStage]);

  // Map DB match ids to sequential display numbers for the current stage
  // e.g., matches with ids [1650,1651,1652] => display numbers {1650:1,1651:2,1652:3}
  const matchDisplayNumbers = useMemo(() => {
    if (!currentStage) return {};
    const matches = [];
    currentStage.brackets?.forEach((b) =>
      b.rounds?.forEach((r) => r.matches?.forEach((m) => matches.push(m)))
    );

    // Only include non-bye matches
    const filtered = matches.filter((m) => m && !m.isBye);
    // Sort by DB id ascending for stable ordering
    filtered.sort((a, b) => (a.id || 0) - (b.id || 0));

    const map = {};
    filtered.forEach((m, idx) => {
      if (m && m.id != null) map[m.id] = idx + 1;
    });
    return map;
  }, [currentStage]);

  // Bracket mode (single/double)
  const bracketMode = useMemo(() => {
    if (!currentStage) return "single";
    return currentStage.type?.toLowerCase().includes("double")
      ? "double"
      : "single";
  }, [currentStage]);

  // Helper to produce a display-friendly player object (re-usable)
  const resolveDisplayPlayer = useCallback((match, side) => {
    const p = side === 1 ? match.player1 : match.player2;
    const projected = side === 1 ? match.projectedPlayer1 : match.projectedPlayer2;
    const sourceType = side === 1 ? match.player1SourceType : match.player2SourceType;
    const sourceMatchId = side === 1 ? match.player1SourceMatchId : match.player2SourceMatchId;

    // 1) If backend provided actual player -> show name (and seed if present)
    if (p && p.name && p.name !== "TBD") {
      return { ...p };
    }

    // 2) If source type is explicit Seed -> show Seed placeholder
    if (sourceType && sourceType.toLowerCase() === "seed") {
      // If seed number known via projected or p.seed, include it; otherwise show generic
      const seedNum = p?.seed || null;
      return { name: seedNum ? `Seed #${seedNum}` : "Seed TBD", tpId: null, country: null, isProjected: true };
    }

    // 3) WinnerOf / LoserOf
    if (sourceType && sourceType.toLowerCase().includes("winner")) {
      const idText = sourceMatchId != null ? sourceMatchId : "TBD";
      return { name: `Winner of match ${idText}`, tpId: null, country: null, isProjected: true };
    }
    if (sourceType && sourceType.toLowerCase().includes("loser")) {
      const idText = sourceMatchId != null ? sourceMatchId : "TBD";
      return { name: `Loser of match ${idText}`, tpId: null, country: null, isProjected: true };
    }

    // 4) Fallback to projected string if provided (short label)
    if (projected) return { name: projected, tpId: null, country: null, isProjected: true };

    // 5) Default
    return { name: "TBD", tpId: null, country: null };
  }, []);

  // Filter brackets based on filter mode
  const filteredBrackets = useMemo(() => {
    if (!currentStage?.brackets) return null;

    switch (filterMode) {
      case "winners":
        return currentStage.brackets.filter((b) => b.bracketSide === "Winners");
      case "losers":
        return currentStage.brackets.filter((b) => b.bracketSide === "Losers");
      case "all":
      default:
        return currentStage.brackets;
    }
  }, [currentStage, filterMode]);

  // Adjust brackets for display in fullscreen bracket view so matches
  // include projected/winner/loser placeholder names
  const adjustedBrackets = useMemo(() => {
    if (!filteredBrackets) return [];

    return filteredBrackets.map((b) => ({
      ...b,
      rounds: b.rounds?.map((r) => ({
        ...r,
        matches: r.matches?.map((m) => ({
          ...m,
          player1: { ...(m.player1 || {}), ...resolveDisplayPlayer(m, 1) },
          player2: { ...(m.player2 || {}), ...resolveDisplayPlayer(m, 2) },
          displayMatchNumber: matchDisplayNumbers[m.id] || null,
        })),
      })),
    }));
  }, [filteredBrackets, resolveDisplayPlayer, matchDisplayNumbers]);

  // Transform players for ViewBracket
  const transformedPlayers = useMemo(() => {
    if (!currentStage) return [];

    const players = new Map();
    currentStage.brackets?.forEach((bracket) => {
      bracket.rounds?.forEach((round) => {
        round.matches?.forEach((match) => {
          if (match.player1 && match.player1.name !== "TBD") {
            players.set(match.player1.tpId, {
              id: match.player1.tpId,
              name: match.player1.name,
              seed: match.player1.seed,
              fargoRating: match.player1.fargoRating,
            });
          }
          if (match.player2 && match.player2.name !== "TBD") {
            players.set(match.player2.tpId, {
              id: match.player2.tpId,
              name: match.player2.name,
              seed: match.player2.seed,
              fargoRating: match.player2.fargoRating,
            });
          }
        });
      });
    });

    return Array.from(players.values());
  }, [currentStage]);

  // Get all matches grouped by round
  const matchesByRound = useMemo(() => {
    if (!currentStage?.brackets) return [];



    const roundsMap = new Map();
    let tableSequence = 1;

    currentStage.brackets.forEach((bracket) => {
      bracket.rounds?.forEach((round) => {
        const key = `${bracket.bracketSide}-R${round.roundNo}`;
        const raceTo =
          round.matches?.[0]?.raceTo || tournamentData?.winnersRaceTo || 7;

        if (!roundsMap.has(key)) {
          roundsMap.set(key, {
            roundNo: round.roundNo,
            bracketSide: bracket.bracketSide,
            raceTo: raceTo,
            label: `${bracket.bracketSide} Round ${round.roundNo}`,
            matches: [],
          });
        }

        round.matches?.forEach((match) => {
          // Build display-friendly player objects according to spec
          const dispP1 = resolveDisplayPlayer(match, 1);
          const dispP2 = resolveDisplayPlayer(match, 2);

          // Include all non-bye matches so list view matches fullscreen bracket
          if (!match.isBye) {
            roundsMap.get(key).matches.push({
              ...match,
              bracketSide: bracket.bracketSide,
              raceTo: match.raceTo || raceTo,
              tableSequence: tableSequence++,
              // override player objects for UI display only
              player1: { ...match.player1, ...dispP1 },
              player2: { ...match.player2, ...dispP2 },
              // mapped sequential display number for easier UX
              displayMatchNumber: matchDisplayNumbers[match.id] || null,
            });
          }
        });
      });
    });

    return Array.from(roundsMap.values()).filter((r) => r.matches.length > 0);
  }, [currentStage, tournamentData, resolveDisplayPlayer, matchDisplayNumbers]);

  // Filter matches by filter mode
  const filteredRounds = useMemo(() => {
    if (filterMode === "all") return matchesByRound;
    if (filterMode === "winners")
      return matchesByRound.filter((r) => r.bracketSide === "Winners");
    if (filterMode === "losers")
      return matchesByRound.filter((r) => r.bracketSide === "Losers");
    return matchesByRound;
  }, [matchesByRound, filterMode]);

  // Get status color
  const getStatusClass = (status) => {
    switch (status) {
      case "Completed":
        return "status-completed";
      case "InProgress":
        return "status-inprogress";
      default:
        return "status-notstarted";
    }
  };

  // Format scheduled time
  const formatTime = (match) => {
    if (match.scheduledDisplay) return match.scheduledDisplay;
    if (match.scheduledUtc) {
      return new Date(match.scheduledUtc).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      });
    }
    return "TBD";
  };

  // Handle match click (view-only, no editing)
  const handleMatchClick = useCallback((match) => {
    console.log("Match clicked (view-only):", match);
  }, []);

  // Loading state
  if (loading) {
    return (
      <div className="tournament-bracket-loading">
        <Spin size="large" tip="Loading bracket..." />
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="tournament-bracket-error">
        <Alert
          message="Error Loading Bracket"
          description={error}
          type="error"
          showIcon
        />
      </div>
    );
  }

  // No bracket data
  if (!bracketData || !bracketData.stages?.length) {
    return (
      <div className="tournament-bracket-empty">
        <Empty
          description="Bracket not available yet"
          image={Empty.PRESENTED_IMAGE_SIMPLE}
        />
      </div>
    );
  }

  return (
    <div className="tournament-bracket">
      {showBracket ? (
        /* Full Screen Bracket View */
        <div className="bracket bracket-fullscreen">
          <div className="bracket bracket-fullscreen-header">
            <button
              className="bracket bracket-back-btn"
              onClick={() => setShowBracket(false)}
            >
              <LeftOutlined /> Back to Matches
            </button>

            {/* Stage & Filter Controls */}
            <div className="bracket bracket-controls">
              {bracketData.isMultiStage && bracketData.stages?.length > 1 && (
                <Select
                  value={selectedStage}
                  onChange={setSelectedStage}
                  style={{ minWidth: 150 }}
                >
                  {bracketData.stages.map((stage, idx) => (
                    <Option key={idx} value={idx}>
                      <Space>
                        <TrophyOutlined />
                        Stage {stage.stageNo}
                      </Space>
                    </Option>
                  ))}
                </Select>
              )}

              {bracketMode === "double" && (
                <Radio.Group
                  value={filterMode}
                  onChange={(e) => setFilterMode(e.target.value)}
                  buttonStyle="solid"
                  size="small"
                >
                  <Radio.Button value="all">All</Radio.Button>
                  <Radio.Button value="winners">Winners</Radio.Button>
                  <Radio.Button value="losers">Losers</Radio.Button>
                </Radio.Group>
              )}
            </div>
          </div>

          <div className="bracket bracket-fullscreen-content">
            {adjustedBrackets && adjustedBrackets.length > 0 ? (
              <ViewBracket
                mode={bracketMode}
                players={transformedPlayers}
                seedMethod={currentStage.ordering?.toLowerCase() || "random"}
                doubleFinals={bracketMode === "double"}
                bracketSize={currentStage.bracketSize}
                empty={false}
                isInteractive={false}
                onMatchClick={handleMatchClick}
                filterMode={filterMode}
                apiData={{
                  stage: currentStage,
                  brackets: adjustedBrackets,
                }}
              />
            ) : (
              <Alert
                message="No Matches"
                description="No matches found for the selected filter."
                type="info"
                showIcon
              />
            )}
          </div>
        </div>
      ) : (
        /* Matches List View */
        <div className="bracket matches-view-wrapper">
          {/* Stage & Filter Controls */}
          <div className="bracket matches-controls">
            {bracketData.isMultiStage && bracketData.stages?.length > 1 && (
              <Select
                value={selectedStage}
                onChange={setSelectedStage}
                style={{ minWidth: 150 }}
              >
                {bracketData.stages.map((stage, idx) => (
                  <Option key={idx} value={idx}>
                    <Space>
                      <TrophyOutlined />
                      Stage {stage.stageNo}
                    </Space>
                  </Option>
                ))}
              </Select>
            )}

            {bracketMode === "double" && (
              <Radio.Group
                value={filterMode}
                onChange={(e) => setFilterMode(e.target.value)}
                buttonStyle="solid"
                size="small"
              >
                <Radio.Button value="all">
                  <FilterOutlined /> All
                </Radio.Button>
                <Radio.Button value="winners">Winners</Radio.Button>
                <Radio.Button value="losers">Losers</Radio.Button>
              </Radio.Group>
            )}
          </div>

          {/* Matches List */}
          <div className="bracket matches-container">
            {filteredRounds.length > 0 ? (
              filteredRounds.map((round, roundIdx) => (
                <div key={roundIdx} className="bracket round-section">
                  {/* Round Header */}
                  <div className="bracket round-header">
                    <span className="bracket round-title">{round.label}</span>
                    <span className="bracket round-race">
                      Race to {round.raceTo}
                    </span>
                  </div>

                  {/* Matches */}
                  <div className="bracket matches-list">
                    {round.matches.map((match) => (
                      <div
                        key={match.id}
                        className={`bracket match-row ${getStatusClass(
                          match.status
                        )}`}
                      >
                        {/* Match display number (mapped) */}
                        <div className="bracket match-num">
                          {match.displayMatchNumber ?? "-"}
                        </div>

                        {/* Table Label */}
                        <div className="bracket match-table">
                          T{match.tableSequence}
                        </div>

                        {/* Match Content */}
                        <div className="bracket match-content">
                          {/* Player 1 */}
                          <div className="bracket match-player player-left">
                            <span className="player-name">
                              {match.player1?.name || "TBD"}
                            </span>
                            {match.player1?.country && (
                              <ReactCountryFlag
                                countryCode={match.player1.country}
                                svg
                                className="bracket player-flag"
                              />
                            )}
                          </div>

                          {/* Score */}
                          <div className="bracket match-score">
                            <span
                              className={`score ${
                                match.scoreP1 >= match.raceTo ? "winner" : ""
                              }`}
                            >
                              {match.scoreP1 ?? 0}
                            </span>
                            <span className="score-divider">-</span>
                            <span
                              className={`score ${
                                match.scoreP2 >= match.raceTo ? "winner" : ""
                              }`}
                            >
                              {match.scoreP2 ?? 0}
                            </span>
                          </div>

                          {/* Player 2 */}
                          <div className="bracket match-player player-right">
                            {match.player2?.country && (
                              <ReactCountryFlag
                                countryCode={match.player2.country}
                                svg
                                className="bracket player-flag"
                              />
                            )}
                            <span className="player-name">
                              {match.player2?.name || "TBD"}
                            </span>
                          </div>
                        </div>

                        {/* Time + Next targets */}
                        <div className="bracket match-time">
                          <div className="time-text">{formatTime(match)}</div>
                          <div className="match-targets">
                            {match.nextWinnerMatchId != null && (
                              <span className="next-w">W → {match.nextWinnerMatchId}</span>
                            )}
                            {match.nextLoserMatchId != null && (
                              <span className="next-l">L → {match.nextLoserMatchId}</span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            ) : (
              <Empty
                description="No matches found"
                image={Empty.PRESENTED_IMAGE_SIMPLE}
              />
            )}
          </div>

          {/* Floating View Bracket Button */}
          <button
            className="bracket view-bracket-btn"
            onClick={() => setShowBracket(true)}
            title="View Bracket"
          >
            <EyeOutlined />
          </button>
        </div>
      )}
    </div>
  );
};

export default TournamentBracket;
