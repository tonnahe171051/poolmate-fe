import React from "react";
import "./tournamentStatus.css";

const TournamentStatus = ({ tournament }) => {
  return (
    <div className="tournament-status">
      <div className="tournament-status__header">
        <h2>Tournament Status</h2>
      </div>
      <div className="tournament-status__content">
        {/* TODO: Implement tournament status UI */}
        <div className="placeholder">
          <p>Tournament Status Panel</p>
          <p className="placeholder-subtitle">Coming soon...</p>
        </div>
      </div>
    </div>
  );
};

export default TournamentStatus;
