import axiosInstance from "./axiosConfig";

// Tournament Service for handling tournament-related API calls
const tournamentService = {
  // Get my tournaments (GET /api/Tournaments/my-tournaments)
  getMyTournaments: async (
    searchName = null,
    status = null,
    pageIndex = 1,
    pageSize = 10
  ) => {
    try {
      const params = { pageIndex, pageSize };
      if (searchName) params.searchName = searchName;
      if (status) params.status = status;

      const response = await axiosInstance.get("/Tournaments/my-tournaments", {
        params,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  // Create new tournament (POST /api/Tournaments)
  createTournament: async (tournamentData) => {
    try {
      const response = await axiosInstance.post("/Tournaments", tournamentData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get tournament detail by ID (GET /api/Tournaments/{id})
  getTournament: async (id) => {
    try {
      const response = await axiosInstance.get(`/Tournaments/${id}`);
      return response.data;
    } catch (error) {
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
      throw error;
    }
  },

  // Delete tournament (DELETE /api/Tournaments/{id})
  deleteTournament: async (id) => {
    try {
      const response = await axiosInstance.delete(`/Tournaments/${id}`);
      return response.data;
    } catch (error) {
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
      throw error;
    }
  },

  // Get payout templates (GET /api/Tournaments/payout-templates)
  getPayoutTemplates: async () => {
    try {
      const response = await axiosInstance.get("/Tournaments/payout-templates");
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get public tournaments (GET /api/Tournaments)
  getTournaments: async (
    searchName = null,
    status = null,
    gameType = null,
    pageIndex = 1,
    pageSize = 10
  ) => {
    try {
      const params = { pageIndex, pageSize };
      if (searchName) params.searchName = searchName;
      if (gameType) params.gameType = gameType;
      if (status) params.status = status;

      const response = await axiosInstance.get("/Tournaments", { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get tournament detail/overview by ID (GET /api/Tournaments/{id})
  // This returns comprehensive tournament information for overview page
  getTournamentDetail: async (id) => {
    try {
      const response = await axiosInstance.get(`/Tournaments/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get tournament players (GET /api/Tournaments/{id}/players)
  getTournamentPlayers: async (id) => {
    try {
      const response = await axiosInstance.get(`/Tournaments/${id}/players`);
      return response.data;
    } catch (error) {
      console.error("Error fetching tournament players:", error);
      throw error;
    }
  },

  getDefaultImage: (gameType) => {
    const imageMap = {
      EightBall:
        "https://digitalpool.com/static/media/tournament-thumb-8ball.8c9fe4916e098d3cee60.png",
      NineBall:
        "https://digitalpool.com/static/media/tournament-thumb-9ball.123fcc2925eb8acc5263.png",
      TenBall:
        "https://digitalpool.com/static/media/tournament-thumb-10ball.3f195aa5eecec9e4379f.png",
    };
    return imageMap[gameType] || imageMap.EightBall;
  },

  // Get existing bracket (GET /api/Tournaments/{id}/bracket)
  getBracket: async (id) => {
    try {
      const response = await axiosInstance.get(`/Tournaments/${id}/bracket`);
      return response.data;
    } catch (error) {
      console.error("Error fetching bracket:", error);
      throw error;
    }
  },

  // Get winners bracket (GET /api/Tournaments/{id}/bracket/winners)
  getBracketWinners: async (id) => {
    try {
      const response = await axiosInstance.get(
        `/Tournaments/${id}/bracket/winners`
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching winners bracket:", error);
      throw error;
    }
  },

  // Get losers bracket (GET /api/Tournaments/{id}/bracket/losers)
  getBracketLosers: async (id) => {
    try {
      const response = await axiosInstance.get(
        `/Tournaments/${id}/bracket/losers`
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching losers bracket:", error);
      throw error;
    }
  },

  // Preview bracket (GET /api/Tournaments/{id}/bracket/preview)
  previewBracket: async (id) => {
    try {
      const response = await axiosInstance.get(
        `/Tournaments/${id}/bracket/preview`
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Preview next stage (GET /api/Tournaments/{id}/stages/{stageNo}/preview)
  previewStage: async (tournamentId, stageNo) => {
    try {
      const response = await axiosInstance.get(
        `/Tournaments/${tournamentId}/stages/${stageNo}/preview`
      );
      return response.data;
    } catch (error) {
      console.error(`Error previewing stage ${stageNo}:`, error);
      throw error;
    }
  },

  // Create bracket (POST /api/Tournaments/{id}/bracket/create)
  createBracket: async (tournamentId, data = null) => {
    try {
      const payload = data || { type: "Automatic" };
      const config = {
        headers: { "Content-Type": "application/json" },
      };

      const response = await axiosInstance.post(
        `/Tournaments/${tournamentId}/bracket/create`,
        payload,
        config
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Complete stage (POST /api/tournaments/{tournamentId}/stages/{stageNo}/complete)
  // When completing the final stage, tournament will auto-complete
  completeStage: async (tournamentId, stageNo, payload) => {
    try {
      console.log(
        `🚀 Calling POST /api/Tournaments/${tournamentId}/stages/${stageNo}/complete`
      );
      console.log("📦 Payload:", JSON.stringify(payload));
      console.log("📊 Payload type:", typeof payload);
      console.log(
        "📊 Is empty object?",
        payload === null
          ? "null"
          : Object.keys(payload || {}).length === 0
          ? "yes"
          : "no"
      );

      const config = {
        headers: {
          "Content-Type": "application/json",
        },
      };

      const response = await axiosInstance.post(
        `/Tournaments/${tournamentId}/stages/${stageNo}/complete`,
        payload, // Always send payload (even if empty object {})
        config
      );

      console.log("✅ Complete stage response:", response.data);
      return response.data;
    } catch (error) {
      console.error("❌ Error completing stage:", error);
      console.error("🐞 Response data:", error.response?.data);
      console.error("🐞 Response status:", error.response?.status);
      console.error("🐞 Request config:", error.config);
      throw error;
    }
  },

  // Update match (PUT /api/Matches/{id})
  updateMatch: async (matchId, updateData) => {
    try {
      const response = await axiosInstance.put(
        `/Matches/${matchId}`,
        updateData
      );
      return response.data;
    } catch (error) {
      console.error("Error updating match:", error);
      throw error;
    }
  },

  // Correct match result (POST /api/Matches/{id}/correct-result)
  correctMatchResult: async (matchId, correctionData) => {
    try {
      const response = await axiosInstance.post(
        `/Matches/${matchId}/correct-result`,
        correctionData
      );
      return response.data;
    } catch (error) {
      console.error("Error correcting match result:", error);
      throw error;
    }
  },

  // Get tournament tables (GET /api/Tournaments/{id}/tables)
  getTournamentTables: async (tournamentId) => {
    try {
      const response = await axiosInstance.get(
        `/Tournaments/${tournamentId}/tables`
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching tournament tables:", error);
      throw error;
    }
  },

  // Start tournament (POST /api/tournaments/{id}/start)
  startTournament: async (tournamentId) => {
    try {
      const response = await axiosInstance.post(
        `/Tournaments/${tournamentId}/start`
      );
      return response.data;
    } catch (error) {
      console.error("Error starting tournament:", error);
      throw error;
    }
  },

  // Get tournament status summary (GET /api/tournaments/{id}/status-summary)
  getStatusSummary: async (tournamentId) => {
    try {
      const response = await axiosInstance.get(
        `/Tournaments/${tournamentId}/status-summary`
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching status summary:", error);
      throw error;
    }
  },

  // Get player stats
  getPlayerStats: async (tournamentId) => {
    try {
      const response = await axiosInstance.get(
        `/Tournaments/${tournamentId}/players/stats`
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching player stats:", error);
      throw error;
    }
  },

  // Reset bracket
  resetBracket: async (tournamentId) => {
    try {
      const response = await axiosInstance.post(
        `/Tournaments/${tournamentId}/bracket/reset`
      );
      return response.data;
    } catch (error) {
      console.error("Error resetting bracket:", error);
      throw error;
    }
  },

  // ========== TOURNAMENT REGISTRATION APIS ==========

  /**
   * Self-register for a tournament (requires player profile)
   * POST /api/tournaments/{id}/register
   * @param {number} tournamentId - Tournament ID
   * @param {Object} data - { displayName, nickname?, email?, phone?, country?, city? }
   * @returns {Promise<Object>} { id, message }
   */
  registerForTournament: async (tournamentId, data) => {
    try {
      const response = await axiosInstance.post(
        `/Tournaments/${tournamentId}/register`,
        data
      );
      return response.data;
    } catch (error) {
      console.error("Error registering for tournament:", error);
      throw error;
    }
  },

  // ========== BULK IMPORT PLAYERS FROM EXCEL ==========

  /**
   * Import players from Excel file
   * POST /api/Tournaments/{id}/players/import-excel
   * @param {number} tournamentId - Tournament ID
   * @param {File} file - Excel file (.xlsx or .xls)
   * @returns {Promise<Object>} { addedCount, skipped: [] }
   */
  importPlayersFromExcel: async (tournamentId, file) => {
    try {
      const formData = new FormData();
      formData.append("File", file);

      const response = await axiosInstance.post(
        `/Tournaments/${tournamentId}/players/import-excel`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
      return response.data;
    } catch (error) {
      console.error("Error importing players from Excel:", error);
      throw error;
    }
  },

  /**
   * Download Excel template for players import
   * GET /api/Tournaments/template/players
   * @returns {Promise<Blob>} Excel file blob
   */
  downloadPlayersTemplate: async () => {
    try {
      const response = await axiosInstance.get(
        "/Tournaments/template/players",
        {
          responseType: "blob",
        }
      );
      return response.data;
    } catch (error) {
      console.error("Error downloading players template:", error);
      throw error;
    }
  },
};

export default tournamentService;
