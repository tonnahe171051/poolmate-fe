import React from "react";
import { Tag } from "antd";
import PlayerRow from "./PlayerRow";
import {
  getMatchContainerStyles,
  getMatchNumberStyles,
  getMatchBoxStyles,
  getStatusBadgeStyles,
} from "../utils/matchStyles";
import { getMatchStatusText, getStatusTagColor } from "../utils/bracketHelpers";

/**
 * CustomStyledMatch - Match component with Digital Pool styling
 * Used for displaying completed or non-interactive matches
 */
const CustomStyledMatch = ({ match, onMatchClick }) => {
  const handleMatchClick = (e) => {
    e?.stopPropagation();
    if (onMatchClick && match) {
      if (match.apiMatchData) {
        onMatchClick(match.apiMatchData);
      } else {
        onMatchClick(match);
      }
    }
  };

  const participant1 = match?.participants?.[0];
  const participant2 = match?.participants?.[1];
  const status = match.apiMatchData?.status;
  const statusText = status ? getMatchStatusText(status) : "";
  const statusColor = status ? getStatusTagColor(status) : "default";
  const matchNumber = match.apiMatchData?.positionInRound || "";

  return (
    <div
      style={getMatchContainerStyles(!!onMatchClick, false)}
      onClick={handleMatchClick}
      role={onMatchClick ? "button" : undefined}
      tabIndex={onMatchClick ? 0 : undefined}
      onKeyPress={(e) => {
        if (onMatchClick && (e.key === "Enter" || e.key === " ")) {
          handleMatchClick(e);
        }
      }}
    >
      {/* Match Number - Outside left */}
      <div style={getMatchNumberStyles()}>{matchNumber}</div>

      <div style={getMatchBoxStyles(!!statusText)}>
        {/* Status Badge - Top Right */}
        {statusText && (
          <Tag color={statusColor} style={getStatusBadgeStyles()}>
            {statusText}
          </Tag>
        )}

        {/* Player 1 Row */}
        <PlayerRow
          participant={participant1}
          position={1}
          isFirstPlayer={true}
        />

        {/* Player 2 Row */}
        <PlayerRow
          participant={participant2}
          position={2}
          isFirstPlayer={false}
        />

        {/* Match Time */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginTop: "2px",
            paddingTop: "2px",
            borderTop: "1px solid #e0e0e0",
          }}
        >
          <span style={{ fontSize: "10px", color: "#999" }}>
            {match.startTime || "Not Scheduled"}
          </span>
        </div>
      </div>
    </div>
  );
};

export default CustomStyledMatch;
