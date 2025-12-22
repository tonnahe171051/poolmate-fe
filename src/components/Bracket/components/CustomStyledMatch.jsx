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
    if (onMatchClick) {
      if (match.apiMatchData) onMatchClick(match.apiMatchData);
      else onMatchClick(match);
    }
  };

  const status = match.apiMatchData?.status || match.status;
  const statusText = status ? getMatchStatusText(status) : "";
  const statusColor = status ? getStatusTagColor(status) : "default";

  const matchNumber =
    // Prefer explicitly provided sequential display number
    match.displayMatchNumber ||
    match.positionInRound ||
    (match.id && typeof match.id === "string" && match.id.includes("-m")
      ? typeof match.id === "string" && match.id.includes("-m")
        ? parseInt(match.id.split("-m")[1])
        : typeof match.id === "number"
        ? Math.abs(match.id)
        : 0
      : typeof match.id === "number"
      ? Math.abs(match.id)
      : match.id);

  const domId = match.domId || `match-${match.id}`;

  return (
    <div
      id={domId}
      style={{
        ...getMatchContainerStyles(!!onMatchClick, false),
        flexDirection: "column", // Để xếp text "Go to" xuống dưới
        alignItems: "flex-start", // Căn trái
        marginBottom: match.loserDestinationText ? "12px" : "0px", // Thêm margin nếu có text
      }}
      onClick={handleMatchClick}
    >
      <div
        style={{
          display: "flex",
          width: "100%",
          alignItems: "center",
          gap: "8px",
        }}
      >
        <div style={getMatchNumberStyles()}>{matchNumber}</div>

        <div style={getMatchBoxStyles(!!statusText)}>
          {statusText && (
            <Tag color={statusColor} style={getStatusBadgeStyles()}>
              {statusText}
            </Tag>
          )}

          <PlayerRow
            participant={match.participants?.[0]}
            position={1}
            isFirstPlayer={true}
          />
          <PlayerRow
            participant={match.participants?.[1]}
            position={2}
            isFirstPlayer={false}
          />

          {/* Footer hiển thị giờ (nếu cần) */}
          <div
            style={{
              marginTop: "4px",
              paddingTop: "4px",
              borderTop: "1px solid #f0f0f0",
              fontSize: "10px",
              color: "#999",
            }}
          >
            {match.scheduledDisplay || "TBD"}
          </div>
        </div>
      </div>

      {/* --- PHẦN TEXT "Go to..." HIỂN THỊ NGOÀI CARD --- */}
      {match.loserDestinationText && (
        <div
          style={{
            fontSize: "11px",
            color: "#ff7875",
            fontWeight: 600,
            marginTop: "4px",
            marginLeft: "32px",
            display: "flex",
            alignItems: "center",
            gap: "4px",
          }}
        >
          <span>Loser to:</span>
          <span
            style={{
              background: "#fff1f0",
              border: "1px solid #ffccc7",
              padding: "0 4px",
              borderRadius: "3px",
            }}
          >
            {match.loserDestinationText}
          </span>
        </div>
      )}
    </div>
  );
};

export default CustomStyledMatch;
