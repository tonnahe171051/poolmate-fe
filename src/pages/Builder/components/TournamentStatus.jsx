import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button, message, Modal } from "antd";
import { PlayCircleOutlined, ExclamationCircleOutlined, CheckCircleOutlined } from "@ant-design/icons";
import tournamentService from "../../../services/tournamentService";
import "./tournamentStatus.css";

const TournamentStatus = ({ tournament, onTournamentStarted }) => {
  const navigate = useNavigate();
  const [isStarting, setIsStarting] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);

  // Calculate progress - Per Stage
  // 🎯 NEW LOGIC: Progress = 100% when champion is found (not when all matches are done)
  const calculateProgress = () => {
    if (!tournament) return { percentage: 0, completed: 0, total: 0, stageInfo: '', stageProgress: '', hasChampion: false };
    
    // Check if tournament has a champion (tournament completed)
    const hasChampion = !!tournament.standings?.champion;
    
    // Use matches object from status-summary API
    const totalMatches = tournament.matches?.total || 0;
    const completedMatches = tournament.matches?.completed || 0;
    
    // 🎯 NEW LOGIC: If champion found = 100%, else calculate based on matches
    let percentage;
    if (hasChampion) {
      percentage = 100; // ✅ Tournament completed when champion is found
    } else {
      percentage = totalMatches > 0 ? Math.round((completedMatches / totalMatches) * 100) : 0;
    }
    
    // Calculate stage info
    const stageProgress = `${completedMatches}/${totalMatches} matches`;
    
    if (tournament?.totalStages > 1 || hasChampion) {
      console.log('📊 Tournament Progress:', { stageProgress, percentage, hasChampion, champion: tournament.standings?.champion?.name });
    }
    
    return { 
      percentage, 
      completed: completedMatches, 
      total: totalMatches,
      stageProgress,
      hasChampion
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
    Modal.confirm({
      title: "Complete Tournament?",
      icon: <ExclamationCircleOutlined />,
      content: (
        <div>
          <p>This will complete the current stage and advance to the next if applicable.</p>
          <p style={{ marginTop: 12, fontWeight: 600, color: "#d97706" }}>
            ⚠️ Make sure all matches for this stage are completed!
          </p>
        </div>
      ),
      okText: "Yes, Complete Stage",
      okType: "primary",
      cancelText: "Cancel",
      onOk: async () => {
        await completeTournamentProcess();
      },
    });
  };

  const completeTournamentProcess = async () => {
    try {
      setIsCompleting(true);

      message.loading({ content: "Completing tournament...", key: "complete", duration: 0 });
      
      const statusSummary = await tournamentService.getStatusSummary(tournament.id);
      
      // Check if tournament is already completed
      if (statusSummary.status === 'Completed') {
        message.destroy("complete");
        message.warning("Tournament is already completed!");
        if (onTournamentStarted) {
          onTournamentStarted();
        }
        setIsCompleting(false);
        return;
      }
      
      // Determine which stage to complete
      // For single-stage or stage 1, use 1
      // For stage 2+, try to detect from bracket or use currentStageNo
      let stageToComplete = 1;
      
      // If multi-stage, check if stage 1 is already completed
      if (tournament?.isMultiStage) {
        // Try stage 2 first if stage 1 was already completed
        // If stage 2 doesn't exist or isn't ready, fallback to stage 1
        stageToComplete = tournament?.currentStageNo || 1;
        
        // If we still get stage 1 and it's multi-stage, it might need stage 2
        // But we'll try stage 1 first, and if it fails with "already completed",
        // we know to try stage 2
      }
      
      await tournamentService.completeStage(
        tournament.id, 
        stageToComplete,
        {}
      );
      
      message.destroy("complete");
      message.success("Tournament has been completed successfully!", 2);
      
      // Redirect to builder dashboard after 2 seconds
      setTimeout(() => {
        navigate(`/builder/${tournament.id}/dashboard`);
      }, 2000);
      
      // Refresh data
      if (onTournamentStarted) {
        onTournamentStarted();
      }
      
    } catch (error) {
      message.destroy("complete");
      
      const errorMsg = error.response?.data?.message || "Failed to complete tournament";
      
      // If stage 1 is already completed and it's multi-stage, try stage 2
      if (errorMsg.includes("already completed") && tournament?.isMultiStage) {
        message.loading({ content: "Trying stage 2...", key: "complete", duration: 0 });
        
        try {
          await tournamentService.completeStage(
            tournament.id, 
            2,  // Try stage 2
            {}
          );
          message.destroy("complete");
          message.success("✅ Tournament has been completed successfully!", 2);
          
          // Redirect to builder dashboard after 2 seconds
          setTimeout(() => {
            navigate(`/builder/${tournament.id}/dashboard`);
          }, 2000);
          
          if (onTournamentStarted) {
            onTournamentStarted();
          }
        } catch (err) {
          message.destroy("complete");
          message.error(err.response?.data?.message || "Failed to complete tournament");
        }
      } else {
        message.error(errorMsg);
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
                <span className="progress-label-new">Tournament Progress</span>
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
              </div>
            </div>

            {/* Complete Tournament Button - Show when champion is found (tournament completed) */}
            {progress.hasChampion && (
              <div className="start-button-container" style={{ marginTop: 12, marginBottom: 0 }}>
                <Button
                  type="primary"
                  size="middle"
                  icon={<CheckCircleOutlined />}
                  onClick={handleCompleteTournament}
                  loading={isCompleting}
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
              {matches.knockoutSide !== undefined && (
                <div className="stat-row sub">
                  <span className="stat-label">Knockout Side</span>
                  <span className="stat-value">{matches.knockoutSide || 0}</span>
                </div>
              )}
              {matches.finalsSide !== undefined && (
                <div className="stat-row sub">
                  <span className="stat-label">Finals Side</span>
                  <span className="stat-value">{matches.finalsSide || 0}</span>
                </div>
              )}
              <div className="stat-row sub">
                <span className="stat-label">Completed</span>
                <span className="stat-value">{matches.completed || 0}</span>
              </div>
              <div className="stat-row sub">
                <span className="stat-label">In Progress</span>
                <span className="stat-value">{matches.inProgress || 0}</span>
              </div>
              <div className="stat-row sub">
                <span className="stat-label">Not Started</span>
                <span className="stat-value">{matches.notStarted || 0}</span>
              </div>
              {matches.scheduled !== undefined && (
                <div className="stat-row sub">
                  <span className="stat-label">Scheduled</span>
                  <span className="stat-value">{matches.scheduled || 0}</span>
                </div>
              )}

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
