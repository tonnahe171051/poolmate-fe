import React, { useState, useEffect, useMemo } from "react";
import { useParams } from "react-router-dom";
import { LeftOutlined } from "@ant-design/icons";
import { Spin, Alert, Select, Radio } from "antd";
import ViewBracket from "../../../components/Bracket/ViewBracket";
import CountryFlag from "../../../components/common/CountryFlag";
import tournamentService from "../../../services/tournamentService";
import "../css/tournamentBracket.css";

const TournamentBracket = ({ tournament, tournamentData }) => {
  // Handle both prop names for backward compatibility
  const data = tournament || tournamentData || {};
  const { id: tournamentId } = useParams();
  
  const [showBracket, setShowBracket] = useState(false);
  const [bracketData, setBracketData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [currentStageIndex, setCurrentStageIndex] = useState(0);
  const [filterMode, setFilterMode] = useState("all");

  // Fetch bracket data from API
  useEffect(() => {
    if (!tournamentId) return;

    const fetchBracket = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await tournamentService.getBracket(tournamentId);
        setBracketData(response);
        console.log("Bracket data loaded:", response);
      } catch (err) {
        console.error("Failed to load bracket:", err);
        setError(err.message || "Failed to load bracket data");
      } finally {
        setLoading(false);
      }
    };

    fetchBracket();
  }, [tournamentId]);

  // Transform API data to players array for ViewBracket
  const transformedPlayers = useMemo(() => {
    if (!bracketData?.stages) return [];

    const players = [];
    const stage = bracketData.stages[currentStageIndex];
    if (!stage?.brackets) return [];

    stage.brackets.forEach((bracket) => {
      bracket.rounds?.forEach((round) => {
        round.matches?.forEach((match) => {
          if (match.player1 && !players.find(p => p.id === match.player1.tpId)) {
            players.push({
              id: match.player1.tpId,
              name: match.player1.name,
              seed: match.player1.seed,
              country: match.player1.country,
              fargoRating: match.player1.fargoRating,
            });
          }
          if (match.player2 && !players.find(p => p.id === match.player2.tpId)) {
            players.push({
              id: match.player2.tpId,
              name: match.player2.name,
              seed: match.player2.seed,
              country: match.player2.country,
              fargoRating: match.player2.fargoRating,
            });
          }
        });
      });
    });

    return players;
  }, [bracketData, currentStageIndex]);

  // Filter brackets by mode
  const filteredBrackets = useMemo(() => {
    if (!bracketData?.stages?.[currentStageIndex]?.brackets) return [];

    const stage = bracketData.stages[currentStageIndex];
    if (filterMode === "all") return stage.brackets;

    return stage.brackets.filter((bracket) => {
      if (filterMode === "winners") return bracket.bracketTypeId === 1;
      if (filterMode === "losers") return bracket.bracketTypeId === 2;
      if (filterMode === "draw") return bracket.bracketTypeId === 3;
      return true;
    });
  }, [bracketData, currentStageIndex, filterMode]);

  // Get bracket mode from data
  const bracketMode = useMemo(() => {
    const stage = bracketData?.stages?.[currentStageIndex];
    if (!stage?.brackets) return "single";
    
    const hasWinners = stage.brackets.some(b => b.bracketTypeId === 1);
    const hasLosers = stage.brackets.some(b => b.bracketTypeId === 2);
    
    if (hasWinners && hasLosers) return "double";
    return "single";
  }, [bracketData, currentStageIndex]);

  const currentStage = bracketData?.stages?.[currentStageIndex];

  // Loading and error states
  if (loading) {
    return (
      <div style={{ textAlign: "center", padding: "60px 20px" }}>
        <Spin size="large" />
        <p style={{ marginTop: 16, color: "#666" }}>Loading bracket...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: "20px" }}>
        <Alert
          message="Failed to Load Bracket"
          description={error}
          type="error"
          showIcon
        />
      </div>
    );
  }

  if (!bracketData?.stages || bracketData.stages.length === 0) {
    return (
      <div style={{ padding: "20px" }}>
        <Alert
          message="No Bracket Data"
          description="Bracket has not been created yet."
          type="info"
          showIcon
        />
      </div>
    );
  }

  const hasMultipleStages = bracketData.stages.length > 1;

  return (
    <>
      {showBracket ? (
        /* Full Screen Bracket View */
        <div className="bracket-fullscreen">
          <div className="bracket-fullscreen-header">
            <button 
              className="bracket-back-btn"
              onClick={() => setShowBracket(false)}
            >
              <LeftOutlined /> Back to Matches
            </button>

            {/* Stage Selector for Multi-Stage Tournaments */}
            {hasMultipleStages && (
              <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                <span style={{ fontSize: 14, color: "#666" }}>Stage:</span>
                <Select
                  value={currentStageIndex}
                  onChange={setCurrentStageIndex}
                  style={{ width: 180 }}
                  options={bracketData.stages.map((stage, idx) => ({
                    value: idx,
                    label: stage.stageName || `Stage ${idx + 1}`,
                  }))}
                />
              </div>
            )}

            {/* Filter Mode for Double Elimination */}
            {bracketMode === "double" && (
              <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                <span style={{ fontSize: 14, color: "#666" }}>View:</span>
                <Radio.Group
                  value={filterMode}
                  onChange={(e) => setFilterMode(e.target.value)}
                  buttonStyle="solid"
                  size="small"
                >
                  <Radio.Button value="all">All Brackets</Radio.Button>
                  <Radio.Button value="winners">Winners</Radio.Button>
                  <Radio.Button value="losers">Losers</Radio.Button>
                </Radio.Group>
              </div>
            )}
          </div>

          <div className="bracket-fullscreen-content">
            <ViewBracket
              mode={bracketMode}
              players={transformedPlayers}
              apiData={{
                stage: currentStage,
                brackets: filteredBrackets,
              }}
              empty={false}
            />
          </div>
        </div>
      ) : (
        /* Matches View with Floating Bracket Button */
        <div className="bracket-view-wrapper">
          {/* Floating Bracket Button */}
          <button 
            className="floating-bracket-btn"
            onClick={() => setShowBracket(true)}
            title="View Bracket"
          >
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M3 6h4v4H3V6zm0 8h4v4H3v-4zM21 6h-4v4h4V6zm0 8h-4v4h4v-4z"/>
              <path d="M7 8h4m6 0h4M7 16h4m6 0h4"/>
            </svg>
          </button>

          {/* Matches View */}
          <div className="matches-view-container">
            {/* Round Ribbon */}
            <div className="round-ribbon">
              <span>Round 1</span>
              <small>Race to 9</small>
            </div>

            {/* Matches List */}
            <div className="matches-list">
              {data.matches?.length > 0 ? (
                data.matches.map((match, index) => (
                  <article key={match.id} className="match-item">
                    {/* Table ID */}
                    <div className="match-table-id">{match.id}</div>

                    {/* Match Card */}
                    <div className="match-card-new">
                      {/* Player 1 */}
                      <div className="match-player left">
                        <CountryFlag 
                          countryCode={match.player1.country} 
                          size="small"
                          showTooltip={false}
                        />
                        <div className={`player-name ${match.player1.score < match.player2.score ? 'muted' : ''}`}>
                          {match.player1.name}
                        </div>
                      </div>

                      {/* Score Display */}
                      <div className="match-score">
                        <span className={match.player1.score > match.player2.score ? 'winning' : ''}>
                          {match.player1.score}
                        </span>
                        <span className="score-separator">:</span>
                        <span className={match.player2.score > match.player1.score ? 'winning' : ''}>
                          {match.player2.score}
                        </span>
                      </div>

                      {/* Player 2 */}
                      <div className="match-player right">
                        <CountryFlag 
                          countryCode={match.player2.country} 
                          size="small"
                          showTooltip={false}
                        />
                        <div className={`player-name ${match.player2.score < match.player1.score ? 'muted' : ''}`}>
                          {match.player2.name}
                        </div>
                      </div>
                    </div>

                    {/* Match Meta */}
                    <div className="match-meta">
                      <div className="meta-time">{match.time || 'Oct 8, 11:00h'}</div>
                      <div className="meta-tags">{match.tags || `#${index + 1} / W#129 / L#256`}</div>
                    </div>
                  </article>
                ))
              ) : (
                <div className="no-matches">
                  <p>No matches available yet</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default TournamentBracket;
