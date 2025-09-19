import axios from "axios";

const API_BASE_URL = process.env.REACT_APP_BACKEND_URL;

const authService = {
  login: async (credentials) => {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/Auth/login`,
        credentials
      );
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  register: async (userData) => {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/Auth/register`,
        userData
      );
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  confirmEmail: async (userId, token) => {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/Auth/confirm-email`,
        {
          params: { userId, token }
        }
      );
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  logout: () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  },
};

export default authService;
