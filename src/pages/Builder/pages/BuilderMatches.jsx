import React, { useState, useMemo, useCallback, useEffect } from "react";
import ReactCountryFlag from "react-country-flag";
import { 
  LeftOutlined, 
  TrophyOutlined, 
  FilterOutlined,
  EyeOutlined 
} from "@ant-design/icons";
import { Spin, Select, Radio, Space, Alert, Empty } from "antd";
import { useParams } from "react-router-dom";
import ViewBracket from "../../../components/Bracket/ViewBracket";
import BuilderSidebar from "../../../components/Sidebar/BuilderSidebar";
import tournamentService from "../../../services/tournamentService";
import tournamentHubService from "../../../services/tournamentHubService";
import { useAuth } from "../../../contexts/AuthContext";
import "../css/builderMatches.css";
import "../../../pages/Tournament/css/tournamentBracket.css";

const { Option } = Select;

const BuilderMatches = () => {
  const { token } = useAuth();
  const { id: tournamentId } = useParams();
  const [tournamentData, setTournamentData] = useState(null);
  const [showBracket, setShowBracket] = useState(false);
  const [bracketData, setBracketData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedStage, setSelectedStage] = useState(0);
  const [filterMode, setFilterMode] = useState("all");

  // Fetch tournament data
  useEffect(() => {
    const fetchTournamentData = async () => {
      try {
        const data = await tournamentService.getTournamentDetail(tournamentId);
        setTournamentData(data);
      } catch (err) {
        console.error("Error loading tournament:", err);
      }
    };
    
    if (tournamentId) {
      fetchTournamentData();
    }
  }, [tournamentId]);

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
      setBracketData(data);
    } catch (err) {
      console.error("Error loading bracket:", err);
      setError(err.response?.data?.message || "Failed to load bracket");
    } finally {
      setLoading(false);
    }
  }, [tournamentId]);

  // Setup SignalR connection and listeners
  // IMPORTANT: Setup listeners BEFORE connection starts
  useEffect(() => {
    if (!tournamentId || !token) {
      return;
    }

    let cleanup;

    const setupSignalR = async () => {
      try {
        // Step 1: Start connection
        await tournamentHubService.startConnection(token);

        // Step 2: Join tournament group (AFTER connection starts!)
        const joined = await tournamentHubService.joinTournament(tournamentId);
        if (!joined) {
          return;
        }

        // Step 3: Setup event listeners
        const handleMatchUpdate = (match) => {
          fetchBracket();
        };

        const handleTableUpdate = (table) => {
          fetchBracket();
        };

        const handleBracketUpdate = (data) => {
          fetchBracket();
        };

        // Register listeners
        tournamentHubService.onMatchUpdated(handleMatchUpdate);
        tournamentHubService.onTableUpdated(handleTableUpdate);
        tournamentHubService.onBracketUpdated(handleBracketUpdate);

        // Set cleanup function
        cleanup = () => {
          tournamentHubService.offMatchUpdated(handleMatchUpdate);
          tournamentHubService.offTableUpdated(handleTableUpdate);
          tournamentHubService.offBracketUpdated(handleBracketUpdate);
        };
      } catch (err) {
        console.error("Error setting up SignalR:", err);
      }
    };

    setupSignalR();

    return () => {
      if (cleanup && typeof cleanup === 'function') {
        cleanup();
      }
    };
  }, [tournamentId, token, fetchBracket]);

  // Initial fetch
  useEffect(() => {
    fetchBracket();
  }, [tournamentId, fetchBracket]);

  // Get current stage
  const currentStage = useMemo(() => {
    return bracketData?.stages?.[selectedStage];
  }, [bracketData, selectedStage]);

  // Bracket mode (single/double)
  const bracketMode = useMemo(() => {
    if (!currentStage) return "single";
    return currentStage.type?.toLowerCase().includes("double") ? "double" : "single";
  }, [currentStage]);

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
        const raceTo = round.matches?.[0]?.raceTo || tournamentData?.winnersRaceTo || 7;
        
        if (!roundsMap.has(key)) {
          roundsMap.set(key, {
            roundNo: round.roundNo,
            bracketSide: bracket.bracketSide,
            raceTo: raceTo,
            label: `${bracket.bracketSide} Round ${round.roundNo}`,
            matches: []
          });
        }
        
        round.matches?.forEach((match) => {
          // Skip TBD matches (no players)
          const hasPlayers = (match.player1?.name && match.player1.name !== "TBD") || 
                             (match.player2?.name && match.player2.name !== "TBD");
          
          if (!match.isBye && hasPlayers) {
            roundsMap.get(key).matches.push({
              ...match,
              bracketSide: bracket.bracketSide,
              raceTo: match.raceTo || raceTo,
              tableSequence: tableSequence++
            });
          }
        });
      });
    });

    return Array.from(roundsMap.values()).filter(r => r.matches.length > 0);
  }, [currentStage, tournamentData]);

  // Filter matches by filter mode
  const filteredRounds = useMemo(() => {
    if (filterMode === "all") return matchesByRound;
    if (filterMode === "winners") return matchesByRound.filter(r => r.bracketSide === "Winners");
    if (filterMode === "losers") return matchesByRound.filter(r => r.bracketSide === "Losers");
    return matchesByRound;
  }, [matchesByRound, filterMode]);

  // Get status color
  const getStatusClass = (status) => {
    switch (status) {
      case "Completed": return "status-completed";
      case "InProgress": return "status-inprogress";
      default: return "status-notstarted";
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
        hour12: true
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
      <div className="builder-matches-page">
        <BuilderSidebar tournamentId={tournamentId} activePage="matches" />
        <div className="builder-matches-page__container">
          <div className="tournament-bracket-loading">
            <Spin size="large" tip="Loading bracket..." />
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="builder-matches-page">
        <BuilderSidebar tournamentId={tournamentId} activePage="matches" />
        <div className="builder-matches-page__container">
          <div className="tournament-bracket-error">
            <Alert
              message="Error Loading Bracket"
              description={error}
              type="error"
              showIcon
            />
          </div>
        </div>
      </div>
    );
  }

  // No bracket data
  if (!bracketData || !bracketData.stages?.length) {
    return (
      <div className="builder-matches-page">
        <BuilderSidebar tournamentId={tournamentId} activePage="matches" />
        <div className="builder-matches-page__container">
          <div className="tournament-bracket-empty">
            <Empty
              description="Bracket not available yet"
              image={Empty.PRESENTED_IMAGE_SIMPLE}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="builder-matches-page">
      <BuilderSidebar tournamentId={tournamentId} activePage="matches" />
      <div className="builder-matches-page__container">
        <div className="tournament-bracket builder-matches-wrapper">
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
                {filteredBrackets && filteredBrackets.length > 0 ? (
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
                      brackets: filteredBrackets,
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
                        <span className="bracket round-race">Race to {round.raceTo}</span>
                      </div>

                      {/* Matches */}
                      <div className="bracket matches-list">
                        {round.matches.map((match) => (
                          <div 
                            key={match.id} 
                            className={`bracket match-row ${getStatusClass(match.status)}`}
                          >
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
                                <span className={`score ${match.scoreP1 >= match.raceTo ? 'winner' : ''}`}>
                                  {match.scoreP1 ?? 0}
                                </span>
                                <span className="score-divider">-</span>
                                <span className={`score ${match.scoreP2 >= match.raceTo ? 'winner' : ''}`}>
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

                            {/* Time */}
                            <div className="bracket match-time">
                              <div className="time-text">{formatTime(match)}</div>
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
              >
                <EyeOutlined />
                <span>View Bracket</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BuilderMatches;
