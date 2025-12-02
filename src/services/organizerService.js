import axiosInstance from "./axiosConfig";

/**
 * Organizer Service - API cho Organizer Dashboard
 * Based on: ORGANIZER_DASHBOARD_COMPLETE_API_DOCUMENTATION.md
 */
const organizerService = {
  /**
   * 1. Get Dashboard Stats
   * GET /api/organizer/dashboard/stats
   * @returns {Promise<Object>} Dashboard stats
   */
  getDashboardStats: async () => {
    try {
      const response = await axiosInstance.get('/organizer/dashboard/stats');
      return response.data.data;
    } catch (error) {
      console.error('[organizerService] Error fetching dashboard stats:', error);
      throw error;
    }
  },

  /**
   * 2. Get My Players
   * GET /api/organizer/dashboard/players
   * @param {Object} params - { tournamentId?, search?, pageIndex, pageSize }
   * @returns {Promise<Object>} Players list with pagination
   */
  getMyPlayers: async (params = {}) => {
    try {
      const { tournamentId, search, pageIndex = 1, pageSize = 20 } = params;
      const response = await axiosInstance.get('/organizer/dashboard/players', {
        params: {
          pageIndex,
          pageSize,
          ...(tournamentId && { tournamentId }),
          ...(search && { search }),
        }
      });
      return response.data.data;
    } catch (error) {
      console.error('[organizerService] Error fetching players:', error);
      throw error;
    }
  },

  /**
   * 3. Get My Tournaments
   * GET /api/organizer/dashboard/tournaments
   * @param {Object} params - { status?, search?, pageIndex, pageSize }
   * @returns {Promise<Object>} Tournaments list with pagination
   */
  getMyTournaments: async (params = {}) => {
    try {
      const { status, search, pageIndex = 1, pageSize = 10 } = params;
      const response = await axiosInstance.get('/organizer/dashboard/tournaments', {
        params: {
          pageIndex,
          pageSize,
          ...(status && { status }),
          ...(search && { search }),
        }
      });
      return response.data.data;
    } catch (error) {
      console.error('[organizerService] Error fetching tournaments:', error);
      throw error;
    }
  },

  // ========== Legacy APIs (keep for backward compatibility) ==========
  
  /**
   * @deprecated Use getDashboardStats instead
   */
  getDashboardOverview: async () => {
    try {
      const response = await axiosInstance.get('/organizer/dashboard/stats');
      return response.data.data;
    } catch (error) {
      console.error('[organizerService] Error fetching dashboard overview:', error);
      throw error;
    }
  },

  /**
   * Lấy thông báo của organizer
   * GET /api/organizer/notifications
   */
  getNotifications: async (params = {}) => {
    try {
      const response = await axiosInstance.get('/organizer/notifications', { params });
      return response.data;
    } catch (error) {
      console.error('[organizerService] Error fetching notifications:', error);
      throw error;
    }
  },

  /**
   * Đánh dấu notification đã đọc
   */
  markNotificationAsRead: async (notificationId) => {
    try {
      const response = await axiosInstance.put(`/organizer/notifications/${notificationId}/mark-read`);
      return response.data;
    } catch (error) {
      console.error('[organizerService] Error marking notification as read:', error);
      throw error;
    }
  },

  /**
   * Lấy thông tin subscription của organizer
   */
  getSubscription: async () => {
    try {
      const response = await axiosInstance.get('/organizer/subscription');
      return response.data;
    } catch (error) {
      console.error('[organizerService] Error fetching subscription:', error);
      throw error;
    }
  },

  /**
   * Lấy upcoming events
   */
  getUpcomingEvents: async (params = {}) => {
    try {
      const response = await axiosInstance.get('/organizer/upcoming-events', { params });
      return response.data;
    } catch (error) {
      console.error('[organizerService] Error fetching upcoming events:', error);
      throw error;
    }
  },
};

export default organizerService;
