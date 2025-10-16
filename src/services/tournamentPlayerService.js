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

  // Add multiple players (bulk add by lines)
  addMultiplePlayers: async (tournamentId, data) => {
    try {
      const response = await axiosInstance.post(
        `/Tournaments/${tournamentId}/players/bulk-lines`,
        data
      );
      return response.data;
    } catch (error) {
      console.error("Error adding multiple players:", error);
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

  // Search players in global database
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

  // Link tournament player with existing player
  linkPlayer: async (tournamentId, tpId, data) => {
    try {
      const response = await axiosInstance.post(
        `/Tournaments/${tournamentId}/players/${tpId}/link`,
        data
      );
      return response.data;
    } catch (error) {
      console.error("Error linking player:", error);
      throw error;
    }
  },

  // Unlink tournament player from player record
  unlinkPlayer: async (tournamentId, tpId) => {
    try {
      const response = await axiosInstance.post(
        `/Tournaments/${tournamentId}/players/${tpId}/unlink`
      );
      return response.data;
    } catch (error) {
      console.error("Error unlinking player:", error);
      throw error;
    }
  },

  // Create player profile from snapshot and link
  createProfileFromSnapshot: async (tournamentId, tpId, data) => {
    try {
      const response = await axiosInstance.post(
        `/Tournaments/${tournamentId}/players/${tpId}/create-profile`,
        data
      );
      return response.data;
    } catch (error) {
      console.error("Error creating player profile:", error);
      throw error;
    }
  },

  // Update tournament player
  updatePlayer: async (tournamentId, tpId, playerData) => {
    try {
      const response = await axiosInstance.put(
        `/Tournaments/${tournamentId}/players/${tpId}`,
        playerData
      );
      return response.data;
    } catch (error) {
      console.error("Error updating player:", error);
      throw error;
    }
  },

  // Delete tournament players
  deletePlayers: async (tournamentId, playerIds) => {
    try {
      const response = await axiosInstance.delete(
        `/Tournaments/${tournamentId}/players`,
        {
          data: { playerIds },
        }
      );
      return response.data;
    } catch (error) {
      console.error("Error deleting players:", error);
      throw error;
    }
  },
};

export default tournamentPlayerService;
