import React, { useState } from "react";
import { Button, message, Modal } from "antd";
import { PlayCircleOutlined, ExclamationCircleOutlined, CheckCircleOutlined } from "@ant-design/icons";
import tournamentService from "../../../services/tournamentService";
import "./tournamentStatus.css";

const TournamentStatus = ({ tournament, onTournamentStarted }) => {
  const [isStarting, setIsStarting] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);

  // Calculate progress - Per Stage (Cách 1)
  const calculateProgress = () => {
    if (!tournament) return { percentage: 0, completed: 0, total: 0, stageInfo: '', stageProgress: '' };
    
    // Use matches object from status-summary API
    const totalMatches = tournament.matches?.total || 0;
    const completedMatches = tournament.matches?.completed || 0;
    const percentage = totalMatches > 0 ? Math.round((completedMatches / totalMatches) * 100) : 0;
    
    // Calculate stage info
    const currentStage = tournament?.currentStageNo || 1;
    const totalStages = tournament?.totalStages || tournament?.stages?.length || 
                        (tournament?.bracketType === 1 ? 2 : 1);
    
    const stageInfo = `Stage ${currentStage}/${totalStages}`;
    const stageProgress = `${completedMatches}/${totalMatches} matches`;
    
    if (tournament?.totalStages > 1) {
      console.log('📊 Multi-Stage Progress:', { stageInfo, stageProgress, percentage });
    }
    
    return { 
      percentage, 
      completed: completedMatches, 
      total: totalMatches,
      stageInfo,
      stageProgress
    };
  };

  const handleStartTournament = () => {
    Modal.confirm({
      title: "Start Tournament?",
      icon: <ExclamationCircleOutlined />,
      content: (
        <div>
          <p>This will mark tournament as "In Progress" and create the bracket automatically.</p>
          <p style={{ marginTop: 12, fontWeight: 600, color: "#d97706" }}>
            ⚠️ Make sure you have added players and tables!
          </p>
        </div>
      ),
      okText: "Yes, Start Tournament",
      okType: "primary",
      cancelText: "Cancel",
      onOk: async () => {
        await startTournamentProcess();
      },
    });
  };

  const startTournamentProcess = async () => {
    try {
      setIsStarting(true);

      // Start tournament (bracket already created in wizard)
      message.loading({ content: "Starting tournament...", key: "start", duration: 0 });
      await tournamentService.startTournament(tournament.id);
      message.success({ content: "Tournament started!", key: "start", duration: 2 });
      
      // Notify parent to refresh data
      if (onTournamentStarted) {
        onTournamentStarted();
      }

      message.success("Tournament is now live! 🎉");
      
    } catch (error) {
      console.error("Error starting tournament:", error);
      
      const errorMsg = error.response?.data?.message || error.message;
      
      if (error.response?.status === 400) {
        if (errorMsg.includes("players")) {
          message.error("Cannot start: Need at least 2 players");
        } else if (errorMsg.includes("table")) {
          message.error("Cannot start: Need at least 1 table");
        } else if (errorMsg.includes("already started")) {
          message.warning("Tournament already started");
          // Still refresh to update UI
          if (onTournamentStarted) {
            onTournamentStarted();
          }
        } else {
          message.error(errorMsg || "Failed to start tournament");
        }
      } else {
        message.error("Failed to start tournament");
      }
    } finally {
      setIsStarting(false);
    }
  };

  const handleCompleteTournament = () => {
    // Determine stage to complete based on bracket type
    // Double Elimination: Stage 1 (Main) -> Stage 2 (Finals)
    // Single Elimination: Stage 1 only
    const isDoubleElimination = tournament?.bracketType === 1;
    
    // ✅ FIXED: Use actual current stage, not hardcoded!
    // Try to get currentStageNo from tournament, fallback to calculating from stages
    let stageNo = tournament?.currentStageNo;
    if (!stageNo) {
      // If currentStageNo not available, try to find first incomplete stage
      if (tournament?.stages && Array.isArray(tournament.stages)) {
        const incompleteStage = tournament.stages.find(s => s.status !== 'Completed');
        stageNo = incompleteStage?.stageNo || 1;
      } else {
        stageNo = 1; // Default fallback
      }
    }
    
    console.log('📝 handleCompleteTournament - stageNo:', stageNo);
    console.log('📝 Tournament stages:', tournament?.stages);
    
    Modal.confirm({
      title: "Complete Tournament?",
      icon: <ExclamationCircleOutlined />,
      content: (
        <div>
          <p>
            This will complete {isDoubleElimination ? 'the Finals stage' : 'the tournament'} and mark the tournament as finished.
          </p>
          <p style={{ marginTop: 12, fontWeight: 600, color: "#d97706" }}>
            ⚠️ Make sure all matches are completed!
          </p>
        </div>
      ),
      okText: "Yes, Complete Tournament",
      okType: "primary",
      cancelText: "Cancel",
      onOk: async () => {
        await completeTournamentProcess(stageNo);
      },
    });
  };

  const completeTournamentProcess = async (stageNo) => {
    try {
      setIsCompleting(true);

      // ✅ FIXED: Check if current stage is the final stage
      // Final stage = last stage of tournament (e.g., stage 1 for Single Elim, stage 2 for Double Elim)
      // Determine totalStages from tournament data
      const totalStages = tournament?.totalStages || tournament?.stages?.length || 
                          (tournament?.bracketType === 1 ? 2 : 1); // Default: 2 for Double Elim, 1 for Single
      const isFinalStage = stageNo === totalStages;
      const loadingMsg = isFinalStage ? "Completing tournament..." : `Completing Stage ${stageNo}...`;
      
      message.loading({ content: loadingMsg, key: "complete", duration: 0 });
      
      console.log('📝 Completing stage:', stageNo);
      console.log('📝 Tournament ID:', tournament.id);
      console.log('📝 Bracket Type:', tournament.bracketType);
      console.log('📝 Total Stages:', totalStages);
      console.log('📝 Is Final Stage:', isFinalStage);
      
      // According to backend docs (QUICK_REFERENCE_COMPLETE_TOURNAMENT_API.md):
      // - Final stage (Single Elim Stage 1 OR Double Elim Stage 2): send {} (empty object)
      // - Non-final stage (Double Elim Stage 1): send stage2 config with type enum
      let payload;
      
      if (isFinalStage) {
        // Final stage: empty object (not null!)
        // Backend expects empty JSON body for final stage completion
        payload = {};
      } else {
        // Stage 1 of Double Elimination: create Stage 2 automatically
        // type: 0 = Automatic bracket creation, 1 = Manual assignments
        payload = {
          stage2: {
            type: 0, // Automatic - backend creates Stage 2 bracket automatically
            manualAssignments: null
          }
        };
      }
      
      console.log('📝 Payload:', JSON.stringify(payload));
      
      const result = await tournamentService.completeStage(
        tournament.id, 
        stageNo,
        payload
      );
      
      console.log('✅ Complete stage result:', result);
      
      message.success({ content: "Stage completed!", key: "complete", duration: 2 });
      
      // Notify parent to refresh data
      if (onTournamentStarted) {
        onTournamentStarted();
      }

      if (result.tournamentCompleted) {
        message.success("Tournament has been completed! 🏆");
      } else if (result.createdStage2) {
        message.success(`Stage ${stageNo} completed! Finals created.`);
      }
      
    } catch (error) {
      console.error("❌ Error completing stage:", error);
      console.error("🐞 Error details:", error.response?.data);
      
      // Destroy loading message first
      message.destroy("complete");
      
      const errorMsg = error.response?.data?.message || error.message;
      const errorDetails = error.response?.data?.errors;
      
      if (errorDetails) {
        console.error("🚨 Validation errors:", errorDetails);
      }
      
      if (error.response?.status === 400) {
        if (errorMsg.includes("matches") || errorMsg.includes("finished")) {
          message.error("Cannot complete: Some matches are not finished");
        } else if (errorMsg.includes("stage") || errorMsg.includes("Stage")) {
          message.error(errorMsg);
        } else if (errorMsg.includes("already") || errorMsg.includes("completed")) {
          message.warning("Stage already completed");
          // Refresh to get latest state
          if (onTournamentStarted) {
            onTournamentStarted();
          }
        } else if (errorMsg.includes("validation")) {
          message.error("Invalid request. Check console for details.");
        } else {
          message.error(errorMsg || "Failed to complete stage");
        }
      } else if (error.response?.status === 404) {
        message.error("Tournament or stage not found");
      } else {
        message.error("Failed to complete stage");
      }
    } finally {
      setIsCompleting(false);
    }
  };

  const progress = calculateProgress();
  const isNotStarted = !tournament?.isStarted;
  
  // Use data from status-summary API
  const matches = tournament?.matches || {};
  const tables = tournament?.tables || {};

  return (
    <div className="tournament-status-simple">
      <div className="status-header">
        <h2>TOURNAMENT STATUS</h2>
      </div>

      <div className="status-content">
        {/* Only show Start button when not started */}
        {isNotStarted && (
          <div className="start-button-container">
            <Button
              type="primary"
              size="large"
              icon={<PlayCircleOutlined />}
              onClick={handleStartTournament}
              loading={isStarting}
              className="start-tournament-btn"
            >
              {isStarting ? "Starting..." : "Start Tournament"}
            </Button>
          </div>
        )}

        {/* Show stats when tournament is running */}
        {!isNotStarted && (
          <>
            <div className="progress-section-new">
              <div className="progress-header-new">
                <span className="progress-label-new">Tournament Progress - {progress.stageInfo}</span>
              </div>
              
              <div className="progress-bar-new">
                <div 
                  className="progress-fill-new" 
                  style={{ width: `${progress.percentage}%` }}
                >
                  <span className="progress-percentage-text">{progress.percentage}%</span>
                </div>
              </div>
              
              <div className="progress-info-row">
                <span className="progress-matches">{progress.stageProgress}</span>
                <span className="progress-badge-status">In Progress</span>
              </div>
            </div>

            {/* Complete Tournament Button - Displayed but backend endpoint may not be ready yet */}
            {progress.percentage === 100 && (
              <div className="start-button-container" style={{ marginTop: 12, marginBottom: 0 }}>
                <Button
                  type="primary"
                  size="middle"
                  icon={<CheckCircleOutlined />}
                  onClick={handleCompleteTournament}
                  loading={isCompleting}
                  disabled={progress.percentage < 100}
                  className="start-tournament-btn"
                  style={{ 
                    background: '#10B981',
                    borderColor: '#10B981',
                    height: '36px',
                    fontSize: '14px'
                  }}
                >
                  {isCompleting ? "Completing..." : "Complete Tournament"}
                </Button>
              </div>
            )}

            <div className="stats-list">
              <div className="stat-row">
                <span className="stat-label">MATCHES ({matches.total || 0})</span>
              </div>
              <div className="stat-row sub">
                <span className="stat-label">Winners Side</span>
                <span className="stat-value">{matches.winnersSide || 0}</span>
              </div>
              <div className="stat-row sub">
                <span className="stat-label">Losers Side</span>
                <span className="stat-value">{matches.losersSide || 0}</span>
              </div>
              <div className="stat-row sub">
                <span className="stat-label">In Progress</span>
                <span className="stat-value">{matches.inProgress || 0}</span>
              </div>
              <div className="stat-row sub">
                <span className="stat-label">Not Started</span>
                <span className="stat-value">{matches.notStarted || 0}</span>
              </div>
              <div className="stat-row sub">
                <span className="stat-label">Completed</span>
                <span className="stat-value">{matches.completed || 0}</span>
              </div>

              <div className="stat-row">
                <span className="stat-label">TABLES ({tables.total || 0})</span>
              </div>
              <div className="stat-row sub">
                <span className="stat-label">In Use</span>
                <span className="stat-value">{tables.inUse || 0}</span>
              </div>
              <div className="stat-row sub">
                <span className="stat-label">Open Tables</span>
                <span className="stat-value">{tables.open || 0}</span>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default TournamentStatus;
