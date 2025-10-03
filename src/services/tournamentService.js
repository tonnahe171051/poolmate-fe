import axiosInstance from "./axiosConfig";

// Tournament Service for handling tournament-related API calls
const tournamentService = {
  // Create new tournament (POST /api/Tournaments)
  createTournament: async (tournamentData) => {
    try {
      const response = await axiosInstance.post("/Tournaments", tournamentData);
      return response.data;
    } catch (error) {
      console.error("Error creating tournament:", error);
      throw error;
    }
  },

  // Get tournament by ID (GET /api/Tournaments/{id})
  getTournament: async (id) => {
    try {
      const response = await axiosInstance.get(`/Tournaments/${id}`);
      return response.data;
    } catch (error) {
      console.error("Error fetching tournament:", error);
      throw error;
    }
  },

  // Update tournament (PUT /api/Tournaments/{id})
  updateTournament: async (id, tournamentData) => {
    try {
      const response = await axiosInstance.put(
        `/Tournaments/${id}`,
        tournamentData
      );
      return response.data;
    } catch (error) {
      console.error("Error updating tournament:", error);
      throw error;
    }
  },

  // Preview payout (POST /api/Tournaments/payout/preview)
  previewPayout: async (payoutData) => {
    try {
      const response = await axiosInstance.post(
        "/Tournaments/payout/preview",
        payoutData
      );
      return response.data;
    } catch (error) {
      console.error("Error previewing payout:", error);
      throw error;
    }
  },

  // Get payout templates (GET /api/Tournaments/payout-templates)
  getPayoutTemplates: async () => {
    try {
      const response = await axiosInstance.get("/Tournaments/payout-templates");
      return response.data;
    } catch (error) {
      console.error("Error fetching payout templates:", error);
      throw error;
    }
  },

  // Get tournaments list (GET /api/Tournaments)
  getTournaments: async (params = {}) => {
    try {
      const queryParams = new URLSearchParams();
      if (params.gameType) queryParams.append("gameType", params.gameType);
      if (params.pageIndex) queryParams.append("pageIndex", params.pageIndex);
      if (params.pageSize) queryParams.append("pageSize", params.pageSize);

      const response = await axiosInstance.get(
        `/Tournaments?${queryParams.toString()}`
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching tournaments:", error);
      throw error;
    }
  },

  // Start tournament (POST /api/Tournaments/{id}/start)
  startTournament: async (id) => {
    try {
      const response = await axiosInstance.post(`/Tournaments/${id}/start`);
      return response.data;
    } catch (error) {
      console.error("Error starting tournament:", error);
      throw error;
    }
  },

  // End tournament (POST /api/Tournaments/{id}/end)
  endTournament: async (id) => {
    try {
      const response = await axiosInstance.post(`/Tournaments/${id}/end`);
      return response.data;
    } catch (error) {
      console.error("Error ending tournament:", error);
      throw error;
    }
  },

  // Update flyer (PATCH /api/Tournaments/{id}/flyer)
  updateFlyer: async (id, flyerData) => {
    try {
      const response = await axiosInstance.patch(
        `/Tournaments/${id}/flyer`,
        flyerData
      );
      return response.data;
    } catch (error) {
      console.error("Error updating flyer:", error);
      throw error;
    }
  },
};

export default tournamentService;
