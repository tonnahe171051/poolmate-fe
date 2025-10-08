import axiosInstance from "./axiosConfig";

const tournamentPlayerService = {
  // Add single player to tournament
  addPlayer: async (tournamentId, playerData) => {
    try {
      const response = await axiosInstance.post(
        `/Tournaments/${tournamentId}/players`,
        playerData
      );
      return response.data;
    } catch (error) {
      console.error("Error adding player:", error);
      throw error;
    }
  },

  // Get tournament players
  getTournamentPlayers: async (tournamentId, searchName = null) => {
    try {
      const params = {};
      if (searchName) {
        params.searchName = searchName;
      }
      const response = await axiosInstance.get(
        `/Tournaments/${tournamentId}/players`,
        { params }
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching tournament players:", error);
      throw error;
    }
  },

  // Search players
  searchPlayers: async (query, limit = 10) => {
    try {
      const response = await axiosInstance.get(`/Tournaments/players/search`, {
        params: { q: query, limit },
      });
      return response.data;
    } catch (error) {
      console.error("Error searching players:", error);
      throw error;
    }
  },
};

export default tournamentPlayerService;
