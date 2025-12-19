import axiosInstance from "./axiosConfig";

/**
 * Live Score Service - Quản lý live scoring cho matches
 */
const liveScoreService = {
  /**
   * Generate table token for scoring access
   * POST /api/livescore/tournaments/{tournamentId}/tables/{tableId}/token
   */
  generateTableToken: async (tournamentId, tableId, lifetimeMinutes = null) => {
    try {
      const response = await axiosInstance.post(
        `/livescore/tournaments/${tournamentId}/tables/${tableId}/token`,
        { lifetimeMinutes }
      );
      return response.data;
    } catch (error) {
      console.error("Error generating table token:", error);
      throw error;
    }
  },

  /**
   * Get active match for a specific table
   * GET /api/livescore/tournaments/{tournamentId}/tables/{tableId}/match
   * @param {string} tableToken - Optional table access token for unauthorized access
   */
  getActiveMatchForTable: async (tournamentId, tableId, tableToken = null) => {
    try {
      const config = {};

      // If table token provided, send it in Authorization header
      if (tableToken) {
        config.headers = {
          Authorization: `Bearer ${tableToken}`,
        };
      }

      const response = await axiosInstance.get(
        `/livescore/tournaments/${tournamentId}/tables/${tableId}/match`,
        config
      );
      return response.data;
    } catch (error) {
      if (error.response?.status === 204) {
        // No active match on this table
        return null;
      }
      console.error("Error fetching active match:", error);
      throw error;
    }
  },

  /**
   * Update live score (rack-by-rack scoring)
   * POST /api/livescore/matches/{matchId}/score
   * @param {object} scoreData - Score data (scoreP1, scoreP2, rowVersion)
   * @param {string} tableToken - Optional table access token for unauthorized access
   */
  updateLiveScore: async (matchId, scoreData, tableToken = null) => {
    try {
      const config = {};

      // If table token provided, send it in Authorization header
      if (tableToken) {
        config.headers = {
          Authorization: `Bearer ${tableToken}`,
        };
      }

      // Remove tableToken from body if it exists (shouldn't be in body)
      const { tableToken: _, ...cleanScoreData } = scoreData;

      const response = await axiosInstance.post(
        `/livescore/matches/${matchId}/score`,
        cleanScoreData,
        config
      );
      return response.data;
    } catch (error) {
      console.error("Error updating live score:", error);
      throw error;
    }
  },

  /**
   * Complete match
   * POST /api/livescore/matches/{matchId}/complete
   * @param {object} completeData - Complete data (scoreP1, scoreP2, raceTo, rowVersion)
   * @param {string} tableToken - Optional table access token for unauthorized access
   */
  completeMatch: async (matchId, completeData, tableToken = null) => {
    try {
      const config = {};

      // If table token provided, send it in Authorization header
      if (tableToken) {
        config.headers = {
          Authorization: `Bearer ${tableToken}`,
        };
      }

      // Remove tableToken from body if it exists (shouldn't be in body)
      const { tableToken: _, ...cleanCompleteData } = completeData;

      const response = await axiosInstance.post(
        `/livescore/matches/${matchId}/complete`,
        cleanCompleteData,
        config
      );
      return response.data;
    } catch (error) {
      console.error("Error completing match:", error);
      throw error;
    }
  },
};

export default liveScoreService;
