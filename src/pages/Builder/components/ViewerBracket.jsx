import React from "react";
import "./viewerBracket.css";

const ViewerBracket = ({ tournament }) => {
  return (
    <div className="viewer-bracket">
      <div className="viewer-bracket__header">
        <div className="bracket-tabs">
          <button className="bracket-tab active">WB ROUND 1</button>
          <button className="bracket-tab">WB ROUND 2</button>
          <button className="bracket-tab">WB FINAL</button>
          <button className="bracket-tab">STAGE 2 QUALIFICATION</button>
        </div>
        <div className="bracket-actions">
          <button className="bracket-filter">
            Filter rounds <span>▼</span>
          </button>
          <button className="bracket-stage">
            Stage 1 <span>▼</span>
          </button>
        </div>
      </div>
      <div className="viewer-bracket__content">
        {/* TODO: Implement bracket visualization */}
        <div className="placeholder">
          <p>Bracket Visualization</p>
          <p className="placeholder-subtitle">Coming soon...</p>
        </div>
      </div>
    </div>
  );
};

export default ViewerBracket;
