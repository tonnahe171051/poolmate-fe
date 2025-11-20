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
      console.error("Error fetching my tournaments:", error);
      throw error;
    }
  },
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

  // Get tournament detail by ID (GET /api/Tournaments/{id})
  getTournament: async (id) => {
    try {
      const response = await axiosInstance.get(`/Tournaments/${id}`);
      return response.data;
    } catch (error) {
      console.error("Error fetching tournament:", error);

      if (error.response) {
        console.error("Response status:", error.response.status);
        console.error("Response data:", error.response.data);
      }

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

  // Delete tournament (DELETE /api/Tournaments/{id})
  deleteTournament: async (id) => {
    try {
      const response = await axiosInstance.delete(`/Tournaments/${id}`);
      return response.data;
    } catch (error) {
      console.error("Error deleting tournament:", error);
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
      console.error(
        "Error fetching tournaments:",
        error.response || error.message
      );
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
      console.error("Error fetching tournament detail:", error);

      if (error.response) {
        console.error("Response status:", error.response.status);
        console.error("Response data:", error.response.data);
      }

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

  // Preview bracket (GET /api/Tournaments/{id}/bracket/preview)
  previewBracket: async (id) => {
    try {
      const response = await axiosInstance.get(
        `/Tournaments/${id}/bracket/preview`
      );
      return response.data;
    } catch (error) {
      console.error("Error previewing bracket:", error);
      throw error;
    }
  },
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
      console.error("Error fetching my tournaments:", error);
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
      console.error("Error creating bracket:", error);
      throw error;
    }
  },

  // Get tournament players (GET /api/Tournaments/{id}/players)
  getTournamentPlayers: async (tournamentId) => {
    try {
      const response = await axiosInstance.get(
        `/Tournaments/${tournamentId}/players`
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching tournament players:", error);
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
};

export default tournamentService;
