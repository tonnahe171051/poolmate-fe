import React from "react";
import { Button, Image, Spin, Alert } from "antd";
import { useQuery } from "@tanstack/react-query";
import { tournamentService } from "../../../services";
import "../stepStyles/Step6Review.css";

const ReviewRow = ({ label, value }) => (
  <div className="review-row">
    <span className="review-label">{label}</span>
    <span className="review-value">{value}</span>
  </div>
);

const Step6Review = ({
  formData = {},
  tournamentId,
  onFinish,
  onClear,
  onBack,
}) => {
  // Fetch tournament data if tournamentId is provided (edit mode)
  const {
    data: tournamentData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["tournament", tournamentId],
    queryFn: () => tournamentService.getTournament(tournamentId),
    enabled: !!tournamentId,
    staleTime: 30000,
    retry: 1,
    onError: (err) => {
      console.error("Failed to fetch tournament:", err);
    },
  });

  // Use tournament data from API if available, otherwise use formData
  const data = tournamentData || formData;

  // Format date helper
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    try {
      return new Date(dateString).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateString;
    }
  };

  // Format enum values
  const formatEnumValue = (value) => {
    if (!value) return "N/A";
    // Convert PascalCase/camelCase to Title Case with spaces
    return value
      .replace(/([A-Z])/g, " $1")
      .replace(/^./, (str) => str.toUpperCase())
      .trim();
  };

  // Format currency
  const formatCurrency = (value) => {
    if (value === null || value === undefined) return "N/A";
    if (value === 0) return "Free";
    return `$${value}`;
  };

  // Settings data
  const settingsData = [
    { label: "Name", value: data.name },
    { label: "Start date", value: formatDate(data.startUtc || data.startDate) },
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
    { label: "Bracket ordering", value: formatEnumValue(data.bracketOrdering) },
    { label: "Winners race to", value: data.winnersRaceTo || "N/A" },
    { label: "Losers race to", value: data.losersRaceTo || "N/A" },
    { label: "Finals race to", value: data.finalsRaceTo || "N/A" },
    {
      label: "Bracket size",
      value: data.bracketSizeEstimate || data.bracketSize || "N/A",
    },
    { label: "Rules", value: formatEnumValue(data.rule || data.rules) },
    { label: "Break format", value: formatEnumValue(data.breakFormat) },
    { label: "Entry fee", value: formatCurrency(data.entryFee) },
    { label: "Admin fee", value: formatCurrency(data.adminFee) },
    { label: "Added money", value: formatCurrency(data.addedMoney) },
    { label: "Payout mode", value: formatEnumValue(data.payoutMode) },
    { label: "Total prize", value: formatCurrency(data.totalPrize) },
    { label: "Access", value: data.isPublic ? "Public" : "Private" },
    {
      label: "Online registration",
      value: data.onlineRegistrationEnabled ? "Enabled" : "Disabled",
    },
    { label: "Tournament started", value: data.isStarted ? "Yes" : "No" },
    { label: "Flyer", value: data.flyerUrl ? "Uploaded" : "Not uploaded" },
    { label: "Created at", value: formatDate(data.createdAt) },
    { label: "Last updated", value: formatDate(data.updatedAt) },
  ];

  // Stats data - Backend provides some, rest are N/A for now
  const statsData = [
    {
      label: "Total Players",
      value: data.totalPlayers || data.players?.length || "N/A",
    },
    {
      label: "Total Tables",
      value: data.totalTables || data.tables?.length || "N/A",
    },
    {
      label: "Bracket Size",
      value: data.bracketSizeEstimate || data.bracketSize || "N/A",
    },
    { label: "Total Rounds", value: "N/A" },
    { label: "Total Matches", value: "N/A" },
    { label: "Total Byes", value: "N/A" },
    { label: "Total Matches Excluding Byes", value: "N/A" },
    { label: "Total Winner Rounds", value: "N/A" },
    { label: "Total Loser Rounds", value: "N/A" },
    { label: "Total Winner Matches", value: "N/A" },
    { label: "Total Winner Matches Excluding Byes", value: "N/A" },
    { label: "Total Loser Matches", value: "N/A" },
    { label: "Total Loser Matches Excluding Byes", value: "N/A" },
    { label: "Total Games", value: "N/A" },
    { label: "Estimated Duration", value: "N/A" },
  ];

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

  if (error && !formData?.name) {
    return (
      <div className="review-container">
        <Alert
          message="Error Loading Tournament"
          description={
            error.response?.status === 404
              ? "Tournament not found. It may have been deleted."
              : "Failed to load tournament details. Please try again."
          }
          type="error"
          showIcon
        />
        <div className="review-actions" style={{ marginTop: 16 }}>
          <Button onClick={onBack}>Back</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="review-container">
      <div className="review-header">
        <p className="step-title">STEP 6</p>
        <h2>Review Tournament Configuration</h2>
        {error && formData?.name && (
          <Alert
            message="Using form data"
            description="Could not load saved tournament. Showing current form data."
            type="warning"
            showIcon
            closable
            style={{ marginTop: 16 }}
          />
        )}
      </div>

      <div className="review-grid">
        {/* Cột Settings */}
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

        {/* Cột Stats & Flyer */}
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

      <div className="review-actions">
        <Button onClick={onBack}>Back</Button>
        <div>
          <Button onClick={onClear} style={{ marginRight: 8 }}>
            Clear
          </Button>
          <Button type="primary" onClick={onFinish} className="finish-button">
            Finish
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Step6Review;
