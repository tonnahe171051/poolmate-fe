import axiosInstance from "./axiosConfig";

const playerService = {
  /**
   * Create player profile for current user
   * POST /api/players
   */
  createPlayerProfile: async () => {
    try {
      const response = await axiosInstance.post("/players");
      return response.data.data;
    } catch (error) {
      console.error("Create player profile error:", error);
      throw error.response?.data || error;
    }
  },

  /**
   * Get my player profiles
   * GET /api/players/my-profiles
   */
  getMyProfiles: async () => {
    try {
      const response = await axiosInstance.get("/players/my-profiles");
      return response.data.data;
    } catch (error) {
      console.error("Get my profiles error:", error);
      throw error.response?.data || error;
    }
  },

  /**
   * Get player profile by ID
   * GET /api/players/{id}
   */
  getPlayerById: async (playerId) => {
    try {
      const response = await axiosInstance.get(`/players/${playerId}`);
      return response.data.data;
    } catch (error) {
      console.error("Get player by ID error:", error);
      throw error.response?.data || error;
    }
  },
};

export default playerService;
