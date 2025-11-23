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
   */
  getActiveMatchForTable: async (tournamentId, tableId) => {
    try {
      const response = await axiosInstance.get(
        `/livescore/tournaments/${tournamentId}/tables/${tableId}/match`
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
   */
  updateLiveScore: async (matchId, scoreData) => {
    try {
      const response = await axiosInstance.post(
        `/livescore/matches/${matchId}/score`,
        scoreData
      );
      return response.data;
    } catch (error) {
      console.error("Error updating live score:", error);
      throw error;
    }
  },
};

export default liveScoreService;
