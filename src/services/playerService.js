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
   * Get player profile by ID (legacy - use getPlayerBySlug instead)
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

  /**
   * Get player profile by slug (public endpoint)
   * GET /api/players/{slug}
   */
  getPlayerBySlug: async (slug) => {
    try {
      const response = await axiosInstance.get(`/players/${slug}`);
      return response.data.data;
    } catch (error) {
      console.error("Get player by slug error:", error);
      throw error.response?.data || error;
    }
  },

  /**
   * Get all players with pagination, search, and filter (public endpoint)
   * GET /api/players?pageIndex=1&pageSize=20&searchTerm=john&country=USA&hasSkillLevel=true
   */
  getPlayers: async (params = {}) => {
    try {
      const { pageIndex = 1, pageSize = 20, searchTerm, country, hasSkillLevel } = params;
      const response = await axiosInstance.get("/players", {
        params: {
          pageIndex,
          pageSize,
          ...(searchTerm && { searchTerm }),
          ...(country && { country }),
          ...(hasSkillLevel !== undefined && { hasSkillLevel }),
        }
      });
      console.log("🔍 playerService.getPlayers response:", {
        full: response.data,
        data: response.data.data,
        items: response.data.data?.items,
        totalCount: response.data.data?.totalCount
      });
      return response.data.data;
    } catch (error) {
      console.error("Get players error:", error);
      throw error.response?.data || error;
    }
  },

  /**
   * Get my match history (completed matches)
   * GET /api/players/my-matches?pageIndex=1&pageSize=20
   */
  getMyMatches: async (pageIndex = 1, pageSize = 20) => {
    try {
      const response = await axiosInstance.get("/players/my-matches", {
        params: {
          pageIndex,
          pageSize
        }
      });
      return response.data.data;
    } catch (error) {
      console.error("Get my matches error:", error);
      throw error.response?.data || error;
    }
  },

  /**
   * Get my stats (authenticated)
   * GET /api/players/my-stats
   */
  getMyStats: async () => {
    try {
      const response = await axiosInstance.get("/players/my-stats");
      return response.data.data;
    } catch (error) {
      console.error("Get my stats error:", error);
      throw error.response?.data || error;
    }
  },

  /**
   * Get my tournaments (authenticated)
   * GET /api/players/my-tournaments?pageIndex=1&pageSize=20
   */
  getMyTournaments: async (pageIndex = 1, pageSize = 20) => {
    try {
      const response = await axiosInstance.get("/players/my-tournaments", {
        params: {
          pageIndex,
          pageSize
        }
      });
      return response.data.data;
    } catch (error) {
      console.error("Get my tournaments error:", error);
      throw error.response?.data || error;
    }
  },

  /**
   * Get player matches by playerId (public endpoint)
   * GET /api/players/{playerId}/matches?pageIndex=1&pageSize=20
   */
  getPlayerMatches: async (playerId, pageIndex = 1, pageSize = 20) => {
    try {
      const response = await axiosInstance.get(`/players/${playerId}/matches`, {
        params: {
          pageIndex,
          pageSize
        }
      });
      return response.data.data;
    } catch (error) {
      console.error("Get player matches error:", error);
      throw error.response?.data || error;
    }
  },

  /**
   * Get player stats by playerId (public endpoint)
   * GET /api/players/{playerId}/stats
   */
  getPlayerStats: async (playerId) => {
    try {
      const response = await axiosInstance.get(`/players/${playerId}/stats`);
      return response.data.data;
    } catch (error) {
      console.error("Get player stats error:", error);
      throw error.response?.data || error;
    }
  },

  /**
   * Get player tournaments by playerId (public endpoint)
   * GET /api/players/{playerId}/tournaments?pageIndex=1&pageSize=20
   */
  getPlayerTournaments: async (playerId, pageIndex = 1, pageSize = 20) => {
    try {
      const response = await axiosInstance.get(`/players/${playerId}/tournaments`, {
        params: {
          pageIndex,
          pageSize
        }
      });
      return response.data.data;
    } catch (error) {
      console.error("Get player tournaments error:", error);
      throw error.response?.data || error;
    }
  },
};

export default playerService;
