import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button, message, Modal } from "antd";
import {
  PlayCircleOutlined,
  ExclamationCircleOutlined,
  CheckCircleOutlined,
} from "@ant-design/icons";
import tournamentService from "../../../services/tournamentService";
import "./tournamentStatus.css";

const TournamentStatus = ({ tournament, onTournamentStarted }) => {
  const navigate = useNavigate();
  const [isStarting, setIsStarting] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);
  const [bracketData, setBracketData] = useState(null);

  // Fetch bracket data to get stage info for multi-stage tournaments
  // Re-fetch when tournament data changes (via SignalR updates)
  useEffect(() => {
    if (tournament?.isStarted && tournament?.id) {
      const fetchBracket = async () => {
        try {
          console.log("📡 TournamentStatus fetching bracket data...");
          const bracket = await tournamentService.getBracket(tournament.id);
          setBracketData(bracket);
          console.log("✅ Bracket data refreshed in TournamentStatus");
        } catch (error) {
          console.warn("Failed to fetch bracket data:", error);
        }
      };
      fetchBracket();
    }
  }, [
    tournament?.id,
    tournament?.isStarted,
    tournament?.matches?.completed,
    tournament?.status,
  ]);

  // Calculate progress - Per Stage
  const calculateProgress = () => {
    if (!tournament)
      return {
        percentage: 0,
        completed: 0,
        total: 0,
        stageInfo: "",
        stageProgress: "",
        isTournamentCompleted: false,
      };

    // ✅ FIX: Check tournament status, not champion existence
    // In Double Elimination, champion can exist before all matches are done (when player reaches Grand Finals)
    const isTournamentCompleted =
      tournament.status === "Completed" || tournament.status === 2;

    // Use matches object from status-summary API
    const totalMatches = tournament.matches?.total || 0;
    const completedMatches = tournament.matches?.completed || 0;

    // Calculate percentage based on actual match completion
    const percentage =
      totalMatches > 0
        ? Math.round((completedMatches / totalMatches) * 100)
        : 0;

    // Calculate stage info
    const stageProgress = `${completedMatches}/${totalMatches} matches`;

    if (tournament?.totalStages > 1 || isTournamentCompleted) {
      console.log("📊 Tournament Progress:", {
        stageProgress,
        percentage,
        isTournamentCompleted,
        status: tournament.status,
      });
    }

    return {
      percentage,
      completed: completedMatches,
      total: totalMatches,
      stageProgress,
      isTournamentCompleted,
    };
  };

  const handleStartTournament = () => {
    Modal.confirm({
      title: "Start Tournament?",
      icon: <ExclamationCircleOutlined />,
      content: (
        <div>
          <p>
            This will mark tournament as "In Progress" and create the bracket
            automatically.
          </p>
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
      message.loading({
        content: "Starting tournament...",
        key: "start",
        duration: 0,
      });
      await tournamentService.startTournament(tournament.id);
      message.success({
        content: "Tournament started!",
        key: "start",
        duration: 2,
      });

      // Notify parent to refresh data
      if (onTournamentStarted) {
        onTournamentStarted();
      }

      message.success("Tournament is now live! 🎉");
    } catch (error) {
      console.error("Error starting tournament:", error);

      // ✅ Dismiss loading message first
      message.destroy("start");

      const errorMsg = error.response?.data?.message || error.message;

      if (error.response?.status === 400) {
        if (errorMsg.includes("already started")) {
          message.warning("Tournament already started");
          // Still refresh to update UI
          if (onTournamentStarted) {
            onTournamentStarted();
          }
        } else {
          // ✅ Display actual backend error message instead of hardcoded text
          message.error(errorMsg || "Failed to start tournament");
        }
      } else {
        message.error(errorMsg || "Failed to start tournament");
      }
    } finally {
      setIsStarting(false);
    }
  };

  const handleCompleteTournament = () => {
    // Determine button text based on bracket data
    let stageInfo = "current stage";
    let isLastStage = false;

    if (bracketData?.stages && bracketData.stages.length > 0) {
      const completableStage = bracketData.stages.find(
        (stage) => stage.canComplete && stage.status !== "Completed"
      );
      if (completableStage) {
        const maxStageNo = Math.max(
          ...bracketData.stages.map((s) => s.stageNo)
        );
        isLastStage = completableStage.stageNo === maxStageNo;
        stageInfo = isLastStage
          ? `Stage ${completableStage.stageNo} (Final Stage)`
          : `Stage ${completableStage.stageNo}`;
      }
    }

    Modal.confirm({
      title: isLastStage ? "Complete Tournament?" : "Complete Stage?",
      icon: <ExclamationCircleOutlined />,
      content: (
        <div>
          <p>
            {isLastStage
              ? `This will complete ${stageInfo} and finish the tournament.`
              : `This will complete ${stageInfo} and create the next stage if applicable.`}
          </p>
          <p style={{ marginTop: 12, fontWeight: 600, color: "#d97706" }}>
            ⚠️ Make sure all matches for this stage are completed!
          </p>
        </div>
      ),
      okText: isLastStage ? "Yes, Complete Tournament" : "Yes, Complete Stage",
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

      message.loading({
        content: "Completing stage...",
        key: "complete",
        duration: 0,
      });

      const statusSummary = await tournamentService.getStatusSummary(
        tournament.id
      );

      // Check if tournament is already completed
      if (statusSummary.status === "Completed") {
        message.destroy("complete");
        message.warning("Tournament is already completed!");
        if (onTournamentStarted) {
          onTournamentStarted();
        }
        setIsCompleting(false);
        return;
      }

      // ✅ FIX: Determine correct stageNo from bracket data
      let stageToComplete = 1;
      let isLastStage = true;

      if (bracketData?.stages && bracketData.stages.length > 0) {
        // Find the stage that can be completed
        const completableStage = bracketData.stages.find(
          (stage) => stage.canComplete && stage.status !== "Completed"
        );

        if (completableStage) {
          stageToComplete = completableStage.stageNo;
          // Check if this is the last stage
          const maxStageNo = Math.max(
            ...bracketData.stages.map((s) => s.stageNo)
          );
          isLastStage = stageToComplete === maxStageNo;

          console.log("✅ Detected stage to complete:", {
            stageNo: stageToComplete,
            isLastStage,
            totalStages: bracketData.stages.length,
            status: completableStage.status,
          });
        } else {
          // Fallback: Try to find first non-completed stage
          const firstIncomplete = bracketData.stages.find(
            (s) => s.status !== "Completed"
          );
          if (firstIncomplete) {
            stageToComplete = firstIncomplete.stageNo;
          }
        }
      }

      // Send null payload for automatic stage 2 creation (if multi-stage)
      const response = await tournamentService.completeStage(
        tournament.id,
        stageToComplete,
        null // Automatic mode as per backend documentation
      );

      message.destroy("complete");

      // Check response to see if tournament completed or stage 2 created
      if (response.tournamentCompleted) {
        message.success("🎉 Tournament completed successfully!", 2);
        // Redirect to builder dashboard after 2 seconds
        setTimeout(() => {
          navigate(`/builder/${tournament.id}/dashboard`);
        }, 2000);
      } else if (response.createdStage2) {
        message.success(
          `✅ Stage ${stageToComplete} completed! Stage 2 has been created.`,
          2
        );
        // Refresh to show stage 2
        if (onTournamentStarted) {
          onTournamentStarted();
        }
      } else {
        message.success(`✅ Stage ${stageToComplete} completed!`, 2);
        if (onTournamentStarted) {
          onTournamentStarted();
        }
      }
    } catch (error) {
      message.destroy("complete");

      const errorMsg =
        error.response?.data?.message || "Failed to complete stage";
      console.error("Complete stage error:", errorMsg);

      message.error(errorMsg);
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
                  <span className="progress-percentage-text">
                    {progress.percentage}%
                  </span>
                </div>
              </div>

              <div className="progress-info-row">
                <span className="progress-matches">
                  {progress.stageProgress}
                </span>
              </div>
            </div>

            {/* Complete Tournament Button - Smart display logic */}
            {(() => {
              if (!bracketData?.stages) return false;

              // Find stage that can be completed
              const completableStage = bracketData.stages.find(
                (s) => s.canComplete && s.status !== "Completed"
              );
              if (!completableStage) return false;

              // DEBUG: Log to understand the data structure
              console.log("🔍 Button Logic Debug:", {
                isMultiStage: bracketData.isMultiStage,
                completableStageNo: completableStage.stageNo,
                allStages: bracketData.stages.map((s) => ({
                  stageNo: s.stageNo,
                  status: s.status,
                  canComplete: s.canComplete,
                })),
                hasAdvanceCount:
                  completableStage.advanceCount !== null &&
                  completableStage.advanceCount !== undefined,
              });

              // Multi-stage: Only show for LAST stage (Stage 2)
              // Problem: If Stage 2 doesn't exist yet, maxStageNo = 1
              // Solution: Check if completableStage has advanceCount (means it creates next stage, not final)
              if (bracketData.isMultiStage) {
                // If stage has advanceCount, it's NOT the final stage
                if (completableStage.advanceCount) {
                  console.log(
                    "❌ Stage has advanceCount → will create Stage 2 → hide Complete button"
                  );
                  return false;
                }
                console.log(
                  "✅ Stage has NO advanceCount → final stage → show Complete button"
                );
                return true;
              }

              // Single-stage: Show when stage 1 can complete
              return true;
            })() && (
              <div
                className="start-button-container"
                style={{ marginTop: 12, marginBottom: 0 }}
              >
                <Button
                  type="primary"
                  size="middle"
                  icon={<CheckCircleOutlined />}
                  onClick={handleCompleteTournament}
                  loading={isCompleting}
                  className="start-tournament-btn"
                  style={{
                    background: "#10B981",
                    borderColor: "#10B981",
                    height: "36px",
                    fontSize: "14px",
                  }}
                >
                  {isCompleting ? "Completing..." : "Complete Tournament"}
                </Button>
              </div>
            )}

            <div className="stats-list">
              <div className="stat-row">
                <span className="stat-label">
                  MATCHES ({matches.total || 0})
                </span>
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
                  <span className="stat-value">
                    {matches.knockoutSide || 0}
                  </span>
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
