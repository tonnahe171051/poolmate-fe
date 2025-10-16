import axiosInstance from "./axiosConfig";

const fargoService = {
  // Batch search Fargo ratings for multiple players
  batchSearchFargoRatings: async (players) => {
    try {
      const requests = players.map((player) => ({
        tournamentPlayerId: player.id,
        playerName:
          player.name || `${player.firstName} ${player.lastName}`.trim(),
      }));

      const response = await axiosInstance.post(
        "/FargoRating/batch-search-fargo",
        requests
      );
      return response.data;
    } catch (error) {
      console.error("Error batch searching Fargo ratings:", error);
      throw error;
    }
  },

  // Apply selected Fargo ratings to tournament players
  applyFargoRatings: async (tournamentId, applyRequests) => {
    try {
      const response = await axiosInstance.post("/FargoRating/apply", {
        tournamentId: tournamentId,
        requests: applyRequests,
      });
      return response.data;
    } catch (error) {
      console.error("Error applying Fargo ratings:", error);
      throw error;
    }
  },
};

export default fargoService;
