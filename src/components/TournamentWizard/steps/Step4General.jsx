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
  Modal,
} from "antd";
import {
  ReloadOutlined,
  CheckCircleOutlined,
  DeleteOutlined,
} from "@ant-design/icons";
import { useStep4Preview } from "../../../hooks/useStep4Preview";
import { BracketPreviewSection } from "../sections/BracketPreviewSection";
import StepForm from "../StepForm";

const { Text } = Typography;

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
    isClearing,
    previewMode,
    bracketGenerationMode,
    manualAssignments,
    manualAssignmentsEdited,
    handlePreviewBracket,
    handleRegenerateRandom,
    handleAssignPlayer,
    handleRemoveAssignment,
    handleCreateBracket,
    handleRefresh,
    handleClearExistingBracket,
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

  const handleClearBracket = () => {
    Modal.confirm({
      title: "Clear Bracket",
      content:
        "Are you sure you want to clear this bracket? This action cannot be undone.",
      okText: "Yes, Clear Bracket",
      okType: "danger",
      cancelText: "Cancel",
      onOk: async () => {
        await handleClearExistingBracket();
      },
    });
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
        customActions={
          <div className="step-form__actions">
            <div className="step-form__actions-left">
              <Button onClick={onBack} size="large">
                Back
              </Button>
            </div>

            <div className="step-form__actions-right">
              <Button
                danger
                icon={<DeleteOutlined />}
                onClick={handleClearBracket}
                size="large"
                loading={isClearing}
                disabled={isClearing}
                style={{ marginRight: 16 }}
              >
                Clear Bracket
              </Button>

              <Button
                type="primary"
                onClick={handleNextWithBracketCreation}
                size="large"
                className="step-form__next-btn"
              >
                Next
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
      if (isLoadingPreview) {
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

      if (previewError) {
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
              <Button size="small" onClick={() => handlePreviewBracket("auto")}>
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
          manualAssignmentsEdited={manualAssignmentsEdited}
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
            <Text type="secondary">
              <strong>Ordering Method:</strong>{" "}
              {currentTournamentData?.bracketOrdering || "Random"}
            </Text>
          </Space>
        </Space>
      </Card>

      {/* Regenerate button for Random ordering OR Generate button for empty mode */}
      {previewMode === "preview" && (
        <>
          {bracketGenerationMode === "empty" ? (
            <Card size="small" style={{ marginBottom: 16 }}>
              <Space style={{ width: "100%", justifyContent: "space-between" }}>
                <Text>
                  <strong>Empty Bracket</strong>
                  <Text type="secondary" style={{ marginLeft: 8 }}>
                    Drag players to assign positions, or generate automatically
                  </Text>
                </Text>
                <Button
                  type="primary"
                  onClick={() => handlePreviewBracket("auto")}
                  loading={isLoadingPreview}
                >
                  Generate Bracket
                </Button>
              </Space>
            </Card>
          ) : (
            currentTournamentData?.bracketOrdering !== "Seeded" && (
              <Card size="small" style={{ marginBottom: 16 }}>
                <Space
                  style={{ width: "100%", justifyContent: "space-between" }}
                >
                  <Text>
                    <strong>Random Bracket Generated</strong>
                    <Text type="secondary" style={{ marginLeft: 8 }}>
                      You can regenerate or modify player positions below
                    </Text>
                  </Text>
                  <Button
                    icon={<ReloadOutlined />}
                    onClick={handleRegenerateRandom}
                    loading={isLoadingPreview}
                  >
                    Regenerate
                  </Button>
                </Space>
              </Card>
            )
          )}
        </>
      )}

      {/* Show bracket preview directly - no mode selection */}
      {previewMode === "preview" && renderBracketPreview()}
    </StepForm>
  );
};

export default Step4General;
