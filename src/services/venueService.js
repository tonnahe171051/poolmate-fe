import axiosConfig from "./axiosConfig";

const venueService = {
  // Search venues (GET /api/Venues)
  searchVenues: async (params = {}) => {
    try {
      const { query, city, country, take = 10 } = params;
      const searchParams = new URLSearchParams();

      if (query) searchParams.append("query", query);
      if (city) searchParams.append("city", city);
      if (country) searchParams.append("country", country);
      searchParams.append("take", take.toString());

      const response = await axiosConfig.get(
        `/Venues?${searchParams.toString()}`
      );
      console.log("Venue search results:", response.data);
      return response.data;
    } catch (error) {
      console.error("Error searching venues:", error);
      throw error;
    }
  },

  // Create new venue (POST /api/Venues)
  createVenue: async (venueData) => {
    try {
      console.log("Creating venue with data:", venueData);

      // Map frontend form data to backend expected format
      const payload = {
        name: venueData.venueName || venueData.name,
        address: venueData.address1 || venueData.address,
        city: venueData.city,
        country: venueData.country,
      };

      console.log("Venue API payload:", payload);

      const response = await axiosConfig.post("/Venues", payload);
      console.log("Venue created:", response.data);
      return response.data;
    } catch (error) {
      console.error("Error creating venue:", error);
      console.error("Error response:", error.response?.data);
      throw error;
    }
  },

  // Get venue by ID (GET /api/Venues/{id})
  getVenue: async (id) => {
    try {
      const response = await axiosConfig.get(`/Venues/${id}`);
      return response.data;
    } catch (error) {
      console.error("Error getting venue:", error);
      throw error;
    }
  },
};

export default venueService;
