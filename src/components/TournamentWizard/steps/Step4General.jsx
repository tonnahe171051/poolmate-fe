import React, { useState } from "react";
import {
  Alert,
  Button,
  Card,
  Col,
  Row,
  Space,
  Spin,
  Typography,
  Divider,
} from "antd";
import { PlusOutlined, SwapOutlined } from "@ant-design/icons";
import { useStep4Preview } from "../../../hooks/useStep4Preview";
import { BracketPreviewSection } from "../sections/BracketPreviewSection";
import { PlayerListPanel } from "../sections/PlayerListPanel";
import StepForm from "../StepForm";

const { Text, Title } = Typography;

const Step4General = (props) => {
  const { tournamentId, tournamentData, onNext, onClear } = props;
  const [bracketMode, setBracketMode] = useState(null); // null | 'empty' | 'random'

  const {
    currentTournamentData,
    bracketData,
    playersForBracket,
    bracketModeComputed,
    isLoadingPreview,
    isLoadingTournament,
    previewError,
    isGenerating,
    handleGenerateBracket,
    handleRefresh,
    availablePlayers,
    assignedPlayers,
    handleAssignPlayer,
    handleRemovePlayer,
  } = useStep4Preview(tournamentId, tournamentData, bracketMode);

  const handleNext = () => {
    if (onNext) {
      onNext({ bracketGenerated: !!bracketData?.hasRounds });
    }
  };

  const handleClearWrapper = () => {
    setBracketMode(null);
    handleRefresh();
    if (onClear) {
      onClear();
    }
  };

  const handleCreateEmptyBracket = async () => {
    setBracketMode("empty");
    await handleGenerateBracket("empty");
  };

  const handleCreateRandomBracket = async () => {
    setBracketMode("random");
    await handleGenerateBracket("random");
  };

  // Loading state
  if (isLoadingPreview || isLoadingTournament) {
    return (
      <div
        className="step-form"
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "500px",
        }}
      >
        <Spin size="large" tip="Loading bracket preview..." />
      </div>
    );
  }

  // Error state
  if (previewError) {
    return (
      <StepForm
        title="STEP 4"
        fields={[]}
        layout="vertical"
        {...props}
        onNext={handleNext}
        onClear={handleClearWrapper}
      >
        <Alert
          message="Bracket Preview Not Available"
          description={
            previewError.response?.status === 404
              ? "Tournament not found."
              : "Unable to load bracket preview. Please try again."
          }
          type="error"
          showIcon
          style={{ marginBottom: 16 }}
        />
        {currentTournamentData && (
          <Card size="small">
            <Space direction="vertical" size={8} style={{ width: "100%" }}>
              <Text strong style={{ fontSize: 16 }}>
                {currentTournamentData.name}
              </Text>
              <Space size={16} wrap>
                <Text type="secondary">
                  <strong>Total Players:</strong>{" "}
                  {currentTournamentData.totalPlayers || 0}
                </Text>
                <Text type="secondary">
                  <strong>Bracket Type:</strong>{" "}
                  {currentTournamentData.bracketType}
                </Text>
              </Space>
            </Space>
          </Card>
        )}
      </StepForm>
    );
  }

  // Initial state - No bracket created yet
  if (!bracketData?.hasRounds && !bracketMode) {
    return (
      <StepForm
        title="STEP 4"
        fields={[]}
        layout="vertical"
        {...props}
        onNext={handleNext}
        onClear={handleClearWrapper}
      >
        <Card size="small" style={{ marginBottom: 16 }}>
          <Space direction="vertical" size={8} style={{ width: "100%" }}>
            <Text strong style={{ fontSize: 16 }}>
              {currentTournamentData?.name || "Tournament"}
            </Text>
            <Space size={16} wrap>
              <Text type="secondary">
                <strong>Total Players:</strong>{" "}
                {currentTournamentData?.totalPlayers || 0}
              </Text>
              <Text type="secondary">
                <strong>Bracket Type:</strong>{" "}
                {currentTournamentData?.bracketType}
              </Text>
              <Text type="secondary">
                <strong>Bracket Size:</strong>{" "}
                {currentTournamentData?.bracketSizeEstimate || 0} players
              </Text>
            </Space>
          </Space>
        </Card>

        <Card>
          <Space
            direction="vertical"
            size={24}
            style={{ width: "100%", textAlign: "center" }}
          >
            <div>
              <Title level={4}>Create Tournament Bracket</Title>
              <Text type="secondary">
                Choose how you want to create your tournament bracket
              </Text>
            </div>

            <Row gutter={[16, 16]} justify="center">
              <Col xs={24} sm={12} md={10} lg={8}>
                <Card
                  hoverable
                  style={{
                    textAlign: "center",
                    borderColor: "#1890ff",
                    height: "100%",
                  }}
                  onClick={handleCreateEmptyBracket}
                >
                  <Space direction="vertical" size={16}>
                    <PlusOutlined style={{ fontSize: 48, color: "#1890ff" }} />
                    <div>
                      <Title level={5}>Create Empty Bracket</Title>
                      <Text type="secondary">
                        Create an empty bracket structure and manually assign
                        players to matches
                      </Text>
                    </div>
                    <Button
                      type="primary"
                      icon={<PlusOutlined />}
                      loading={isGenerating && bracketMode === "empty"}
                      disabled={isGenerating}
                    >
                      Create Empty
                    </Button>
                  </Space>
                </Card>
              </Col>

              <Col xs={24} sm={12} md={10} lg={8}>
                <Card
                  hoverable
                  style={{
                    textAlign: "center",
                    borderColor: "#52c41a",
                    height: "100%",
                  }}
                  onClick={handleCreateRandomBracket}
                >
                  <Space direction="vertical" size={16}>
                    <SwapOutlined style={{ fontSize: 48, color: "#52c41a" }} />
                    <div>
                      <Title level={5}>Create Random Bracket</Title>
                      <Text type="secondary">
                        Automatically generate bracket with players randomly
                        assigned to matches
                      </Text>
                    </div>
                    <Button
                      type="primary"
                      icon={<SwapOutlined />}
                      style={{
                        backgroundColor: "#52c41a",
                        borderColor: "#52c41a",
                      }}
                      loading={isGenerating && bracketMode === "random"}
                      disabled={
                        isGenerating ||
                        (currentTournamentData?.totalPlayers || 0) < 2
                      }
                    >
                      Create Random
                    </Button>
                  </Space>
                </Card>
              </Col>
            </Row>

            {(currentTournamentData?.totalPlayers || 0) < 2 && (
              <Alert
                message="Not Enough Players"
                description="You need at least 2 players to create a random bracket."
                type="warning"
                showIcon
              />
            )}
          </Space>
        </Card>
      </StepForm>
    );
  }

  // Bracket created - Show bracket with player list
  return (
    <StepForm
      title="STEP 4"
      fields={[]}
      layout="vertical"
      {...props}
      onNext={handleNext}
      onClear={handleClearWrapper}
    >
      <Row gutter={[16, 16]}>
        {/* Left Panel - Player List (only for empty bracket) */}
        {bracketMode === "empty" && (
          <Col xs={24} lg={6}>
            <PlayerListPanel
              availablePlayers={availablePlayers}
              assignedPlayers={assignedPlayers}
              onAssignPlayer={handleAssignPlayer}
              onRemovePlayer={handleRemovePlayer}
            />
          </Col>
        )}

        {/* Right Panel - Bracket */}
        <Col xs={24} lg={bracketMode === "empty" ? 18 : 24}>
          <BracketPreviewSection
            bracketData={bracketData}
            playersForBracket={playersForBracket}
            bracketMode={bracketModeComputed}
            currentTournamentData={currentTournamentData}
            isGenerating={isGenerating}
            onGenerateBracket={handleGenerateBracket}
            showGenerateButton={false}
            bracketCreationMode={bracketMode}
            onAssignPlayer={handleAssignPlayer}
          />
        </Col>
      </Row>
    </StepForm>
  );
};

export default Step4General;
