import { CloseCircleOutlined, UserOutlined } from "@ant-design/icons";
import {
  Alert,
  Button,
  Card,
  Col,
  Empty,
  List,
  Row,
  Space,
  Tag,
  Typography,
} from "antd";
import { useMemo } from "react";
import { DndProvider, useDrag } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import ViewBracket from "../../Bracket/ViewBracket";
import CountryFlag from "../../common/CountryFlag";

const { Text } = Typography;

// Draggable Player Item
const DraggablePlayer = ({ player }) => {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: "PLAYER",
    item: { player },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  }));

  return (
    <div
      ref={drag}
      style={{
        opacity: isDragging ? 0.5 : 1,
        cursor: "move",
        padding: "8px 12px",
        marginBottom: 8,
        border: "1px solid #d9d9d9",
        borderRadius: 4,
        backgroundColor: "#fff",
        transition: "all 0.2s",
        display: "flex",
        alignItems: "center",
        gap: 8,
      }}
    >
      <UserOutlined style={{ color: "#8c8c8c" }} />

      {player.country && (
        <CountryFlag
          countryCode={player.country}
          size="small"
          showTooltip={true}
        />
      )}

      <Text strong style={{ flex: 1 }}>
        {player.displayName}
      </Text>

      {player.seed && <Tag color="blue">Seed {player.seed}</Tag>}
      {player.fargoRating && <Tag color="orange">FR: {player.fargoRating}</Tag>}
    </div>
  );
};

