import React from "react";
import {
  getPlayerRowStyles,
  getPositionBadgeStyles,
  getPlayerNameStyles,
  getScoreStyles,
} from "../utils/matchStyles";

/**
 * PlayerRow component - Displays a single player in a match
 * @param {Object} participant - Player data
 * @param {number} position - Player position (1 or 2)
 * @param {boolean} isFirstPlayer - Whether this is the first player row
 */
const PlayerRow = ({ participant, position, isFirstPlayer = false }) => {
  const isWinner = participant?.isWinner || false;
  const playerName = participant?.name || "TBD";
  const score = participant?.resultText || "0";

  return (
    <div style={getPlayerRowStyles(isFirstPlayer)}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
          flex: 1,
        }}
      >
        <span style={getPositionBadgeStyles(isWinner)}>{position}</span>
        <span style={getPlayerNameStyles(isWinner)}>{playerName}</span>
      </div>
      <span style={getScoreStyles(isWinner)}>{score}</span>
    </div>
  );
};

export default PlayerRow;
