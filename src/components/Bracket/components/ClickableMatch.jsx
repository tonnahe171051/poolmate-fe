import React, { useMemo } from "react";
import { Match } from "@g-loot/react-tournament-brackets";
import CustomStyledMatch from "./CustomStyledMatch";
import {
  enhanceMatchParticipants,
  findActualMatch,
} from "../utils/bracketHelpers";

/**
 * ClickableMatch - Simple clickable match component without drag-drop
 */
const ClickableMatch = ({ match, onMatchClick, apiData, ...restProps }) => {
  // Enhance match participants (must be called before any early return)
  const enhancedMatch = useMemo(() => enhanceMatchParticipants(match), [match]);

  // Add click handler for non-API matches
  const handleMatchClick = (e) => {
    e?.stopPropagation();
    if (onMatchClick && match) {
      const actualMatch =
        match.apiMatchData ||
        findActualMatch(match.id || match.matchId, apiData);
      onMatchClick(actualMatch || match);
    }
  };

  // Always use custom styled match when we have API data or click handler
  if (apiData || onMatchClick) {
    return <CustomStyledMatch match={match} onMatchClick={onMatchClick} />;
  }

  return (
    <div
      style={{
        position: "relative",
        cursor: onMatchClick ? "pointer" : "default",
      }}
      onClick={handleMatchClick}
      role="button"
      tabIndex={0}
      onKeyPress={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          handleMatchClick(e);
        }
      }}
    >
      <Match {...restProps} match={enhancedMatch} />
    </div>
  );
};

export default ClickableMatch;
