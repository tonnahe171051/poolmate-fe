/**
 * Helper functions for bracket operations
 */

/**
 * Get next power of 2
 * @param {number} n - Input number
 * @returns {number} Next power of 2
 */
export const nextPow2 = (n) => {
  if (n < 1) return 1;
  let p = 1;
  while (p < n) p <<= 1;
  return p;
};

/**
 * Format datetime to "HH:mm - DD-MM-YYYY"
 * @param {string} dateString - ISO date string
 * @returns {string|null} Formatted date string
 */
export const formatMatchTime = (dateString) => {
  if (!dateString) return null;

  try {
    const date = new Date(dateString);

    // Check if valid date
    if (isNaN(date.getTime())) return null;

    const hours = date.getHours().toString().padStart(2, "0");
    const minutes = date.getMinutes().toString().padStart(2, "0");
    const day = date.getDate().toString().padStart(2, "0");
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const year = date.getFullYear();

    return `${hours}:${minutes} - ${day}-${month}-${year}`;
  } catch (error) {
    console.error("Error formatting date:", error);
    return null;
  }
};

/**
 * Get match status display text
 * @param {string} status - Match status
 * @returns {string} Display text
 */
export const getMatchStatusText = (status) => {
  switch (status) {
    case "NotStarted":
      return "Not Started";
    case "InProgress":
      return "In Progress";
    case "Completed":
      return "Completed";
    case "Cancelled":
      return "Cancelled";
    default:
      return "";
  }
};

/**
 * Get status tag color for Ant Design Tag
 * @param {string} status - Match status
 * @returns {string} Color name
 */
export const getStatusTagColor = (status) => {
  switch (status) {
    case "NotStarted":
      return "default";
    case "InProgress":
      return "processing";
    case "Completed":
      return "success";
    case "Cancelled":
      return "error";
    default:
      return "default";
  }
};

/**
 * Find actual match from API data
 * @param {string} matchId - Match ID to find
 * @param {Object} apiData - API data object
 * @returns {Object|null} Found match or null
 */
export const findActualMatch = (matchId, apiData) => {
  if (!apiData?.stage?.brackets) return null;

  for (const bracket of apiData.stage.brackets) {
    for (const round of bracket.rounds || []) {
      const match = round.matches?.find((m) => m.id === matchId);
      if (match) return match;
    }
  }
  return null;
};

/**
 * Enhance match with participant data
 * @param {Object} match - Match object
 * @returns {Object} Enhanced match
 */
export const enhanceMatchParticipants = (match) => {
  if (!match || !match.participants) return match;

  return {
    ...match,
    participants: match.participants.map((p) => ({
      ...p,
      name: p?.name || "TBD",
      isWinner: p?.isWinner || false,
      resultText: p?.resultText !== undefined ? String(p.resultText) : "0",
    })),
  };
};
