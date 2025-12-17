import {
  ApiOutlined,
  CheckCircleOutlined,
  DisconnectOutlined,
  FilterOutlined,
  ProjectOutlined,
  ReloadOutlined,
  RollbackOutlined,
  TrophyOutlined,
} from "@ant-design/icons";
import {
  Alert,
  Badge,
  Button,
  message,
  Modal,
  Radio,
  Select,
  Space,
  Spin,
  Tabs,
  Typography,
} from "antd";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ViewBracket from "../../../components/Bracket/ViewBracket";
import { useAuth } from "../../../contexts/AuthContext";
import { useTournamentHub } from "../../../hooks/useTournamentHub";
import tournamentService from "../../../services/tournamentService";
import MatchDetailModal from "./MatchDetailModal";
import StageCompletionModal from "./StageCompletionModal";
import { showBracketResetConfirm } from "./TournamentActions";
import "./viewerBracket.css";

const { Text } = Typography;
const { Option } = Select;

const ViewerBracket = ({ tournament, tournamentId, onBracketChange }) => {
  const { token } = useAuth();
  const [bracketData, setBracketData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedStage, setSelectedStage] = useState(0);
  const [filterMode, setFilterMode] = useState("all"); // all, winners, losers, draw
  const [selectedMatch, setSelectedMatch] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [stageModalVisible, setStageModalVisible] = useState(false);
  const [selectedStageNo, setSelectedStageNo] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("bracket");
  const [advanceNoticeVisible, setAdvanceNoticeVisible] = useState(false);
  const [editingBlocked, setEditingBlocked] = useState(false);
  const [canCompleteShown, setCanCompleteShown] = useState(false);
  const [fullscreenContainer, setFullscreenContainer] = useState(null);

  // Debounce bracket updates to prevent rapid re-renders
  const bracketUpdateTimeoutRef = useRef(null);

  // Configure Ant Design message API to render into fullscreen container
  useEffect(() => {
    // Destroy all existing messages to ensure they re-render in the new container
    message.destroy();

    if (fullscreenContainer) {
      // When fullscreen is active, render messages into fullscreen container
      message.config({
        getContainer: () => fullscreenContainer,
        top: 24,
        maxCount: 3,
      });
      console.log("📱 Message API configured for fullscreen container");
    } else {
      // When not in fullscreen, reset to default (document.body)
      message.config({
        getContainer: () => document.body,
        top: 24,
        maxCount: 3,
      });
      console.log("📱 Message API configured for body container");
    }
  }, [fullscreenContainer]);

  const effectiveTournamentId = tournamentId || tournament?.id;

  // Helper to clean and validate bracket data
  const cleanBrackets = (brackets) => {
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
  };

  // Handle match updates from SignalR
  const handleMatchUpdated = useCallback(
    async (matchData) => {
      console.log("\ud83d\udd04 Match updated via SignalR:", matchData.id);

      // ✅ CRITICAL FIX: Detect match completion (score reached raceTo)
      // When a match completes, players are assigned to next matches
      // We need to refetch the full bracket to see these assignments
      const isMatchCompleted =
        matchData.scoreP1 === matchData.raceTo ||
        matchData.scoreP2 === matchData.raceTo ||
        matchData.status === "Completed";

      if (isMatchCompleted) {
        console.log(
          "\ud83c\udfc6 Match completed! Refetching bracket to update player assignments..."
        );

        // Trigger full bracket refetch to get winner/loser assignments
        if (effectiveTournamentId) {
          try {
            const data = await tournamentService.getBracket(
              effectiveTournamentId
            );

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

      // Update selected match if it's the one being updated
      setSelectedMatch((prev) => {
        if (prev?.id === matchData.id) {
          return { ...prev, ...matchData };
        }
        return prev;
      });
    },
    [effectiveTournamentId]
  );

  // Handle bracket updates from SignalR
  const handleBracketUpdated = useCallback(
    async (bracketUpdateData) => {
      console.log("📡 Bracket updated event received:", bracketUpdateData);

      // ✅ IMPROVED: Only skip fetch for simple score updates, not for structural changes
      // Match completion (player advancement) is a structural change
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
        return; // Early return - no need to fetch
      }

      // For all structural changes (match completion, stage completion, reset, etc.)
      console.log("🔄 Structural change detected, fetching bracket...");

      // Debounce bracket updates: If multiple updates come in quick succession,
      // only process the last one to avoid excessive re-renders
      if (bracketUpdateTimeoutRef.current) {
        clearTimeout(bracketUpdateTimeoutRef.current);
      }

      bracketUpdateTimeoutRef.current = setTimeout(async () => {
        // Only reload for major changes (stage completion, bracket reset, or unknown changes)
        console.log("🔄 Fetching bracket for structural change...");

        if (effectiveTournamentId) {
          try {
            // Fetch latest bracket data
            const data = await tournamentService.getBracket(
              effectiveTournamentId
            );

            const cleanedData = {
              ...data,
              stages:
                data.stages?.map((stage) => {
                  return {
                    ...stage,
                    brackets: cleanBrackets(stage.brackets || []),
                  };
                }) || [],
            };

            // Smart update: Check if structure changed significantly
            setBracketData((prev) => {
              if (!prev) return cleanedData;

              // If stage count changed, it's a major update (stage completion)
              if (prev.stages?.length !== cleanedData.stages?.length) {
                console.log("🔄 Major bracket change: stage count changed");
                return cleanedData;
              }

              // If canComplete flag changed, update immediately
              const prevCanComplete = prev.stages?.[selectedStage]?.canComplete;
              const newCanComplete =
                cleanedData.stages?.[selectedStage]?.canComplete;
              if (prevCanComplete !== newCanComplete) {
                console.log("🔄 CanComplete flag changed:", newCanComplete);
                return cleanedData;
              }

              const prevMatchCount = prev.stages?.[
                selectedStage
              ]?.brackets?.reduce(
                (count, bracket) =>
                  count +
                    bracket.rounds?.reduce(
                      (rCount, round) => rCount + (round.matches?.length || 0),
                      0
                    ) || 0,
                0
              );
              const newMatchCount = cleanedData.stages?.[
                selectedStage
              ]?.brackets?.reduce(
                (count, bracket) =>
                  count +
                    bracket.rounds?.reduce(
                      (rCount, round) => rCount + (round.matches?.length || 0),
                      0
                    ) || 0,
                0
              );

              if (prevMatchCount !== newMatchCount) {
                console.log("✨ Bracket structure changed: updating");
                return cleanedData;
              }

              // No significant changes detected, keep current state
              console.log(
                "⏭️ No significant bracket changes, keeping current state"
              );
              return prev;
            });
          } catch (err) {
            console.error("Failed to reload bracket:", err);
          }
        }
      }, 300); // 300ms debounce
    },
    [effectiveTournamentId, selectedStage]
  );

  // Connect to SignalR hub
  const { isConnected, isConnecting } = useTournamentHub(
    effectiveTournamentId,
    token,
    {
      autoConnect: !!effectiveTournamentId && !!token,
      onMatchUpdated: handleMatchUpdated,
      onBracketUpdated: handleBracketUpdated,
    }
  );

  // Fetch bracket data
  useEffect(() => {
    if (!effectiveTournamentId) return;

    const fetchBracket = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch full bracket (includes Winners, Losers, and Finals)
        const data = await tournamentService.getBracket(effectiveTournamentId);

        // Clean brackets arrays
        const cleanedData = {
          ...data,
          stages:
            data.stages?.map((stage) => {
              return {
                ...stage,
                brackets: cleanBrackets(stage.brackets || []),
              };
            }) || [],
        };

        // Validate data structure
        if (!cleanedData.stages || cleanedData.stages.length === 0) {
          throw new Error("No valid stages found in bracket data");
        }

        setBracketData(cleanedData);
      } catch (err) {
        console.error("Error loading bracket:", err);
        setError(err.message || "Failed to load bracket");
      } finally {
        setLoading(false);
      }
    };

    fetchBracket();

    // Cleanup: Clear any pending bracket update timeout
    return () => {
      if (bracketUpdateTimeoutRef.current) {
        clearTimeout(bracketUpdateTimeoutRef.current);
      }
    };
  }, [effectiveTournamentId]);

  // Transform API data to ViewBracket format (hooks must be called before any early return)
  const transformedPlayers = useMemo(() => {
    if (!bracketData?.stages?.[selectedStage]) return [];

    const stage = bracketData.stages[selectedStage];
    const players = new Map();

    // Extract players from all brackets and rounds
    stage.brackets?.forEach((bracket) => {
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
  }, [bracketData, selectedStage]);

  // Get current stage info
  const currentStage = useMemo(() => {
    return bracketData?.stages?.[selectedStage];
  }, [bracketData, selectedStage]);

  // Determine bracket mode
  const bracketMode = useMemo(() => {
    if (!currentStage) return "single";
    return currentStage.type?.toLowerCase().includes("double")
      ? "double"
      : "single";
  }, [currentStage]);

  // Show advance-notice modal and block editing when current stage becomes completable
  // Only show once per stage to avoid repetitive popups
  useEffect(() => {
    if (!bracketData || !bracketData.isMultiStage) return;
    const cs = bracketData.stages?.[selectedStage];

    // Check if there's a next stage to advance to
    // In multi-stage: stage 2 doesn't exist until stage 1 is completed
    // So check if current stage has advanceCount > 0 (will create next stage)
    const hasNextStage = cs?.advanceCount && cs.advanceCount > 0;

    // Only show modal if:
    // 1. Stage can be completed
    // 2. Modal hasn't been shown yet for this stage
    // 3. Stage is not already completed
    // 4. There is actually a next stage to advance to (advanceCount > 0)
    if (
      cs?.canComplete &&
      !canCompleteShown &&
      cs?.status !== "Completed" &&
      hasNextStage
    ) {
      setAdvanceNoticeVisible(true);
      setEditingBlocked(true);
      setCanCompleteShown(true); // Mark as shown
    }
  }, [bracketData, selectedStage, canCompleteShown]);

  // Reset canCompleteShown when switching stages
  useEffect(() => {
    setCanCompleteShown(false);
    setEditingBlocked(false);
  }, [selectedStage]);

  // Callback to receive fullscreen container from ViewBracket
  const handleFullscreenChange = useCallback((container) => {
    setFullscreenContainer(container);
  }, []);

  // Filter brackets based on filter mode
  const filteredBrackets = useMemo(() => {
    if (!currentStage?.brackets) return null;

    switch (filterMode) {
      case "winners":
        return currentStage.brackets.filter((b) => b.bracketSide === "Winners");
      case "losers":
        return currentStage.brackets.filter((b) => b.bracketSide === "Losers");
      case "draw":
        // Assuming first round is draw round
        return currentStage.brackets.map((bracket) => ({
          ...bracket,
          rounds: bracket.rounds?.slice(0, 1) || [],
        }));
      case "all":
      default:
        return currentStage.brackets;
    }
  }, [currentStage, filterMode]);

  // Get correct raceTo value based on bracket type and tournament settings
  const getRaceToForMatch = (match) => {
    if (!tournament) return 7; // Fallback

    const bracketSide = match?.bracket || match?.bracketSide || "Winners";

    // Check if it's a Finals match
    if (
      bracketSide === "Finals" ||
      bracketSide.toLowerCase().includes("final")
    ) {
      return tournament.finalsRaceTo || tournament.winnersRaceTo || 7;
    }

    // Winners bracket
    if (bracketSide === "Winners") {
      return tournament.winnersRaceTo || 7;
    }

    // Losers bracket
    if (bracketSide === "Losers") {
      return tournament.losersRaceTo || tournament.winnersRaceTo || 7;
    }

    // Default to winners raceTo
    return tournament.winnersRaceTo || 7;
  };

  // Handle match click
  const handleMatchClick = (match) => {
    // Block editing if the advance-notice is active
    if (editingBlocked) {
      setAdvanceNoticeVisible(true);
      return;
    }

    // Prevent editing matches in a completed stage
    const matchStage = bracketData?.stages?.find(
      (s) => s.stageNo === match?.stageNo
    );
    if (matchStage?.status === "Completed") {
      message.info("Stage has been completed and cannot be edited.");
      return;
    }

    // Ensure match has required properties
    const normalizedMatch = {
      id: match?.id || match?.matchId,
      roundNo: match?.roundNo ?? 0,
      positionInRound: match?.positionInRound ?? 0,
      bracket: match?.bracket || match?.bracketSide || "Winners",
      status: match?.status || "NotStarted",
      player1: match?.player1 || { name: "TBD" },
      player2: match?.player2 || { name: "TBD" },
      scoreP1: match?.scoreP1 || match?.player1Score || 0,
      scoreP2: match?.scoreP2 || match?.player2Score || 0,
      winner: match?.winner,
      isBye: match?.isBye || false,
      tableId: match?.tableId || match?.tableNo,
      tableLabel:
        match?.tableLabel || (match?.tableNo ? `Table ${match.tableNo}` : null),
      scheduledUtc: match?.scheduledUtc,
      scheduledDisplay: match?.scheduledDisplay || match?.scheduledUtc,
      nextWinnerMatchId: match?.nextWinnerMatchId || match?.nextMatchId,
      nextLoserMatchId: match?.nextLoserMatchId,
      raceTo: match?.raceTo || getRaceToForMatch(match),
    };

    setSelectedMatch(normalizedMatch);
    setModalVisible(true);
  };

  // Handle refresh
  const handleRefresh = async () => {
    if (!effectiveTournamentId) return;
    try {
      setLoading(true);

      // Fetch full bracket (includes Winners, Losers, and Finals)
      const data = await tournamentService.getBracket(effectiveTournamentId);

      // Clean brackets arrays
      const cleanedData = {
        ...data,
        stages:
          data.stages?.map((stage) => {
            return {
              ...stage,
              brackets: cleanBrackets(stage.brackets || []),
            };
          }) || [],
      };

      setBracketData(cleanedData);
    } catch (err) {
      console.error("Error refreshing bracket:", err);
    } finally {
      setLoading(false);
    }
  };

  // Handle match update from modal
  const handleMatchUpdate = async (updatedMatch) => {
    // Close modal immediately for better UX
    setModalVisible(false);

    // Optimistic update: Update local state immediately
    if (updatedMatch && updatedMatch.id) {
      setBracketData((prev) => {
        if (!prev) return prev;

        // Deep clone to avoid mutation
        const updated = JSON.parse(JSON.stringify(prev));

        // Find and update the match in stages
        updated.stages?.forEach((stage) => {
          stage.brackets?.forEach((bracket) => {
            bracket.rounds?.forEach((round) => {
              const matchIndex = round.matches?.findIndex(
                (m) => m.id === updatedMatch.id
              );
              if (matchIndex !== -1) {
                round.matches[matchIndex] = {
                  ...round.matches[matchIndex],
                  ...updatedMatch,
                };
              }
            });
          });
        });

        return updated;
      });

      // Fallback: If SignalR doesn't update within 3 seconds, refresh manually
      // This ensures sync even if SignalR connection is unstable
      const timeoutId = setTimeout(async () => {
        if (!isConnected) {
          console.warn(
            "⚠️ SignalR not connected, refreshing bracket as fallback"
          );
          await handleRefresh();
        }
      }, 3000);

      // Clear timeout if component unmounts
      return () => clearTimeout(timeoutId);
    }

    // SignalR will broadcast matchUpdated event to sync with other clients
    // handleMatchUpdated callback will verify and update if needed
  };

  // Handle stage completion
  const handleCompleteStage = () => {
    if (currentStage) {
      setSelectedStageNo(currentStage.stageNo);
      setStageModalVisible(true);
    }
  };

  const handleStageCompleted = () => {
    setStageModalVisible(false);
    message.success(
      `Stage ${selectedStageNo} completed successfully. You can now proceed to Stage ${
        selectedStageNo + 1
      }.`
    );
    handleRefresh();
    // Clear temporary editing block after refresh (completed stage will be non-editable by status)
    setEditingBlocked(false);
    setCanCompleteShown(false); // Reset for next stage

    // Notify parent to refresh tournament data (status summary)
    if (onBracketChange) {
      onBracketChange();
    }
  };

  // Handle bracket reset
  const handleResetBracket = async () => {
    showBracketResetConfirm(tournament?.name || "this tournament", async () => {
      try {
        setActionLoading(true);
        await tournamentService.resetBracket(effectiveTournamentId);
        message.success("Bracket reset successfully!");

        // Notify parent to refresh tournament data
        if (onBracketChange) {
          await onBracketChange();
        }

        // Reload page to ensure clean state
        window.location.reload();
      } catch (error) {
        console.error("Error resetting bracket:", error);
        message.error(
          error.response?.data?.message || "Failed to reset bracket"
        );
      } finally {
        setActionLoading(false);
      }
    });
  };

  // Conditional rendering based on loading/error/no data states
  if (loading) {
    return (
      <div className="viewer-bracket viewer-bracket--loading">
        <Spin size="large" tip="Loading bracket..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="viewer-bracket">
        <Alert
          message="Error Loading Bracket"
          description="Bracket didn't exist or there was an error loading it."
          type="error"
          showIcon
          action={
            <Button icon={<ReloadOutlined />} onClick={handleRefresh}>
              Retry
            </Button>
          }
        />
      </div>
    );
  }

  if (!bracketData) {
    return (
      <div className="viewer-bracket">
        <Alert
          message="No Bracket Data"
          description="This tournament doesn't have a bracket yet."
          type="info"
          showIcon
        />
      </div>
    );
  }

  return (
    <div className="viewer-bracket">
      {/* Tabs for Bracket and Status */}
      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        items={[
          {
            key: "bracket",
            label: (
              <Space>
                <ProjectOutlined />
                Bracket
              </Space>
            ),
            children: (
              <>
                {/* Header with filters */}
                <div className="viewer-bracket__header">
                  <Space
                    size={16}
                    wrap
                    style={{ justifyContent: "space-between", width: "100%" }}
                  >
                    <Space size={16} wrap>
                      {/* Connection status */}
                      <Badge
                        status={
                          isConnected
                            ? "success"
                            : isConnecting
                            ? "processing"
                            : "default"
                        }
                        text={
                          <Space size={4}>
                            {isConnected ? (
                              <ApiOutlined />
                            ) : (
                              <DisconnectOutlined />
                            )}
                            <Text type="secondary" style={{ fontSize: 12 }}>
                              {isConnected
                                ? "Live"
                                : isConnecting
                                ? "Connecting..."
                                : "Offline"}
                            </Text>
                          </Space>
                        }
                      />

                      {/* Stage selector (if multi-stage) */}
                      {bracketData.isMultiStage &&
                        bracketData.stages?.length > 1 && (
                          <Select
                            value={selectedStage}
                            onChange={setSelectedStage}
                            style={{ minWidth: 150 }}
                          >
                            {bracketData.stages.map((stage, idx) => (
                              <Option key={idx} value={idx}>
                                <Space>
                                  <TrophyOutlined />
                                  Stage{stage.stageNo}
                                </Space>
                              </Option>
                            ))}
                          </Select>
                        )}

                      {/* Filter mode */}
                      {bracketMode === "double" && (
                        <Radio.Group
                          value={filterMode}
                          onChange={(e) => setFilterMode(e.target.value)}
                          buttonStyle="solid"
                        >
                          <Radio.Button value="all">
                            <Space>
                              <FilterOutlined />
                              Show All
                            </Space>
                          </Radio.Button>
                          <Radio.Button value="winners">
                            Winners Side
                          </Radio.Button>
                          <Radio.Button value="losers">
                            Losers Side
                          </Radio.Button>
                        </Radio.Group>
                      )}

                      {/* Refresh button */}
                      <Button icon={<ReloadOutlined />} onClick={handleRefresh}>
                        Refresh
                      </Button>
                    </Space>

                    {/* Action buttons */}
                    <Space size={8}>
                      {/* 
                        Complete Stage Button:
                        - Only shown in multi-stage tournaments
                        - Visibility controlled by BE's canComplete flag
                        - BE logic: 
                          * Multi-stage: survivors.Count == targetAdvance
                          * Single stage: all matches completed
                        - Do NOT calculate canComplete in FE
                        - Only show if there's a next stage to advance to (advanceCount > 0)
                      */}
                      {bracketData.isMultiStage &&
                        currentStage?.canComplete &&
                        currentStage?.advanceCount > 0 && (
                          <Button
                            type="primary"
                            icon={<CheckCircleOutlined />}
                            onClick={handleCompleteStage}
                            disabled={!currentStage || actionLoading}
                          >
                            Go to Stage {(currentStage?.stageNo || 0) + 1}
                          </Button>
                        )}
                      <Button
                        danger
                        icon={<RollbackOutlined />}
                        onClick={handleResetBracket}
                        loading={actionLoading}
                      >
                        Reset Bracket
                      </Button>
                    </Space>
                  </Space>

                  {/* Stage info */}
                  {currentStage && (
                    <Space size={8} style={{ marginTop: 8 }}>
                      <Text type="secondary">Type: {currentStage.type}</Text>
                      <Text type="secondary">•</Text>
                      <Text type="secondary">
                        Bracket Size: {currentStage.bracketSize}
                      </Text>
                      <Text type="secondary">•</Text>
                      <Text type="secondary">
                        Ordering: {currentStage.ordering}
                      </Text>
                    </Space>
                  )}
                </div>

                {/* Bracket content */}
                <div
                  className="viewer-bracket__content"
                  data-filter-mode={filterMode}
                  id="bracket-container" // Add ID for modal container
                >
                  {filteredBrackets && filteredBrackets.length > 0 ? (
                    <ViewBracket
                      mode={bracketMode}
                      players={transformedPlayers}
                      seedMethod={
                        currentStage.ordering?.toLowerCase() || "random"
                      }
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
                      onFullscreenChange={handleFullscreenChange}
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
              </>
            ),
          },
        ]}
      />

      {/* Match detail modal */}
      <MatchDetailModal
        visible={modalVisible}
        match={selectedMatch}
        tournament={tournament}
        onClose={() => {
          setModalVisible(false);
          setSelectedMatch(null);
        }}
        onUpdate={handleMatchUpdate}
        getContainer={
          fullscreenContainer ? () => fullscreenContainer : undefined
        }
        style={{ zIndex: fullscreenContainer ? 9999 : undefined }}
      />

      {/* Stage completion modal */}
      <StageCompletionModal
        visible={stageModalVisible}
        tournamentId={effectiveTournamentId}
        stageNo={selectedStageNo}
        onClose={() => setStageModalVisible(false)}
        onComplete={handleStageCompleted}
        getContainer={
          fullscreenContainer ? () => fullscreenContainer : undefined
        }
        style={{ zIndex: fullscreenContainer ? 9999 : undefined }}
      />
      {/* Advance-notice modal: shown when a multi-stage stage becomes completable */}
      <Modal
        title={
          currentStage
            ? `Stage ${currentStage.stageNo} Ready to Advance to Stage ${
                currentStage.stageNo + 1
              }`
            : "Advance Stage"
        }
        open={advanceNoticeVisible}
        onCancel={() => {
          setAdvanceNoticeVisible(false);
          setEditingBlocked(false);
        }}
        footer={[
          <Button
            key="later"
            onClick={() => {
              setAdvanceNoticeVisible(false);
              setEditingBlocked(false);
            }}
          >
            Later
          </Button>,
          <Button
            key="go"
            type="primary"
            onClick={() => {
              setAdvanceNoticeVisible(false);
              // Keep editing blocked until stage is actually completed by the modal flow
              handleCompleteStage();
            }}
          >
            Go to Stage {(currentStage?.stageNo || 0) + 1}
          </Button>,
        ]}
      >
        <p>
          Stage {currentStage?.stageNo} has been completed and is ready to
          advance to Stage {(currentStage?.stageNo || 0) + 1}. While this
          notification is displayed, score editing will be blocked until you
          make a decision.
        </p>
      </Modal>
    </div>
  );
};

export default ViewerBracket;
