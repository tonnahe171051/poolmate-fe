import React from "react";
import "./viewerTables.css";

const ViewerTables = ({ tournament }) => {
  return (
    <div className="viewer-tables">
      <div className="viewer-tables__header">
        <h2>Tables ({tournament?.totalTables || 0})</h2>
        <div className="view-toggle">
          <button className="view-btn active">Card View</button>
          <button className="view-btn">List View</button>
          <button className="view-btn">Small</button>
        </div>
      </div>
      <div className="viewer-tables__content">
        {/* TODO: Implement tables UI */}
        <div className="placeholder">
          <p>Tables Panel</p>
          <p className="placeholder-subtitle">Coming soon...</p>
        </div>
      </div>
    </div>
  );
};

export default ViewerTables;