export const BracketPreviewSection = ({
  bracketData,
  bracketMode,
  currentTournamentData,
  tournamentPlayers = [],
  bracketGenerationMode,
  manualAssignments = [],
  onAssignPlayer,
  onRemoveAssignment,
}) => {
  console.log("🔍 BracketPreviewSection - Input Data:", {
    bracketData,
    bracketGenerationMode,
    manualAssignmentsCount: manualAssignments.length,
    tournamentPlayersCount: tournamentPlayers.length,
  });

  // Transform bracket preview data to ViewBracket API format
  const transformedApiData = useMemo(() => {
    console.log("🔄 Transform - Starting transformation...");

    // Check if we have the new API structure
    if (!bracketData?.stage1?.brackets) {
      console.warn("⚠️ Transform - No stage1.brackets found");
      return null;
    }

    const stage1 = bracketData.stage1;

    // Map manual assignments to player lookup
    const playerLookup = {};
    manualAssignments.forEach((assignment) => {
      // Only add to lookup if tpId is valid
      if (assignment.tpId !== null && assignment.tpId !== undefined) {
        const player = tournamentPlayers.find((p) => p.id === assignment.tpId);
        if (player) {
          playerLookup[assignment.slotPosition] = player;
          console.log(
            `🔗 Lookup: slot=${assignment.slotPosition} → tpId=${player.id} (${player.displayName})`
          );
        } else {
          console.warn(
            `⚠️ Lookup: slot=${assignment.slotPosition} → tpId=${assignment.tpId} NOT FOUND`
          );
        }
      }
    });

    console.log("🎯 Transform - Player Lookup:", {
      totalSlots: Object.keys(playerLookup).length,
      playerLookup: Object.entries(playerLookup).map(([slot, player]) => ({
        slot: parseInt(slot),
        name: player.displayName,
      })),
    });

    // Only use manual assignments if there are actual player assignments
    const hasManualAssignments = Object.keys(playerLookup).length > 0;
    const isEmptyMode = bracketGenerationMode === "empty";
    const isManualMode = bracketGenerationMode === "manual";

    console.log("🎮 Transform - Mode:", {
      hasManualAssignments,
      isEmptyMode,
      isManualMode,
      bracketGenerationMode,
    });

    // Convert preview brackets to viewer brackets format
    const convertBrackets = (stageBrackets, stageType) => {
      return stageBrackets.map((bracket) => {
        const bracketSide = bracket.bracketSide || "Winners";

        const rounds = bracket.rounds.map((round, roundIndex) => ({
          id: round.id || roundIndex,
          roundNo: round.roundNo,
          number: roundIndex + 1,
          matches: round.matches.map((match, matchIndex) => {
            let p1Data, p2Data;

            // Determine player data based on mode
            if (
              isManualMode &&
              roundIndex === 0 &&
              (bracketSide === "Winners" || bracketSide === "Knockout")
            ) {
              // Manual mode: Always use manualAssignments (even if empty = show TBD)
              // First round with manual assignments (Winners or Knockout bracket)
              // CRITICAL: positionInRound is 1-based, convert to 0-based for slot calculation
              const matchPos = match.positionInRound
                ? match.positionInRound - 1 // Convert 1-based to 0-based
                : matchIndex;
              const slot1 = matchPos * 2;
              const slot2 = slot1 + 1;

              const player1 = playerLookup[slot1];
              const player2 = playerLookup[slot2];

              console.log(
                `🎲 Match ${
                  match.positionInRound || matchIndex + 1
                }: Slot ${slot1} = ${
                  player1?.displayName || "TBD"
                }, Slot ${slot2} = ${player2?.displayName || "TBD"}`
              );

              p1Data = player1
                ? {
                    tpId: player1.id,
                    name: player1.displayName,
                    seed: player1.seed,
                    country: player1.country,
                    fargoRating: player1.fargoRating,
                  }
                : { name: "TBD" };

              p2Data = player2
                ? {
                    tpId: player2.id,
                    name: player2.displayName,
                    seed: player2.seed,
                    country: player2.country,
                    fargoRating: player2.fargoRating,
                  }
                : { name: "TBD" };
            } else if (isEmptyMode) {
              // Empty mode: show TBD
              p1Data = { name: "TBD" };
              p2Data = { name: "TBD" };
            } else {
              // Use API data (player1/player2 from match)
              p1Data = match.player1
                ? {
                    tpId: match.player1.tpId,
                    name: match.player1.name,
                    seed: match.player1.seed,
                    country: match.player1.country,
                    fargoRating: match.player1.fargoRating,
                  }
                : { name: "TBD" };

              p2Data = match.player2
                ? {
                    tpId: match.player2.tpId,
                    name: match.player2.name,
                    seed: match.player2.seed,
                    country: match.player2.country,
                    fargoRating: match.player2.fargoRating,
                  }
                : { name: "TBD" };
            }

            // Create match ID
            const matchId =
              match.id || `${bracketSide}-r${roundIndex}-m${matchIndex}`;
            const domId = `match-${matchId}`;

            // Calculate next match connections
            let nextWinnerMatchId = match.nextWinnerMatchId;
            let nextMatchDomId = null;

            if (nextWinnerMatchId) {
              nextMatchDomId = `match-${nextWinnerMatchId}`;
            } else if (roundIndex < bracket.rounds.length - 1) {
              const nextMatchIndex = Math.floor(matchIndex / 2);
              nextWinnerMatchId = `${bracketSide}-r${
                roundIndex + 1
              }-m${nextMatchIndex}`;
              nextMatchDomId = `match-${nextWinnerMatchId}`;
            }

            return {
              id: matchId,
              domId: domId,
              bracket: bracketSide,
              bracketSide: bracketSide,
              roundNumber: roundIndex + 1,
              roundNo: roundIndex,
              positionInRound: match.positionInRound || matchIndex,
              nextMatchId: nextWinnerMatchId,
              nextWinnerMatchId: nextWinnerMatchId,
              nextWinnerDomId: nextMatchDomId,
              nextLoserMatchId: match.nextLoserMatchId,
              scheduledTime: match.scheduledUtc,
              scheduledDisplay: match.scheduledDisplay,
              status: match.status || "NotStarted",
              scoreP1: match.scoreP1,
              scoreP2: match.scoreP2,
              raceTo: match.raceTo,
              participants: [
                {
                  id: `${matchId}-p1`,
                  ...p1Data,
                  isWinner: match.winner?.tpId === p1Data.tpId,
                  resultText: match.scoreP1?.toString() || "0",
                },
                {
                  id: `${matchId}-p2`,
                  ...p2Data,
                  isWinner: match.winner?.tpId === p2Data.tpId,
                  resultText: match.scoreP2?.toString() || "0",
                },
              ],
            };
          }),
        }));

        return {
          id: `${bracketSide.toLowerCase()}-bracket`,
          name: bracketSide,
          bracket: bracketSide,
          bracketSide: bracketSide,
          type: stageType || "SingleElimination",
          rounds: rounds,
        };
      });
    };

    const brackets = convertBrackets(stage1.brackets, stage1.type);

    console.log("✅ Transform - Complete:", {
      bracketsCount: brackets.length,
      firstBracketRounds: brackets[0]?.rounds?.length,
      firstRoundMatches: brackets[0]?.rounds?.[0]?.matches?.length,
    });

    return {
      stage: {
        id: stage1.stageId || 1,
        name: "Stage 1",
        brackets: brackets,
      },
      brackets: brackets,
    };
  }, [
    bracketData,
    manualAssignments,
    tournamentPlayers,
    bracketGenerationMode,
  ]);

  const availablePlayers = useMemo(() => {
    // Only count assignments that have a valid tpId
    const assignedPlayerIds = manualAssignments
      .filter((a) => a.tpId !== null && a.tpId !== undefined)
      .map((a) => a.tpId);
    return tournamentPlayers.filter((p) => !assignedPlayerIds.includes(p.id));
  }, [tournamentPlayers, manualAssignments]);

  const calculatedBracketSize = useMemo(() => {
    const size =
      bracketData?.stage1?.bracketSize ||
      currentTournamentData?.bracketSizeEstimate ||
      tournamentPlayers.length ||
      4;
    return Math.max(4, size);
  }, [bracketData, currentTournamentData, tournamentPlayers]);

  const totalRounds = useMemo(() => {
    return (
      bracketData?.stage1?.brackets?.[0]?.rounds?.length ||
      Math.log2(calculatedBracketSize) ||
      2
    );
  }, [bracketData, calculatedBracketSize]);

  const bracketHeight = Math.max(500, totalRounds * 150);

  const effectiveBracketMode = useMemo(() => {
    if (bracketMode) return bracketMode;
    const type =
      bracketData?.stage1?.type ||
      currentTournamentData?.bracketType ||
      "SingleElimination";
    return type.toLowerCase().includes("double") ? "double" : "single";
  }, [bracketData, currentTournamentData, bracketMode]);

  if (
    bracketGenerationMode !== "empty" &&
    !bracketData &&
    manualAssignments.length === 0
  ) {
    return (
      <Alert
        message="Loading Bracket Preview"
        description="Please wait while the bracket is being generated..."
        type="info"
        showIcon
      />
    );
  }

  return (
    <DndProvider backend={HTML5Backend}>
      <Row gutter={16}>
        <Col xs={24} lg={6} order={{ xs: 2, lg: 1 }}>
          <Card
            title="Available Players"
            size="small"
            extra={<Tag color="blue">{availablePlayers.length} left</Tag>}
            style={{ position: "sticky", top: 16 }}
            bodyStyle={{ maxHeight: 600, overflowY: "auto" }}
          >
            {availablePlayers.length > 0 ? (
              <List
                dataSource={availablePlayers}
                renderItem={(player) => (
                  <DraggablePlayer key={player.id} player={player} />
                )}
              />
            ) : tournamentPlayers.length === 0 ? (
              <Empty
                description="No players in tournament"
                image={Empty.PRESENTED_IMAGE_SIMPLE}
              />
            ) : (
              <Empty
                description="All players assigned"
                image={Empty.PRESENTED_IMAGE_SIMPLE}
              />
            )}

            {manualAssignments.length > 0 && (
              <Card
                size="small"
                title="Assigned"
                style={{ marginTop: 16 }}
                bodyStyle={{ padding: 8 }}
              >
                <Space direction="vertical" size={4} style={{ width: "100%" }}>
                  {manualAssignments.map((assignment) => {
                    const player = tournamentPlayers.find(
                      (p) => p.id === assignment.tpId
                    );
                    return player ? (
                      <Space
                        key={assignment.slotPosition}
                        style={{
                          width: "100%",
                          justifyContent: "space-between",
                        }}
                      >
                        <Text>
                          Slot {assignment.slotPosition + 1}:{" "}
                          {player.displayName}
                        </Text>
                        <Button
                          type="text"
                          size="small"
                          danger
                          icon={<CloseCircleOutlined />}
                          onClick={() =>
                            onRemoveAssignment(assignment.slotPosition)
                          }
                        />
                      </Space>
                    ) : null;
                  })}
                </Space>
              </Card>
            )}
          </Card>
        </Col>

        <Col xs={24} lg={18} order={{ xs: 1, lg: 2 }}>
          <Space direction="vertical" size={16} style={{ width: "100%" }}>
            <Card
              size="small"
              title="Bracket Structure"
              extra={
                <Space>
                  <Tag color="processing">
                    {manualAssignments.filter((a) => a.tpId).length}/
                    {calculatedBracketSize} Assigned
                  </Tag>
                </Space>
              }
              style={{
                display: "flex",
                flexDirection: "column",
                height: bracketHeight,
              }}
              bodyStyle={{
                padding: 20,
                overflow: "auto",
                background: "#FAFBFC",
                flex: 1,
                display: "flex",
                flexDirection: "column",
              }}
            >
              {calculatedBracketSize >= 2 ? (
                <div style={{ flex: 1, minHeight: 0 }}>
                  <ViewBracket
                    key={`bracket-${JSON.stringify(manualAssignments)}-${
                      bracketData ? "has-bracket" : "no-bracket"
                    }-${bracketGenerationMode || "default"}`}
                    mode={effectiveBracketMode}
                    apiData={transformedApiData}
                    bracketSize={calculatedBracketSize}
                    isInteractive={true}
                    onAssignPlayer={onAssignPlayer}
                  />
                </div>
              ) : (
                <Alert
                  message="Invalid Bracket Size"
                  description={`Cannot generate bracket with size ${calculatedBracketSize}. Need at least 2 players.`}
                  type="error"
                  showIcon
                />
              )}
            </Card>

            {bracketData?.isMultiStage && bracketData?.stage2 && (
              <Alert
                message="Stage 2 Preview"
                description="Stage 2 bracket will be generated after Stage 1 is completed based on the advancing players."
                type="info"
                showIcon
              />
            )}
          </Space>
        </Col>
      </Row>
    </DndProvider>
  );
};
