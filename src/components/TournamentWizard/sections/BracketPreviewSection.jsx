import React from "react";
import {
  Alert,
  Button,
  Card,
  Col,
  Divider,
  Row,
  Space,
  Tag,
  Typography,
} from "antd";
import { ReloadOutlined } from "@ant-design/icons";
import ViewBracket from "../../Bracket/ViewBracket";

const { Text } = Typography;

export const BracketPreviewSection = ({
  bracketData,
  playersForBracket,
  bracketMode,
  currentTournamentData,
  isGenerating,
  onGenerateBracket,
  showGenerateButton = true,
  bracketCreationMode = null,
  onAssignPlayer,
}) => {
  if (!bracketData) return null;

  // Calculate dynamic height for ViewBracket based on number of rounds
  const totalRounds = bracketData.stage1?.totalRounds || 1;
  const bracketHeight = Math.max(500, totalRounds * 150);

  return (
    <>
      {/* Success message if bracket already generated */}
      {bracketData.hasRounds && (
        <Alert
          message={
            bracketCreationMode === "empty"
              ? "Empty Bracket Created"
              : "Bracket Generated Successfully"
          }
          description={
            bracketCreationMode === "empty"
              ? "The empty bracket structure has been created. Assign players from the left panel."
              : "The tournament bracket has been generated with random player assignments."
          }
          type="success"
          showIcon
          closable
          style={{ marginBottom: 16 }}
        />
      )}

      {/* Validation Errors */}
      {!bracketData.hasRounds && bracketData.validationErrors?.length > 0 && (
        <Alert
          message="Validation Errors"
          description={
            <ul style={{ margin: 0, paddingLeft: 20 }}>
              {bracketData.validationErrors.map((error, index) => (
                <li key={index}>{error}</li>
              ))}
            </ul>
          }
          type="warning"
          showIcon
          closable
          style={{ marginBottom: 16 }}
        />
      )}

      {/* Tournament Info Card */}
      <Card size="small" style={{ marginBottom: 16 }}>
        <Row gutter={[16, 16]}>
          <Col span={24}>
            <Space direction="vertical" size={8} style={{ width: "100%" }}>
              <Space style={{ width: "100%", justifyContent: "space-between" }}>
                <Text strong style={{ fontSize: 16 }}>
                  {bracketData.tournamentName ||
                    currentTournamentData?.name ||
                    "Tournament"}
                </Text>
                {bracketCreationMode && (
                  <Tag
                    color={bracketCreationMode === "empty" ? "blue" : "green"}
                  >
                    {bracketCreationMode === "empty"
                      ? "Empty Bracket"
                      : "Random Bracket"}
                  </Tag>
                )}
              </Space>
              <Space size={16} wrap>
                <Text type="secondary">
                  <strong>Total Players:</strong>{" "}
                  {bracketData.totalPlayers || 0}
                </Text>
                <Text type="secondary">
                  <strong>Type:</strong>{" "}
                  {bracketData.isMultiStage ? "Multi Stage" : "Single Stage"}
                </Text>
                {currentTournamentData?.bracketType && (
                  <Text type="secondary">
                    <strong>Bracket:</strong>{" "}
                    {currentTournamentData.bracketType}
                  </Text>
                )}
                {currentTournamentData?.bracketSizeEstimate && (
                  <Text type="secondary">
                    <strong>Size:</strong>{" "}
                    {currentTournamentData.bracketSizeEstimate} players
                  </Text>
                )}
              </Space>
            </Space>
          </Col>
        </Row>
      </Card>

      {/* Stage 1 Info */}
      {bracketData.stage1 && (
        <Card
          size="small"
          title={
            <Space>
              <span>Stage 1</span>
              <Tag color="blue">{bracketData.stage1.bracketType}</Tag>
            </Space>
          }
          style={{ marginBottom: 16 }}
        >
          <Row gutter={[16, 8]}>
            <Col span={12}>
              <Text type="secondary">Bracket Size: </Text>
              <Text strong>{bracketData.stage1.bracketSize}</Text>
            </Col>
            {bracketData.stage1.totalRounds > 0 && (
              <Col span={12}>
                <Text type="secondary">Total Rounds: </Text>
                <Text strong>{bracketData.stage1.totalRounds}</Text>
              </Col>
            )}
            {bracketData.stage1.totalMatches > 0 && (
              <Col span={12}>
                <Text type="secondary">Total Matches: </Text>
                <Text strong>{bracketData.stage1.totalMatches}</Text>
              </Col>
            )}
            {bracketData.stage1.byeCount > 0 && (
              <Col span={12}>
                <Text type="secondary">Byes: </Text>
                <Text strong>{bracketData.stage1.byeCount}</Text>
              </Col>
            )}
          </Row>

          {bracketData.stage1.players?.length > 0 && (
            <>
              <Divider style={{ margin: "12px 0" }} />
              <Text type="secondary" style={{ fontSize: 12 }}>
                Players in Stage 1: {bracketData.stage1.players.length}
              </Text>
            </>
          )}
        </Card>
      )}

      {/* Stage 2 Info (if multi-stage) */}
      {bracketData.stage2 && (
        <Card
          size="small"
          title={
            <Space>
              <span>Stage 2</span>
              <Tag color="green">{bracketData.stage2.bracketType}</Tag>
            </Space>
          }
          style={{ marginBottom: 16 }}
        >
          <Row gutter={[16, 8]}>
            <Col span={12}>
              <Text type="secondary">Bracket Size: </Text>
              <Text strong>{bracketData.stage2.bracketSize}</Text>
            </Col>
            <Col span={12}>
              <Text type="secondary">Advancing From Stage 1: </Text>
              <Text strong>{bracketData.stage2.advancingFrom}</Text>
            </Col>
            <Col span={12}>
              <Text type="secondary">Total Rounds: </Text>
              <Text strong>{bracketData.stage2.totalRounds}</Text>
            </Col>
            <Col span={12}>
              <Text type="secondary">Total Matches: </Text>
              <Text strong>{bracketData.stage2.totalMatches}</Text>
            </Col>
          </Row>
        </Card>
      )}

      {/* Generate Bracket Section - Only show if explicitly enabled */}
      {showGenerateButton && !bracketData.hasRounds && (
        <Card size="small" style={{ marginBottom: 16 }}>
          <Row gutter={[16, 16]} align="middle">
            <Col flex="auto">
              <Space direction="vertical" size={4}>
                <Text strong>Generate Tournament Bracket</Text>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  {bracketData.canGenerate
                    ? "All requirements met. You can generate the bracket now."
                    : "Please fix validation errors before generating bracket."}
                </Text>
              </Space>
            </Col>
            <Col>
              <Button
                type="primary"
                size="large"
                onClick={onGenerateBracket}
                disabled={!bracketData.canGenerate || isGenerating}
                loading={isGenerating}
              >
                {isGenerating ? "Generating..." : "Generate Bracket"}
              </Button>
            </Col>
          </Row>
        </Card>
      )}

      {/* Bracket Visualization */}
      {bracketData.hasRounds && bracketData.stage1?.rounds ? (
        <Card
          size="small"
          title={
            <Space style={{ width: "100%", justifyContent: "space-between" }}>
              <span>Bracket Visualization</span>
              {bracketCreationMode === "empty" && (
                <Button
                  type="text"
                  size="small"
                  icon={<ReloadOutlined />}
                  onClick={() => window.location.reload()}
                >
                  Reset Bracket
                </Button>
              )}
            </Space>
          }
        >
          <div
            style={{
              minHeight: bracketHeight,
              padding: "16px 0",
              overflow: "auto",
            }}
          >
            <ViewBracket
              mode={bracketMode}
              players={playersForBracket}
              bracketSize={bracketData.stage1.bracketSize}
              seedMethod={
                bracketData.stage1.ordering === "Random"
                  ? "random"
                  : "sequential"
              }
              empty={bracketCreationMode === "empty"}
              onAssignPlayer={onAssignPlayer}
              isInteractive={bracketCreationMode === "empty"}
            />
          </div>
        </Card>
      ) : (
        !bracketData.hasRounds && (
          <div
            style={{
              height: 400,
              width: "100%",
              border: "1px solid #f0f0f0",
              borderRadius: 8,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "#fafafa",
            }}
          >
            <Space direction="vertical" align="center" size={8}>
              <Text type="secondary" style={{ fontSize: 16 }}>
                Bracket Visualization
              </Text>
              <Text type="secondary" style={{ fontSize: 12 }}>
                Create bracket to view the draw
              </Text>
            </Space>
          </div>
        )
      )}
    </>
  );
};
