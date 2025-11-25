/**
 * Styling constants for bracket matches
 */

export const MATCH_STYLES = {
  // Colors
  PRIMARY_COLOR: "#E5B300",
  WINNER_TEXT: "#1a1a1a",
  LOSER_TEXT: "#333",
  SCORE_COLOR_WINNER: "#E5B300",
  SCORE_COLOR_LOSER: "#666",
  POSITION_BADGE_BG_WINNER: "#E5B300",
  POSITION_BADGE_BG_LOSER: "#f5f5f5",
  POSITION_BADGE_TEXT_WINNER: "#fff",
  POSITION_BADGE_TEXT_LOSER: "#666",
  BORDER_COLOR: "#e0e0e0",
  DROP_ZONE_BG: "rgba(229, 179, 0, 0.05)",
  DROP_ZONE_BORDER: "#E5B300",
  DROP_ZONE_BG_HOVER: "rgba(229, 179, 0, 0.15)",

  // Match container
  MATCH_BG: "#fff",
  MATCH_BORDER: "2px solid #E5B300",
  MATCH_BORDER_RADIUS: "6px",
  MATCH_PADDING: "6px 10px",
  MATCH_MIN_HEIGHT: "85px",
  MATCH_SHADOW: "0 2px 4px rgba(0,0,0,0.08)",

  // Typography
  MATCH_NUMBER_SIZE: "14px",
  MATCH_NUMBER_WEIGHT: "700",
  PLAYER_NAME_SIZE: "13px",
  PLAYER_NAME_WEIGHT_WINNER: "700",
  PLAYER_NAME_WEIGHT_LOSER: "500",
  SCORE_SIZE: "15px",
  SCORE_WEIGHT: "700",
  STATUS_SIZE: "10px",
  POSITION_BADGE_SIZE: "11px",
  POSITION_BADGE_WEIGHT: "600",
};

/**
 * Get match container styles
 */
export const getMatchContainerStyles = (
  isClickable = false,
  isInteractive = false
) => ({
  position: "relative",
  cursor: isClickable ? "pointer" : "default",
  width: "100%",
  height: "auto",
  minHeight: "100%",
  display: "flex",
  alignItems: "center",
  gap: "8px",
  opacity: isInteractive ? 1 : 0.6,
});

/**
 * Get match number styles
 */
export const getMatchNumberStyles = () => ({
  fontSize: MATCH_STYLES.MATCH_NUMBER_SIZE,
  fontWeight: MATCH_STYLES.MATCH_NUMBER_WEIGHT,
  color: MATCH_STYLES.PRIMARY_COLOR,
  minWidth: "24px",
  textAlign: "center",
});

/**
 * Get match box styles
 */
export const getMatchBoxStyles = (hasStatus = false) => ({
  background: MATCH_STYLES.MATCH_BG,
  border: MATCH_STYLES.MATCH_BORDER,
  borderRadius: MATCH_STYLES.MATCH_BORDER_RADIUS,
  padding: MATCH_STYLES.MATCH_PADDING,
  paddingTop: hasStatus ? "22px" : "6px",
  paddingBottom: "6px",
  minHeight: MATCH_STYLES.MATCH_MIN_HEIGHT,
  display: "flex",
  flexDirection: "column",
  justifyContent: "space-between",
  boxShadow: MATCH_STYLES.MATCH_SHADOW,
  flex: 1,
  position: "relative",
  overflow: "visible",
});

/**
 * Get status badge styles
 */
export const getStatusBadgeStyles = () => ({
  position: "absolute",
  top: "4px",
  right: "4px",
  margin: 0,
  fontSize: MATCH_STYLES.STATUS_SIZE,
  lineHeight: "16px",
  padding: "0 6px",
  zIndex: 1,
});

/**
 * Get player row styles
 */
export const getPlayerRowStyles = (isFirstPlayer = true) => ({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  padding: "2px 0",
  borderBottom: isFirstPlayer
    ? `1px solid ${MATCH_STYLES.BORDER_COLOR}`
    : "none",
});

/**
 * Get position badge styles
 */
export const getPositionBadgeStyles = (isWinner = false) => ({
  background: isWinner
    ? MATCH_STYLES.POSITION_BADGE_BG_WINNER
    : MATCH_STYLES.POSITION_BADGE_BG_LOSER,
  color: isWinner
    ? MATCH_STYLES.POSITION_BADGE_TEXT_WINNER
    : MATCH_STYLES.POSITION_BADGE_TEXT_LOSER,
  padding: "1px 6px",
  borderRadius: "3px",
  fontSize: MATCH_STYLES.POSITION_BADGE_SIZE,
  fontWeight: MATCH_STYLES.POSITION_BADGE_WEIGHT,
  minWidth: "24px",
  textAlign: "center",
});

/**
 * Get player name styles
 */
export const getPlayerNameStyles = (isWinner = false) => ({
  fontSize: MATCH_STYLES.PLAYER_NAME_SIZE,
  fontWeight: isWinner
    ? MATCH_STYLES.PLAYER_NAME_WEIGHT_WINNER
    : MATCH_STYLES.PLAYER_NAME_WEIGHT_LOSER,
  color: isWinner ? MATCH_STYLES.WINNER_TEXT : MATCH_STYLES.LOSER_TEXT,
  flex: 1,
});

/**
 * Get score styles
 */
export const getScoreStyles = (isWinner = false) => ({
  fontSize: MATCH_STYLES.SCORE_SIZE,
  fontWeight: MATCH_STYLES.SCORE_WEIGHT,
  color: isWinner
    ? MATCH_STYLES.SCORE_COLOR_WINNER
    : MATCH_STYLES.SCORE_COLOR_LOSER,
  minWidth: "20px",
  textAlign: "right",
});

/**
 * Get drop zone styles
 */
export const getDropZoneStyles = (isOver = false) => ({
  position: "absolute",
  inset: 0,
  border: `2px dashed ${MATCH_STYLES.DROP_ZONE_BORDER}`,
  borderRadius: "6px",
  background: isOver
    ? MATCH_STYLES.DROP_ZONE_BG_HOVER
    : MATCH_STYLES.DROP_ZONE_BG,
  pointerEvents: "all",
  transition: "all 0.2s",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  zIndex: 10,
});

/**
 * Get drop indicator styles
 */
export const getDropIndicatorStyles = () => ({
  position: "absolute",
  top: "-8px",
  right: "-8px",
  width: "16px",
  height: "16px",
  background: "#52c41a",
  borderRadius: "50%",
  border: "2px solid white",
  zIndex: 11,
});
