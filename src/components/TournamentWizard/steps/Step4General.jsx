import React from "react";
import {
  Alert,
  Button,
  Card,
  Col,
  Row,
  Space,
  Spin,
  Typography,
  Tag,
  Radio,
} from "antd";
import {
  EyeOutlined,
  CheckCircleOutlined,
  ReloadOutlined,
  DragOutlined,
  ThunderboltOutlined,
} from "@ant-design/icons";
import { useStep4Preview } from "../../../hooks/useStep4Preview";
import { BracketPreviewSection } from "../sections/BracketPreviewSection";
import StepForm from "../StepForm";

const { Text, Title } = Typography;

const Step4General = (props) => {
  const { tournamentId, tournamentData, onNext, onBack, onClear } = props;

  const {
    currentTournamentData,
    bracketData,
    existingBracket,
    hasBracket,
    playersForBracket,
    bracketMode,
    isLoadingPreview,
    isLoadingTournament,
    isLoadingExistingBracket,
    previewError,
    isCreating,
    previewMode,
    bracketGenerationMode,
    manualAssignments,
    handlePreviewBracket,
    handleRegenerateRandom,
    handleAssignPlayer,
    handleRemoveAssignment,
    handleCreateBracket,
    handleRefresh,
    tournamentPlayers,
  } = useStep4Preview(tournamentId, tournamentData);

  const handleNextWithBracketCreation = async () => {
    // If bracket already exists, just go to next step
    if (hasBracket) {
      if (onNext) {
        onNext({ bracketGenerated: true, skipCreation: true });
      }
      return;
    }

    // If preview mode is active, create bracket first
    if (previewMode === "preview") {
      const success = await handleCreateBracket();
      if (success && onNext) {
        onNext({ bracketGenerated: true });
      }
    } else {
      // No preview shown yet, show warning
      Alert.warning({
        title: "Preview Bracket First",
        content: "Please preview the bracket before proceeding to next step.",
      });
    }
  };

  const handleClearWrapper = () => {
    handleRefresh();
    if (onClear) {
      onClear();
    }
  };

  // Loading state
  if (isLoadingTournament || isLoadingExistingBracket) {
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
        <Spin size="large" tip="Loading tournament data..." />
      </div>
    );
  }

  // Bracket already exists - Show notice
  if (hasBracket) {
    return (
      <StepForm
        title="STEP 4"
        fields={[]}
        layout="vertical"
        {...props}
        onNext={handleNextWithBracketCreation}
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
            </Space>
          </Space>
        </Card>

        <Alert
          message="Bracket Already Created"
          description={
            <Space direction="vertical" size={8}>
              <Text>
                This tournament already has a bracket with{" "}
                {existingBracket?.stages?.[0]?.brackets?.[0]?.rounds?.length ||
                  0}{" "}
                rounds.
              </Text>
              <Text type="secondary">
                You can proceed to the next step or go back to modify tournament
                settings.
              </Text>
            </Space>
          }
          type="success"
          showIcon
          icon={<CheckCircleOutlined />}
        />

        {/* Show existing bracket info */}
        {existingBracket?.stages?.[0] && (
          <Card
            size="small"
            title="Bracket Information"
            style={{ marginTop: 16 }}
          >
            <Space direction="vertical" size={8} style={{ width: "100%" }}>
              <Row gutter={[16, 8]}>
                <Col span={12}>
                  <Text type="secondary">Stage Type: </Text>
                  <Tag color="blue">
                    {existingBracket.stages[0].type || "Single Elimination"}
                  </Tag>
                </Col>
                <Col span={12}>
                  <Text type="secondary">Ordering: </Text>
                  <Text strong>
                    {existingBracket.stages[0].ordering || "Random"}
                  </Text>
                </Col>
                <Col span={12}>
                  <Text type="secondary">Bracket Size: </Text>
                  <Text strong>
                    {existingBracket.stages[0].bracketSize || 0}
                  </Text>
                </Col>
                <Col span={12}>
                  <Text type="secondary">Total Rounds: </Text>
                  <Text strong>
                    {existingBracket.stages[0].brackets?.[0]?.rounds?.length ||
                      0}
                  </Text>
                </Col>
              </Row>
            </Space>
          </Card>
        )}
      </StepForm>
    );
  }

  // Show bracket preview with error handling
  const renderBracketPreview = () => {
    try {
      if (isLoadingPreview && bracketGenerationMode === "random") {
        return (
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              padding: "48px",
            }}
          >
            <Spin size="large" tip="Loading bracket preview..." />
          </div>
        );
      }

      if (previewError && bracketGenerationMode === "random") {
        console.error("Preview error:", previewError);
        return (
          <Alert
            message="Preview Error"
            description={
              previewError.response?.data?.message ||
              "Unable to load bracket preview. Please try again."
            }
            type="error"
            showIcon
            action={
              <Button
                size="small"
                onClick={() => handlePreviewBracket("random")}
              >
                Retry
              </Button>
            }
          />
        );
      }

      return (
        <BracketPreviewSection
          bracketData={bracketData}
          playersForBracket={playersForBracket}
          bracketMode={bracketMode}
          currentTournamentData={currentTournamentData}
          tournamentPlayers={tournamentPlayers}
          bracketGenerationMode={bracketGenerationMode}
          manualAssignments={manualAssignments}
          onAssignPlayer={handleAssignPlayer}
          onRemoveAssignment={handleRemoveAssignment}
          onRegenerateRandom={handleRegenerateRandom}
          isRegenerating={isLoadingPreview}
        />
      );
    } catch (error) {
      console.error("Error rendering bracket preview:", error);
      return (
        <Alert
          message="Rendering Error"
          description="An error occurred while rendering the bracket preview."
          type="error"
          showIcon
          action={
            <Button size="small" onClick={handleRefresh}>
              Refresh
            </Button>
          }
        />
      );
    }
  };

  // No bracket - Show preview interface
  return (
    <StepForm
      title="STEP 4"
      fields={[]}
      layout="vertical"
      {...props}
      onNext={handleNextWithBracketCreation}
      onBack={onBack}
      onClear={handleClearWrapper}
      customActions={
        <div className="step-form__actions">
          <div className="step-form__actions-left">
            <Button onClick={onBack} size="large">
              Back
            </Button>
          </div>

          <div className="step-form__actions-right">
            <Button
              onClick={handleClearWrapper}
              size="large"
              style={{ marginRight: 16 }}
            >
              Clear
            </Button>

            <Button
              type="primary"
              onClick={handleNextWithBracketCreation}
              size="large"
              disabled={isCreating || !previewMode}
              loading={isCreating}
              className="step-form__next-btn"
            >
              {isCreating ? "Creating Bracket..." : "Create & Go to Step 5"}
            </Button>
          </div>
        </div>
      }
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

      {/* Preview Mode Indicator */}
      {previewMode === "preview" && (
        <Alert
          message={`Preview Mode: ${
            bracketGenerationMode === "empty"
              ? "Manual Assignment"
              : "Random Generation"
          }`}
          description={
            bracketGenerationMode === "empty"
              ? "Drag and drop players from the right panel to assign them to bracket slots."
              : "Click 'Regenerate' if you want a different bracket arrangement. Click 'Create & Go to Step 5' to finalize."
          }
          type="info"
          showIcon
          closable
          style={{ marginBottom: 16 }}
        />
      )}

      {/* Initial state - Show mode selection */}
      {!previewMode && (
        <Card>
          <Space
            direction="vertical"
            size={24}
            style={{ width: "100%", textAlign: "center" }}
          >
            <div>
              <Title level={4}>Preview Tournament Bracket</Title>
              <Text type="secondary">
                Choose how you want to generate the bracket
              </Text>
            </div>

            <Row gutter={[16, 16]} justify="center">
              <Col xs={24} sm={12} md={10}>
                <Card
                  hoverable
                  onClick={() =>
                    (currentTournamentData?.totalPlayers || 0) >= 2 &&
                    handlePreviewBracket("empty")
                  }
                  style={{
                    borderColor:
                      (currentTournamentData?.totalPlayers || 0) < 2
                        ? "#d9d9d9"
                        : "#1890ff",
                    cursor:
                      (currentTournamentData?.totalPlayers || 0) < 2
                        ? "not-allowed"
                        : "pointer",
                    opacity:
                      (currentTournamentData?.totalPlayers || 0) < 2 ? 0.5 : 1,
                  }}
                >
                  <Space
                    direction="vertical"
                    size={16}
                    style={{ width: "100%" }}
                  >
                    <DragOutlined style={{ fontSize: 48, color: "#1890ff" }} />
                    <Title level={5}>Manual Assignment</Title>
                    <Text type="secondary">
                      Generate empty bracket and manually assign players by drag
                      and drop
                    </Text>
                    <Button
                      type="primary"
                      icon={<DragOutlined />}
                      disabled={(currentTournamentData?.totalPlayers || 0) < 2}
                    >
                      Start Manual Mode
                    </Button>
                  </Space>
                </Card>
              </Col>

              <Col xs={24} sm={12} md={10}>
                <Card
                  hoverable
                  onClick={() =>
                    (currentTournamentData?.totalPlayers || 0) >= 2 &&
                    handlePreviewBracket("random")
                  }
                  style={{
                    borderColor:
                      (currentTournamentData?.totalPlayers || 0) < 2
                        ? "#d9d9d9"
                        : "#52c41a",
                    cursor:
                      (currentTournamentData?.totalPlayers || 0) < 2
                        ? "not-allowed"
                        : "pointer",
                    opacity:
                      (currentTournamentData?.totalPlayers || 0) < 2 ? 0.5 : 1,
                  }}
                >
                  <Space
                    direction="vertical"
                    size={16}
                    style={{ width: "100%" }}
                  >
                    <ThunderboltOutlined
                      style={{ fontSize: 48, color: "#52c41a" }}
                    />
                    <Title level={5}>Random Generation</Title>
                    <Text type="secondary">
                      Automatically generate bracket with random or seeded
                      player placement
                    </Text>
                    <Button
                      type="primary"
                      style={{
                        backgroundColor: "#52c41a",
                        borderColor: "#52c41a",
                      }}
                      icon={<ThunderboltOutlined />}
                      loading={isLoadingPreview}
                      disabled={(currentTournamentData?.totalPlayers || 0) < 2}
                    >
                      Generate Random
                    </Button>
                  </Space>
                </Card>
              </Col>
            </Row>

            {(currentTournamentData?.totalPlayers || 0) < 2 && (
              <Alert
                message="Not Enough Players"
                description="You need at least 2 players to preview the bracket."
                type="warning"
                showIcon
              />
            )}
          </Space>
        </Card>
      )}

      {/* Show bracket preview */}
      {previewMode === "preview" && renderBracketPreview()}
    </StepForm>
  );
};

export default Step4General;
