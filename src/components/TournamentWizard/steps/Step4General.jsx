import React from "react";
import { Alert, Button, Card, Space, Spin, Typography } from "antd";
import { useStep4Preview } from "../../../hooks/useStep4Preview";
import { BracketPreviewSection } from "../sections/BracketPreviewSection";
import StepForm from "../StepForm";

const { Text } = Typography;

const Step4General = (props) => {
  const { tournamentId, tournamentData, onNext, onClear } = props;

  const {
    currentTournamentData,
    bracketData,
    playersForBracket,
    bracketMode,
    isLoadingPreview,
    isLoadingTournament,
    previewError,
    isGenerating,
    handleGenerateBracket,
    handleRefresh,
  } = useStep4Preview(tournamentId, tournamentData);

  const handleNext = () => {
    if (onNext) {
      onNext({ bracketGenerated: true });
    }
  };

  const handleClearWrapper = () => {
    handleRefresh();
    if (onClear) {
      onClear();
    }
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
              : "Bracket preview API is not available yet. You can still generate the bracket."
          }
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
        />

        {/* Show basic info from tournamentData */}
        {currentTournamentData && (
          <>
            <Card size="small" style={{ marginBottom: 16 }}>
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
                  <Text type="secondary">
                    <strong>Bracket Size:</strong>{" "}
                    {currentTournamentData.bracketSizeEstimate} players
                  </Text>
                </Space>
              </Space>
            </Card>

            {/* Generate Bracket Section */}
            <Card size="small">
              <Space direction="vertical" size={4} style={{ width: "100%" }}>
                <Text strong>Generate Tournament Bracket</Text>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  {(currentTournamentData.totalPlayers || 0) >= 2
                    ? "Click to generate the bracket based on current players."
                    : "Add at least 2 players to generate bracket."}
                </Text>
                <Button
                  type="primary"
                  size="large"
                  onClick={handleGenerateBracket}
                  disabled={
                    (currentTournamentData.totalPlayers || 0) < 2 ||
                    isGenerating
                  }
                  loading={isGenerating}
                  style={{ marginTop: 12 }}
                >
                  {isGenerating ? "Generating..." : "Generate Bracket"}
                </Button>
              </Space>
            </Card>
          </>
        )}
      </StepForm>
    );
  }

  // Normal state with bracket preview
  return (
    <StepForm
      title="STEP 4"
      fields={[]}
      layout="vertical"
      {...props}
      onNext={handleNext}
      onClear={handleClearWrapper}
    >
      <BracketPreviewSection
        bracketData={bracketData}
        playersForBracket={playersForBracket}
        bracketMode={bracketMode}
        currentTournamentData={currentTournamentData}
        isGenerating={isGenerating}
        onGenerateBracket={handleGenerateBracket}
      />
    </StepForm>
  );
};

export default Step4General;
