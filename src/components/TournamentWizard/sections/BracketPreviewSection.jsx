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
import {
  ReloadOutlined,
  UserOutlined,
  CloseCircleOutlined,
} from "@ant-design/icons";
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
  playersForBracket,
  bracketMode,
  currentTournamentData,
  tournamentPlayers = [],
  bracketGenerationMode,
  manualAssignments = [],
  onAssignPlayer,
  onRemoveAssignment,
  onRegenerateRandom,
  isRegenerating,
}) => {
  // Add useEffect to monitor changes
  useEffect(() => {
    console.log(" BracketPreviewSection Props Changed:", {
      bracketGenerationMode,
      manualAssignmentsCount: manualAssignments.length,
      manualAssignments,
      tournamentPlayersCount: tournamentPlayers.length,
    });
  }, [bracketGenerationMode, manualAssignments, tournamentPlayers]);

  // Transform preview data to ViewBracket format
  const transformedPlayers = useMemo(() => {
    console.log("Transforming players - START:", {
      mode: bracketGenerationMode,
      assignmentsCount: manualAssignments.length,
      assignments: manualAssignments,
      tournamentPlayers: tournamentPlayers.map((p) => ({
        id: p.id,
        name: p.displayName,
      })),
    });

    if (bracketGenerationMode === "empty") {
      // For manual mode, create players from manual assignments
      const players = manualAssignments
        .map((assignment) => {
          const player = tournamentPlayers.find(
            (p) => p.id === assignment.tpId
          );

          if (!player) {
            console.warn("⚠️ Player not found for assignment:", assignment);
            return null;
          }

          const transformedPlayer = {
            id: player.id,
            name: player.displayName,
            seed: assignment.slotPosition + 1, // Use slot position as seed
            country: player.country || null,
          };

          console.log(
            "Creating player for slot",
            assignment.slotPosition,
            ":",
            transformedPlayer
          );

          return transformedPlayer;
        })
        .filter(Boolean);

      console.log("Transformed players - END:", players);
      return players;
    }

    // For random mode, extract from bracket preview data
    if (!bracketData?.stage1?.rounds?.[0]?.matches) {
      console.log("No bracket data for random mode");
      return [];
    }

    const players = [];
    const addedPlayers = new Set();

    bracketData.stage1.rounds[0].matches.forEach((match) => {
      if (
        match.p1Name &&
        match.p1Name !== "TBD" &&
        !addedPlayers.has(match.p1Name)
      ) {
        players.push({
          id: match.p1Seed || `p${players.length + 1}`,
          name: match.p1Name,
          seed: match.p1Seed,
          country: match.p1Country,
          fargoRating: match.p1FargoRating,
        });
        addedPlayers.add(match.p1Name);
      }

      if (
        match.p2Name &&
        match.p2Name !== "TBD" &&
        !addedPlayers.has(match.p2Name)
      ) {
        players.push({
          id: match.p2Seed || `p${players.length + 1}`,
          name: match.p2Name,
          seed: match.p2Seed,
          country: match.p2Country,
          fargoRating: match.p2FargoRating,
        });
        addedPlayers.add(match.p2Name);
      }
    });

    console.log("Random mode players:", players);
    return players;
  }, [
    bracketData,
    bracketGenerationMode,
    manualAssignments,
    tournamentPlayers,
  ]);

  // Monitor transformedPlayers changes
  useEffect(() => {
    console.log("transformedPlayers updated:", transformedPlayers);
  }, [transformedPlayers]);

  // Calculate available players (not yet assigned)
  const availablePlayers = useMemo(() => {
    if (bracketGenerationMode !== "empty") return [];

    const assignedPlayerIds = manualAssignments.map((a) => a.tpId);
    return tournamentPlayers.filter((p) => !assignedPlayerIds.includes(p.id));
  }, [tournamentPlayers, manualAssignments, bracketGenerationMode]);

  // Calculate bracket size for empty mode
  const calculatedBracketSize = useMemo(() => {
    if (bracketGenerationMode === "empty") {
      // Use tournament's bracket size estimate or player count
      const totalPlayers =
        currentTournamentData?.totalPlayers ||
        currentTournamentData?.bracketSizeEstimate ||
        tournamentPlayers.length ||
        4; // Minimum 4

      // Ensure at least 2 players
      const validPlayerCount = Math.max(2, totalPlayers);

      // Round up to next power of 2
      const powerOf2 = Math.pow(2, Math.ceil(Math.log2(validPlayerCount)));

      // Ensure minimum of 4 for a valid bracket
      const finalSize = Math.max(4, powerOf2);

      console.log("Calculated bracket size:", {
        totalPlayers,
        validPlayerCount,
        powerOf2,
        finalSize,
      });

      return finalSize;
    }

    const size = bracketData?.stage1?.bracketSize || 8;
    return Math.max(4, size); // Ensure minimum of 4
  }, [
    bracketGenerationMode,
    currentTournamentData,
    tournamentPlayers,
    bracketData,
  ]);

  // Calculate dynamic height for ViewBracket based on number of rounds
  const totalRounds = useMemo(() => {
    if (bracketGenerationMode === "empty") {
      const rounds = Math.log2(calculatedBracketSize);
      return Number.isFinite(rounds) && rounds > 0 ? rounds : 2;
    }
    return bracketData?.stage1?.totalRounds || 2;
  }, [bracketGenerationMode, calculatedBracketSize, bracketData]);

  const bracketHeight = Math.max(500, totalRounds * 150);

  // Determine bracket mode from data
  const effectiveBracketMode = useMemo(() => {
    if (bracketMode) return bracketMode;

    const type =
      bracketData?.stage1?.type ||
      currentTournamentData?.bracketType ||
      "SingleElimination";

    return type.toLowerCase().includes("double") ? "double" : "single";
  }, [bracketData, currentTournamentData, bracketMode]);

  // Check for no data
  if (!bracketData && bracketGenerationMode !== "empty") {
    return (
      <Alert
        message="No Bracket Data"
        description="Unable to generate bracket preview."
        type="warning"
        showIcon
      />
    );
  }

  return (
    <DndProvider backend={HTML5Backend}>
      <Row gutter={16}>
        {/* Player List Panel */}
        {bracketGenerationMode === "empty" && (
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

              {/* Assigned Players Count */}
              {manualAssignments.length > 0 && (
                <Card
                  size="small"
                  title="Assigned"
                  style={{ marginTop: 16 }}
                  bodyStyle={{ padding: 8 }}
                >
                  <Space
                    direction="vertical"
                    size={4}
                    style={{ width: "100%" }}
                  >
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

              {/* Tournament Info */}
              <Card
                size="small"
                title="Tournament Info"
                style={{ marginTop: 16 }}
                bodyStyle={{ padding: 8 }}
              >
                <Space direction="vertical" size={4} style={{ width: "100%" }}>
                  <Text type="secondary">
                    Total Players: {tournamentPlayers.length}
                  </Text>
                  <Text type="secondary">
                    Bracket Size: {calculatedBracketSize}
                  </Text>
                  <Text type="secondary">
                    Assigned: {manualAssignments.length}/{calculatedBracketSize}
                  </Text>
                </Space>
              </Card>
            </Card>
          </Col>
        )}

        {/* Bracket Visualization */}
        <Col
          xs={24}
          lg={bracketGenerationMode === "empty" ? 18 : 24}
          order={{ xs: 1, lg: 2 }}
        >
          <Space direction="vertical" size={16} style={{ width: "100%" }}>
            {/* Regenerate Button for Random Mode */}
            {bracketGenerationMode === "random" && (
              <Card size="small">
                <Space
                  style={{ width: "100%", justifyContent: "space-between" }}
                >
                  <Text>
                    <strong>Random Bracket Generated</strong> - Not satisfied?
                  </Text>
                  <Button
                    icon={<ReloadOutlined />}
                    onClick={onRegenerateRandom}
                    loading={isRegenerating}
                  >
                    Regenerate
                  </Button>
                </Space>
              </Card>
            )}

            {/* Manual Mode Instructions */}
            {bracketGenerationMode === "empty" && (
              <Alert
                message="Manual Assignment Mode"
                description={
                  <Space direction="vertical" size={4}>
                    <Text>
                      ← Drag players from the left panel and drop them onto
                      <strong> FIRST ROUND </strong>
                      bracket slots (top or bottom half of each match)
                    </Text>
                    <Text type="secondary">
                      • Only first round matches (marked with green dot) accept
                      drops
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
            )}

            {/* Bracket Visualization */}
            <Card
              size="small"
              title="Bracket Structure"
              extra={
                bracketGenerationMode === "empty" && (
                  <Space>
                    <Tag color="processing">
                      {manualAssignments.length}/{calculatedBracketSize}{" "}
                      Assigned
                    </Tag>
                    <Tag color="blue">Players: {transformedPlayers.length}</Tag>
                  </Space>
                )
              }
              bodyStyle={{
                padding: 16,
                minHeight: bracketHeight,
                overflow: "auto",
              }}
            >
              {calculatedBracketSize >= 2 ? (
                <>
                  <ViewBracket
                    key={`bracket-${manualAssignments.length}-${transformedPlayers.length}`} // Force re-render on changes
                    mode={effectiveBracketMode}
                    players={transformedPlayers}
                    seedMethod={
                      bracketData?.stage1?.ordering?.toLowerCase() || "random"
                    }
                    doubleFinals={effectiveBracketMode === "double"}
                    bracketSize={calculatedBracketSize}
                    empty={bracketGenerationMode === "empty"}
                    isInteractive={bracketGenerationMode === "empty"}
                    onAssignPlayer={onAssignPlayer}
                  />
                </>
              ) : (
                <Alert
                  message="Invalid Bracket Size"
                  description={`Cannot generate bracket with size ${calculatedBracketSize}. Need at least 2 players.`}
                  type="error"
                  showIcon
                />
              )}
            </Card>

            {/* Stage 2 Preview (if multi-stage) */}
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
