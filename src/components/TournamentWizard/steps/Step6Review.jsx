import { useQuery } from "@tanstack/react-query";
import { Alert, Button, Image, Spin, message } from "antd";
import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { tournamentService } from "../../../services";
import { formatDate } from "../../../utils/format/format";
import StepForm from "../StepForm";
import "../stepStyles/Step6Review.css";

const ReviewRow = ({ label, value }) => (
  <div className="review-row">
    <span className="review-label">{label}</span>
    <span className="review-value">{value}</span>
  </div>
);

// Helper to format enum values (PascalCase -> Title Case)
const formatEnumValue = (value) => {
  if (!value) return "N/A";
  return value
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (str) => str.toUpperCase())
    .trim();
};

// Helper to format currency
const formatCurrencyValue = (value) => {
  if (value === null || value === undefined) return "N/A";
  if (value === 0) return "Free";
  return `$${parseFloat(value).toFixed(2)}`;
};

const Step6Review = ({
  formData = {},
  tournamentId,
  tournamentData: propTournamentData,
  onFinish,
  onClear,
  onBack,
  ...props
}) => {
  const navigate = useNavigate();

  // Handle finish button click
  const handleFinish = () => {
    if (tournamentId) {
      message.success("Tournament created successfully!");
      navigate(`/builder/${tournamentId}/dashboard`);
    } else {
      message.error("Tournament ID not found");
    }
    if (onFinish) {
      onFinish();
    }
  };

  // Fetch fresh tournament data from API
  const {
    data: apiTournamentData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["tournament", tournamentId],
    queryFn: () => tournamentService.getTournament(tournamentId),
    enabled: !!tournamentId,
    staleTime: 0,
    retry: 1,
  });

  // Merge data with priority: API > Props > FormData
  const data = useMemo(() => {
    const baseData = apiTournamentData || propTournamentData || {};
    return {
      ...formData,
      ...baseData,
      venue: baseData.venue || formData.venue || null,
    };
  }, [apiTournamentData, propTournamentData, formData]);

  // Settings data
  const settingsData = useMemo(
    () => [
      { label: "Name", value: data.name },
      {
        label: "Start date",
        value: formatDate(data.startUtc || data.startDate),
      },
      { label: "End date", value: formatDate(data.endUtc || data.endDate) },
      { label: "Venue", value: data.venue?.name || "N/A" },
      { label: "Venue Address", value: data.venue?.address || "N/A" },
      { label: "Venue City", value: data.venue?.city || "N/A" },
      { label: "Status", value: formatEnumValue(data.status) || "Upcoming" },
      { label: "Player type", value: formatEnumValue(data.playerType) },
      {
        label: "Bracket Type",
        value: formatEnumValue(data.bracketType || data.tournamentType),
      },
      { label: "Game type", value: formatEnumValue(data.gameType) },

      // Multi-stage info - UPDATED
      {
        label: "Stage Type",
        value: data.isMultiStage ? "Multi Stage" : "Single Stage",
      },
      {
        label: "Stage 1 Ordering",
        value: formatEnumValue(data.stage1Ordering || data.bracketOrdering),
      },
      ...(data.isMultiStage
        ? [
            {
              label: "Advance to Stage 2",
              value: `${data.advanceToStage2Count || 0} players`,
            },
            {
              label: "Stage 2 Ordering",
              value: formatEnumValue(data.stage2Ordering),
            },
          ]
        : []),

      { label: "Winners race to", value: data.winnersRaceTo || "N/A" },
      { label: "Losers race to", value: data.losersRaceTo || "N/A" },
      { label: "Finals race to", value: data.finalsRaceTo || "N/A" },
      {
        label: "Bracket size",
        value: data.bracketSizeEstimate || data.estimatedBracketSize || "N/A",
      },
      { label: "Rules", value: formatEnumValue(data.rule || data.rules) },
      { label: "Break format", value: formatEnumValue(data.breakFormat) },
      { label: "Entry fee", value: formatCurrencyValue(data.entryFee) },
      { label: "Admin fee", value: formatCurrencyValue(data.adminFee) },
      { label: "Added money", value: formatCurrencyValue(data.addedMoney) },
      { label: "Payout mode", value: formatEnumValue(data.payoutMode) },
      { label: "Total prize", value: formatCurrencyValue(data.totalPrize) },
      { label: "Access", value: data.isPublic ? "Public" : "Private" },
      {
        label: "Online registration",
        value: data.onlineRegistrationEnabled ? "Enabled" : "Disabled",
      },
      { label: "Tournament started", value: data.isStarted ? "Yes" : "No" },
      { label: "Flyer", value: data.flyerUrl ? "Uploaded" : "Not uploaded" },
      { label: "Created at", value: formatDate(data.createdAt) },
      { label: "Last updated", value: formatDate(data.updatedAt) },
    ],
    [data]
  );

  // Stats data - UPDATED
  const statsData = useMemo(
    () => [
      {
        label: "Total Players",
        value: data.totalPlayers || 0,
      },
      {
        label: "Total Tables",
        value: data.totalTables || 0,
      },
    ],
    [data]
  );

  // Loading state
  if (isLoading) {
    return (
      <div
        className="review-container"
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "400px",
        }}
      >
        <Spin size="large" tip="Loading tournament details..." />
      </div>
    );
  }

  // Error state (no fallback data)
  if (error && !formData?.name && !propTournamentData) {
    return (
      <StepForm
        title="STEP 6"
        fields={[]}
        layout="vertical"
        {...props}
        onNext={handleFinish}
        onBack={onBack}
        onClear={onClear}
        isLastStep={true}
      >
        <Alert
          message="Error Loading Tournament"
          description={
            error.response?.status === 404
              ? "Tournament not found."
              : "Failed to load tournament details."
          }
          type="error"
          showIcon
        />
      </StepForm>
    );
  }

  return (
    <StepForm
      title="STEP 6"
      fields={[]}
      layout="vertical"
      {...props}
      onNext={handleFinish}
      onBack={onBack}
      onClear={onClear}
      isLastStep={true}
      nextButtonText="Go to Dashboard"
    >
      <div className="review-container">
        <div className="review-header">
          <h2>Review Tournament Configuration</h2>

          {/* Data source indicator */}
          {error && (formData?.name || propTournamentData) && (
            <Alert
              message="Using cached data"
              description="Could not load latest data from server. Showing last known data."
              type="warning"
              showIcon
              closable
              style={{ marginTop: 16 }}
            />
          )}
        </div>

        <div className="review-grid">
          {/* Settings Column */}
          <div className="review-section">
            <h3>Settings</h3>
            <div className="review-card">
              {settingsData.map((item) => (
                <ReviewRow
                  key={item.label}
                  label={item.label}
                  value={item.value || "N/A"}
                />
              ))}
            </div>
          </div>

          {/* Stats & Flyer Column */}
          <div className="review-column-right">
            <div className="review-section">
              <h3>Stats & Time Projections</h3>
              <div className="review-card">
                {statsData.map((item) => (
                  <ReviewRow
                    key={item.label}
                    label={item.label}
                    value={item.value || "N/A"}
                  />
                ))}
              </div>
            </div>

            <div className="review-section">
              <h3>Tournament Flyer</h3>
              <div className="review-card qr-card">
                {data.flyerUrl ? (
                  <Image
                    src={data.flyerUrl}
                    width={200}
                    alt="Tournament Flyer"
                    fallback="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
                  />
                ) : (
                  <div className="qr-placeholder">
                    <p>No Flyer Uploaded</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="review-actions">
        <Button onClick={onBack}>Back</Button>
        <div>
          <Button onClick={onClear} style={{ marginRight: 8 }}>
            Clear
          </Button>
          <Button type="primary" onClick={handleFinish} className="finish-button">
            Finish
          </Button>
        </div>
      </div>
    </StepForm>
  );
};

export default Step6Review;
