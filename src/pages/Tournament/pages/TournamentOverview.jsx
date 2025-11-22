import React from "react";
import { Empty } from "antd";
import {
  TournamentStatus,
  getStatusLabel,
  getPlayerTypeLabel,
  getBracketTypeLabel,
  getGameTypeLabel,
  getRuleLabel,
  getBreakFormatLabel,
  getBracketOrderingLabel,
  getStatusColor,
} from "../../../constants/tournamentEnums";
import "../css/tournamentOverview.css";

const TournamentOverview = ({ tournament, onSwitchToPlayers }) => {
  if (!tournament) {
    return (
      <div className="view-tournament__empty">
        <Empty description="No tournament data available" />
      </div>
    );
  }

  // Helper to normalize status (handle both string and number from backend)
  const isStatusUpcoming = (status) => {
    return status === "Upcoming" || status === TournamentStatus.UPCOMING;
  };

  const isStatusInProgress = (status) => {
    return status === "InProgress" || status === "In Progress" || status === TournamentStatus.IN_PROGRESS;
  };

  const isStatusCompleted = (status) => {
    return status === "Completed" || status === TournamentStatus.COMPLETED;
  };

  // Format date helper
  const formatDate = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleString("en-US", {
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZoneName: "short",
    });
  };

  // Get status badge
  const renderStatusBadge = () => {
    const statusColor = getStatusColor(tournament.status);
    return (
      <div
        className="tournament-status-badge"
        style={{
          backgroundColor: statusColor.bg,
          color: statusColor.text,
          border: `1px solid ${statusColor.border}`,
        }}
      >
        {getStatusLabel(tournament.status)}
      </div>
    );
  };

  // Render registration section based on status
  const renderRegistrationSection = () => {
    console.log("🎯 Render Registration Section:", {
      status: tournament.status,
      onlineRegistrationEnabled: tournament.onlineRegistrationEnabled,
      isUpcoming: isStatusUpcoming(tournament.status),
      checkBoth: isStatusUpcoming(tournament.status) && tournament.onlineRegistrationEnabled
    });

    if (isStatusUpcoming(tournament.status) && tournament.onlineRegistrationEnabled) {
      return (
        <div className="view-tournament__section">
          <div className="view-tournament__section-header">
            <h2>ONLINE REGISTRATION (OPEN)</h2>
            {renderStatusBadge()}
          </div>
          <div className="additional-info-grid">
            <div className="info-item">
              <span className="info-label">Total Players</span>
              <span className="info-value">{tournament.totalPlayers} registered</span>
            </div>
            {tournament.bracketSizeEstimate && (
              <div className="info-item">
                <span className="info-label">Bracket Size</span>
                <span className="info-value">
                  {tournament.bracketSizeEstimate - tournament.totalPlayers} spots left
                </span>
              </div>
            )}
            {tournament.entryFee && (
              <div className="info-item">
                <span className="info-label">Entry Fee</span>
                <span className="info-value">{tournament.entryFee.toLocaleString('vi-VN')} VND</span>
              </div>
            )}
          </div>
          <button className="join-tournament-btn">Join Tournament</button>
        </div>
      );
    } else if (isStatusInProgress(tournament.status)) {
      return (
        <div className="view-tournament__section">
          <div className="view-tournament__section-header">
            <h2>TOURNAMENT STATUS</h2>
            {renderStatusBadge()}
          </div>
          <div className="tournament-in-progress">
            <div className="progress-icon">🎱</div>
            <div className="progress-text">Tournament is currently in progress</div>
            <div className="progress-stats">
              <div className="stat-item">
                <span className="stat-label">Players</span>
                <span className="stat-value">{tournament.totalPlayers}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Tables</span>
                <span className="stat-value">{tournament.totalTables}</span>
              </div>
            </div>
          </div>
        </div>
      );
    } else if (isStatusCompleted(tournament.status)) {
      return (
        <div className="view-tournament__section">
          <div className="view-tournament__section-header">
            <h2>TOURNAMENT STATUS</h2>
            {renderStatusBadge()}
          </div>
          <div className="tournament-completed">
            <div className="completed-icon">🏆</div>
            <div className="completed-text">Tournament has ended</div>
            <div className="completed-info">
              <div className="info-row">
                <span>Ended on:</span>
                <span>{formatDate(tournament.endUtc)}</span>
              </div>
              <div className="info-row">
                <span>Total Players:</span>
                <span>{tournament.totalPlayers}</span>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="view-tournament__section">
        <div className="view-tournament__section-header">
          <h2>REGISTRATION</h2>
          {renderStatusBadge()}
        </div>
        <div className="registration-closed">
          <div className="closed-icon">🔒</div>
          <div className="closed-text">Online registration is closed</div>
        </div>
      </div>
    );
  };

  return (
    <div className="view-tournament__body">
      {/* Left Column - Overview Details */}
      <div className="view-tournament__left">
        <div className="view-tournament__section">
          <div className="view-tournament__section-header">
            <h2>OVERVIEW</h2>
            <div className="view-tournament__section-tabs">
              <button className="active">DETAILS</button>
              <button onClick={onSwitchToPlayers}>
                PLAYERS ({tournament.totalPlayers})
              </button>
            </div>
          </div>

          <div className="view-tournament__details">
            <div className="detail-row">
              <span className="detail-label">Name</span>
              <span className="detail-value">{tournament.name}</span>
            </div>

            {tournament.description && (
              <div className="detail-row">
                <span className="detail-label">Description</span>
                <span className="detail-value">{tournament.description}</span>
              </div>
            )}

            <div className="detail-row">
              <span className="detail-label">Status</span>
              <span className="detail-value">{getStatusLabel(tournament.status)}</span>
            </div>

            <div className="detail-row">
              <span className="detail-label">Start date</span>
              <span className="detail-value">{formatDate(tournament.startUtc)}</span>
            </div>

            {tournament.endUtc && (
              <div className="detail-row">
                <span className="detail-label">End date</span>
                <span className="detail-value">{formatDate(tournament.endUtc)}</span>
              </div>
            )}

            <div className="detail-row">
              <span className="detail-label">Organizer</span>
              <span className="detail-value">{tournament.creatorName}</span>
            </div>

            <div className="detail-row">
              <span className="detail-label">Player type</span>
              <span className="detail-value">{getPlayerTypeLabel(tournament.playerType)}</span>
            </div>

            <div className="detail-row">
              <span className="detail-label">Tournament format</span>
              <span className="detail-value">{getBracketTypeLabel(tournament.bracketType)}</span>
            </div>

            <div className="detail-row">
              <span className="detail-label">Game type</span>
              <span className="detail-value">{getGameTypeLabel(tournament.gameType)}</span>
            </div>

            <div className="detail-row">
              <span className="detail-label">Draw type</span>
              <span className="detail-value">{getBracketOrderingLabel(tournament.bracketOrdering)}</span>
            </div>

            {tournament.bracketSizeEstimate && (
              <div className="detail-row">
                <span className="detail-label">Bracket size</span>
                <span className="detail-value">{tournament.bracketSizeEstimate}</span>
              </div>
            )}

            <div className="detail-row">
              <span className="detail-label">Total Players</span>
              <span className="detail-value">{tournament.totalPlayers}</span>
            </div>

            <div className="detail-row">
              <span className="detail-label">Tables</span>
              <span className="detail-value">{tournament.totalTables}</span>
            </div>

            {tournament.winnersRaceTo && (
              <div className="detail-row">
                <span className="detail-label">Winners race to</span>
                <span className="detail-value">{tournament.winnersRaceTo}</span>
              </div>
            )}

            {tournament.losersRaceTo && (
              <div className="detail-row">
                <span className="detail-label">Losers race to</span>
                <span className="detail-value">{tournament.losersRaceTo}</span>
              </div>
            )}

            {tournament.finalsRaceTo && (
              <div className="detail-row">
                <span className="detail-label">Finals race to</span>
                <span className="detail-value">{tournament.finalsRaceTo}</span>
              </div>
            )}

            <div className="detail-row">
              <span className="detail-label">Rules</span>
              <span className="detail-value">{getRuleLabel(tournament.rule)}</span>
            </div>

            {tournament.breakFormat !== null && tournament.breakFormat !== undefined && (
              <div className="detail-row">
                <span className="detail-label">Break format</span>
                <span className="detail-value">{getBreakFormatLabel(tournament.breakFormat)}</span>
              </div>
            )}

            <div className="detail-row">
              <span className="detail-label">Visibility</span>
              <span className="detail-value">{tournament.isPublic ? "Public" : "Private"}</span>
            </div>

            <div className="detail-row">
              <span className="detail-label">Online registration</span>
              <span className="detail-value">
                {tournament.onlineRegistrationEnabled ? "Enabled" : "Disabled"}
              </span>
            </div>

            {tournament.createdAt && (
              <div className="detail-row">
                <span className="detail-label">Created at</span>
                <span className="detail-value">{formatDate(tournament.createdAt)}</span>
              </div>
            )}

            {tournament.updatedAt && (
              <div className="detail-row">
                <span className="detail-label">Last updated</span>
                <span className="detail-value">{formatDate(tournament.updatedAt)}</span>
              </div>
            )}

            {tournament.flyerUrl && (
              <div className="detail-row">
                <span className="detail-label">Flyer</span>
                <span className="detail-value">Uploaded</span>
              </div>
            )}

            {tournament.entryFee !== null && tournament.entryFee !== undefined && (
              <div className="detail-row">
                <span className="detail-label">Entry fee</span>
                <span className="detail-value">{tournament.entryFee.toLocaleString('vi-VN')} VND</span>
              </div>
            )}

            {tournament.adminFee !== null && tournament.adminFee !== undefined && (
              <div className="detail-row">
                <span className="detail-label">Admin fee</span>
                <span className="detail-value">{tournament.adminFee.toLocaleString('vi-VN')} VND</span>
              </div>
            )}

            {tournament.addedMoney !== null && tournament.addedMoney !== undefined && (
              <div className="detail-row">
                <span className="detail-label">Added money</span>
                <span className="detail-value">{tournament.addedMoney.toLocaleString('vi-VN')} VND</span>
              </div>
            )}

            {tournament.totalPrize !== null && tournament.totalPrize !== undefined && (
              <div className="detail-row">
                <span className="detail-label">Total Prize</span>
                <span className="detail-value prize-highlight">{tournament.totalPrize.toLocaleString('vi-VN')} VND</span>
              </div>
            )}
          </div>
        </div>

        {/* Venue Section */}
        {tournament.venue && (
          <div className="view-tournament__section">
            <div className="view-tournament__section-header">
              <h2>VENUE</h2>
            </div>
            <div className="venue-info">
              <div className="venue-icon">📍</div>
              <div className="venue-details">
                <div className="venue-name">{tournament.venue.name}</div>
                {tournament.venue.address && (
                  <div className="venue-address">{tournament.venue.address}</div>
                )}
                {tournament.venue.city && (
                  <div className="venue-city">{tournament.venue.city}</div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Right Column - Registration/Status & Results */}
      <div className="view-tournament__right">
        {/* Dynamic registration/status section based on tournament status */}
        {renderRegistrationSection()}

        {/* Results Section - Only show for completed tournaments */}
        {isStatusCompleted(tournament.status) && (
          <div className="view-tournament__section">
            <div className="view-tournament__section-header">
              <h2>RESULTS</h2>
            </div>
            <div className="results-empty">
              <div className="empty-icon">🏆</div>
              <div className="empty-text">Results will be available soon</div>
            </div>
          </div>
        )}

        {/* Tournament Image/Flyer */}
        {tournament.flyerUrl && (
          <div className="view-tournament__section">
            <div className="view-tournament__section-header">
              <h2>TOURNAMENT FLYER</h2>
            </div>
            <div className="tournament-flyer">
              <img src={tournament.flyerUrl} alt={tournament.name} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TournamentOverview;
