import React, { useMemo, useEffect } from "react";
import {
  Alert,
  Button,
  Card,
  Col,
  List,
  Row,
  Space,
  Tag,
  Typography,
  Empty,
} from "antd";
import { UserOutlined, CloseCircleOutlined } from "@ant-design/icons";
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
  const isSeededOrdering =
    currentTournamentData?.bracketOrdering === "Seeded" ||
    currentTournamentData?.stage1Ordering === "Seeded";

  // Transform bracket preview data to ViewBracket API format
  // This converts preview API format to viewer API format so ViewBracket can render it
  const transformedApiData = useMemo(() => {
    if (!bracketData?.stage1?.rounds) return null;

    // Map manual assignments to player lookup
    const playerLookup = {};
    manualAssignments.forEach((assignment) => {
      const player = tournamentPlayers.find((p) => p.id === assignment.tpId);
      if (player) {
        playerLookup[assignment.slotPosition] = player;
      }
    });

    console.log("🔍 Step 4 - Player Lookup:", {
      manualAssignmentsCount: manualAssignments.length,
      playerLookupKeys: Object.keys(playerLookup).sort((a, b) => a - b),
      playerLookup: Object.entries(playerLookup).map(([slot, player]) => ({
        slot: parseInt(slot),
        player: player.displayName,
      })),
    });

    // Convert preview rounds to viewer brackets format
    const convertRounds = (rounds, bracketName) => {
      return rounds.map((round, roundIndex) => ({
        id: round.id || roundIndex,
        roundNo: roundIndex, // Use roundNo for bracketHelpers compatibility
        number: round.number || roundIndex + 1,
        matches: round.matches.map((match, matchIndex) => {
          // If we have manual assignments, use them; otherwise use preview data
          let p1Data, p2Data;

          if (manualAssignments.length > 0 && roundIndex === 0) {
            // First round: use manual assignments
            // positionInRound from API is 1-based, convert to 0-based
            const matchPos =
              match.positionInRound !== undefined
                ? match.positionInRound - 1
                : matchIndex;
            const slot1 = matchPos * 2;
            const slot2 = slot1 + 1;

            const player1 = playerLookup[slot1];
            const player2 = playerLookup[slot2];

            p1Data = player1
              ? {
                  name: player1.displayName,
                  seed: slot1 + 1,
                  country: player1.country,
                  fargoRating: player1.fargoRating,
                }
              : { name: "TBD" };

            p2Data = player2
              ? {
                  name: player2.displayName,
                  seed: slot2 + 1,
                  country: player2.country,
                  fargoRating: player2.fargoRating,
                }
              : { name: "TBD" };
          } else {
            // Later rounds or no manual assignments: use preview data
            p1Data = {
              name: match.p1Name || "TBD",
              seed: match.p1Seed,
              country: match.p1Country,
              fargoRating: match.p1FargoRating,
            };

            p2Data = {
              name: match.p2Name || "TBD",
              seed: match.p2Seed,
              country: match.p2Country,
              fargoRating: match.p2FargoRating,
            };
          }

          // Create consistent match ID and domId
          const matchId =
            match.id || `${bracketName}-r${roundIndex}-m${matchIndex}`;
          const domId = `match-${matchId}`;

          // Calculate nextWinnerMatchId for connector lines
          let nextWinnerMatchId = null;
          let nextMatchDomId = null;
          if (roundIndex < rounds.length - 1) {
            // Not the last round, so there's a next round
            const nextMatchIndex = Math.floor(matchIndex / 2);
            nextWinnerMatchId =
              match.nextWinnerMatchId ||
              match.nextMatchId ||
              `${bracketName}-r${roundIndex + 1}-m${nextMatchIndex}`;
            nextMatchDomId = `match-${nextWinnerMatchId}`;
          }

          return {
            id: matchId,
            domId: domId,
            bracket: bracketName,
            roundNumber: roundIndex + 1,
            roundNo: roundIndex,
            positionInRound: match.positionInRound || matchIndex,
            nextMatchId: nextWinnerMatchId,
            nextWinnerMatchId: nextWinnerMatchId,
            nextWinnerDomId: nextMatchDomId,
            nextLoserMatchId: match.nextLoserMatchId,
            scheduledTime: match.scheduledTime,
            status: match.status || "NotStarted",
            participants: [
              {
                id: `${matchId}-p1`,
                name: p1Data.name,
                isWinner: false,
                resultText: "0",
                seed: p1Data.seed,
                country: p1Data.country,
                fargoRating: p1Data.fargoRating,
              },
              {
                id: `${matchId}-p2`,
                name: p2Data.name,
                isWinner: false,
                resultText: "0",
                seed: p2Data.seed,
                country: p2Data.country,
                fargoRating: p2Data.fargoRating,
              },
            ],
          };
        }),
      }));
    };

    // Build brackets array (mimicking viewer API structure)
    const brackets = [];

    if (bracketData.stage1?.rounds) {
      brackets.push({
        id: "winners-bracket",
        name: "Winners",
        bracket: "Winners",
        bracketSide: "Winners",
        type: bracketData.stage1.type || "SingleElimination",
        rounds: convertRounds(bracketData.stage1.rounds, "Winners"),
      });
    }

    if (bracketData.stage1?.type?.toLowerCase().includes("double")) {
      brackets.push({
        id: "losers-bracket",
        name: "Losers",
        bracket: "Losers",
        bracketSide: "Losers",
        type: "SingleElimination",
        rounds: [],
      });
    }

    return {
      stage: {
        id: bracketData.stage1?.id || 1,
        name: "Stage 1",
        brackets: brackets,
      },
      brackets: brackets,
    };
  }, [bracketData, manualAssignments, tournamentPlayers]);

  // Monitor API data changes for debugging
  useEffect(() => {
    if (transformedApiData?.brackets?.[0]?.rounds?.[0]) {
      const firstRound = transformedApiData.brackets[0].rounds[0];
      console.log("🔍 Step 4 - First Round Analysis:");
      console.log(
        "Total Rounds:",
        transformedApiData.brackets[0].rounds.length
      );
      console.log("First Round Matches Count:", firstRound.matches.length);
      console.log("All Matches:");
      firstRound.matches.forEach((m, idx) => {
        console.log(`  Match ${idx}:`, {
          id: m.id,
          positionInRound: m.positionInRound,
          p1: m.participants[0]?.name,
          p2: m.participants[1]?.name,
        });
      });
    }
  }, [transformedApiData]);

  // Calculate available players (not yet assigned)
  const availablePlayers = useMemo(() => {
    const assignedPlayerIds = manualAssignments.map((a) => a.tpId);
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
      bracketData?.stage1?.totalRounds || Math.log2(calculatedBracketSize) || 2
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
            <Alert
              message={
                bracketGenerationMode === "empty"
                  ? "Manual Assignment Mode"
                  : isSeededOrdering
                  ? "Seeded Bracket Generated"
                  : "Random Bracket Generated"
              }
              description={
                <Space direction="vertical" size={4}>
                  <Text>
                    {bracketGenerationMode === "empty"
                      ? "Drag players from the left panel to assign them to bracket slots."
                      : isSeededOrdering
                      ? "Players are arranged by seed values (deterministic order). You can drag-drop from the left panel to modify assignments."
                      : "Players have been randomly shuffled. You can drag-drop from the left panel to modify assignments."}
                  </Text>
                  <Text type="secondary">
                    • Drag players to <strong>FIRST ROUND</strong> slots (marked
                    with green dot)
                  </Text>
                  <Text type="secondary">
                    • Later rounds and losers bracket are auto-filled
                  </Text>
                  <Text type="secondary">
                    Bracket Size: {calculatedBracketSize} players | Total
                    Rounds: {totalRounds}
                  </Text>
                </Space>
              }
              type="info"
              showIcon
            />

            <Card
              size="small"
              title="Bracket Structure"
              extra={
                <Space>
                  <Tag color="processing">
                    {manualAssignments.filter((a) => a.tpId).length}/
                    {calculatedBracketSize} Assigned
                  </Tag>
                  <Tag color="blue">
                    API Data: {transformedApiData ? "Ready" : "Loading"}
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
                    key={`bracket-${manualAssignments.length}-${
                      transformedApiData ? "with-data" : "no-data"
                    }`}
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
