import axiosInstance from "./axiosConfig";

// Helper function to handle API response
const handleResponse = (response) => {
  if (response.data && response.data.success === false) {
    const error = new Error(response.data.message || "Operation failed");
    error.response = { data: response.data };
    throw error;
  }
  return response.data;
};

// Payout Service for handling payout-related API calls
const payoutService = {
  // Get payout templates (GET /api/payouts/templates)
  getPayoutTemplates: async () => {
    try {
      const response = await axiosInstance.get("/payouts/templates");
      return handleResponse(response);
    } catch (error) {
      console.error("Error fetching payout templates:", error);
      throw error;
    }
  },

  // Delete payout template (DELETE /api/payouts/templates/{id})
  deletePayoutTemplate: async (id) => {
    try {
      const response = await axiosInstance.delete(`/payouts/templates/${id}`);
      return handleResponse(response);
    } catch (error) {
      console.error("Error deleting payout template:", error);
      throw error;
    }
  },

  // Create payout template (POST /api/payouts/templates)
  createPayoutTemplate: async (templateData) => {
    try {
      const response = await axiosInstance.post("/payouts/templates", {
        name: templateData.name,
        minPlayers: templateData.minPlayers,
        maxPlayers: templateData.maxPlayers,
        distribution: templateData.distribution,
      });
      return handleResponse(response);
    } catch (error) {
      console.error("Error creating payout template:", error);
      throw error;
    }
  },

  // Update payout template (PUT /api/payouts/templates/{id})
  updatePayoutTemplate: async (id, templateData) => {
    try {
      const response = await axiosInstance.put(`/payouts/templates/${id}`, {
        name: templateData.name,
        minPlayers: templateData.minPlayers,
        maxPlayers: templateData.maxPlayers,
        distribution: templateData.distribution,
      });
      return handleResponse(response);
    } catch (error) {
      console.error("Error updating payout template:", error);
      throw error;
    }
  },

  // Simulate payout (POST /api/payouts/simulate)
  simulatePayout: async (templateId, totalPrizePool = 0) => {
    try {
      const response = await axiosInstance.post("/payouts/simulate", {
        totalPrizePool,
        templateId,
      });
      const result = handleResponse(response);
      return result.data;
    } catch (error) {
      console.error("Error simulating payout:", error);
      throw error;
    }
  },
};

export default payoutService;
