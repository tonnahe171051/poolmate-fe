import axiosInstance from "./axiosConfig";

/**
 * Organizer Service - API cho Organizer Dashboard
 */
const organizerService = {
  /**
   * Lấy tổng quan dashboard (statistics)
   * GET /api/organizer/dashboard/overview
   * @returns {Promise<Object>} Dashboard overview data
   */
  getDashboardOverview: async () => {
    try {
      const response = await axiosInstance.get('/organizer/dashboard/overview');
      return response.data;
    } catch (error) {
      console.error('[organizerService] Error fetching dashboard overview:', error);
      throw error;
    }
  },

  /**
   * Lấy danh sách tournaments của organizer
   * GET /api/organizer/tournaments
   * @param {Object} params - Query parameters (status, pageIndex, pageSize)
   * @returns {Promise<Object>} Tournaments list
   */
  getMyTournaments: async (params = {}) => {
    try {
      const response = await axiosInstance.get('/organizer/tournaments', { params });
      return response.data;
    } catch (error) {
      console.error('[organizerService] Error fetching tournaments:', error);
      throw error;
    }
  },

  /**
   * Lấy thông báo của organizer
   * GET /api/organizer/notifications
   * @param {Object} params - Query parameters (unreadOnly, pageSize)
   * @returns {Promise<Object>} Notifications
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
   * PUT /api/organizer/notifications/{id}/mark-read
   * @param {string} notificationId - Notification ID
   * @returns {Promise<Object>} Updated notification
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
   * GET /api/organizer/subscription
   * @returns {Promise<Object>} Subscription info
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
   * GET /api/organizer/upcoming-events
   * @param {Object} params - Query parameters (days, limit)
   * @returns {Promise<Object>} Upcoming events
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
