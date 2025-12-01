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

const CustomStyledMatch = ({ match, onMatchClick }) => {
  const handleMatchClick = (e) => {
    e?.stopPropagation();
    if (onMatchClick && match) {
      // Support both API structure and Preview structure
      if (match.apiMatchData) {
        onMatchClick(match.apiMatchData);
      } else {
        onMatchClick(match);
      }
    }
  };

  const participant1 = match?.participants?.[0] || match.player1;
  const participant2 = match?.participants?.[1] || match.player2;

  const status = match.apiMatchData?.status || match.status;
  const statusText = status ? getMatchStatusText(status) : "";
  const statusColor = status ? getStatusTagColor(status) : "default";

  // Logic hiển thị số thứ tự match
  const matchNumber =
    match.positionInRound ||
    (match.id && typeof match.id === "string" && match.id.includes("-m")
      ? parseInt(match.id.split("-m")[1]) + 1
      : "");

  // --- QUAN TRỌNG: Xác định ID cho DOM ---
  // Nếu đã qua hàm normalize thì có domId, nếu chưa thì fallback
  const domId = match.domId || `match-${match.id}`;

  return (
    <div
      id={domId} // <--- ID ĐỂ VẼ DÂY
      style={getMatchContainerStyles(!!onMatchClick, false)}
      onClick={handleMatchClick}
      role={onMatchClick ? "button" : undefined}
      tabIndex={onMatchClick ? 0 : undefined}
    >
      <div style={getMatchNumberStyles()}>{matchNumber}</div>

      <div style={getMatchBoxStyles(!!statusText)}>
        {statusText && (
          <Tag color={statusColor} style={getStatusBadgeStyles()}>
            {statusText}
          </Tag>
        )}

        <PlayerRow
          participant={participant1}
          position={1}
          isFirstPlayer={true}
        />
        <PlayerRow
          participant={participant2}
          position={2}
          isFirstPlayer={false}
        />

        {/* Footer: Match Time */}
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
            {match.scheduledDisplay || match.startTime || ""}
          </span>
        </div>
      </div>
    </div>
  );
};

export default CustomStyledMatch;
