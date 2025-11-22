import axiosInstance from "./axiosConfig";

/**
 * Admin Service - Quản lý API cho Admin Dashboard
 */
const adminService = {
  /**
   * Lấy thống kê tổng quan nhanh (requires Admin role)
   * GET /api/admin/dashboard/summary
   * @returns {Promise<{totalUsers: number, totalTournaments: number, activeTournaments: number, totalVenues: number}>}
   */
  getQuickSummary: async () => {
    try {
      const response = await axiosInstance.get('/admin/dashboard/summary');
      return response.data;
    } catch (error) {
      console.error("Error fetching dashboard summary:", error);
      throw error;
    }
  },

  /**
   * Lấy dữ liệu test (không cần authentication - for debugging only)
   * GET /api/admin/dashboard/test-no-auth
   * @returns {Promise<Object>}
   */
  getTestData: async () => {
    try {
      const response = await axiosInstance.get('/admin/dashboard/test-no-auth');
      return response.data;
    } catch (error) {
      console.error("Error fetching test data:", error);
      throw error;
    }
  },

  // ============================================
  // USER MANAGEMENT APIs
  // ============================================

  /**
   * Lấy danh sách users với pagination và filters
   * GET /api/admin/users
   * @param {Object} params - Filter parameters
   * @returns {Promise<Object>} Paginated user list
   */
  getAllUsers: async (params = {}) => {
    try {
      console.log('[adminService] Calling GET /admin/users with params:', params);
      const response = await axiosInstance.get('/admin/users', { params });
      console.log('[adminService] Full response:', response);
      console.log('[adminService] Response data:', response.data);
      
      // Backend trả về trực tiếp pagination data, không wrap trong { status, data }
      // Response structure: { pageIndex, totalPages, totalRecords, pageSize, items: [...] }
      return response.data;
    } catch (error) {
      console.error('[adminService] Error fetching users:', error);
      console.error('[adminService] Error response:', error.response);
      console.error('[adminService] Error data:', error.response?.data);
      throw error;
    }
  },

  /**
   * Lấy chi tiết 1 user
   * GET /api/admin/users/{id}
   * @param {string} userId - User ID (GUID)
   * @returns {Promise<Object>} User detail
   */
  getUserById: async (userId) => {
    try {
      const response = await axiosInstance.get(`/admin/users/${userId}`);
      return response.data; // Backend trả về trực tiếp user object
    } catch (error) {
      console.error("Error fetching user detail:", error);
      throw error;
    }
  },

  /**
   * Deactivate/Lock user
   * PUT /api/admin/users/{id}/deactivate
   * @param {string} userId - User ID
   * @returns {Promise<Object>} Success message
   */
  deactivateUser: async (userId) => {
    try {
      const response = await axiosInstance.put(`/admin/users/${userId}/deactivate`);
      return response.data; // Backend trả về success message
    } catch (error) {
      console.error("Error deactivating user:", error);
      throw error;
    }
  },

  /**
   * Reactivate/Unlock user
   * PUT /api/admin/users/{id}/reactivate
   * @param {string} userId - User ID
   * @returns {Promise<Object>} Success message
   */
  reactivateUser: async (userId) => {
    try {
      const response = await axiosInstance.put(`/admin/users/${userId}/reactivate`);
      return response.data; // Backend trả về success message
    } catch (error) {
      console.error("Error reactivating user:", error);
      throw error;
    }
  },

  // ============================================
  // PLAYER MANAGEMENT APIs
  // ============================================

  /**
   * Lấy danh sách players với pagination và filters
   * GET /api/admin/players
   * @param {Object} params - Filter parameters
   * @returns {Promise<Object>} Paginated player list
   */
  getAllPlayers: async (params = {}) => {
    try {
      const response = await axiosInstance.get('/admin/players', { params });
      return response.data;
    } catch (error) {
      console.error('[adminService] Error fetching players:', error);
      throw error;
    }
  },

  /**
   * Lấy thống kê players
   * GET /api/admin/players/statistics
   * @returns {Promise<Object>} Player statistics
   */
  getPlayerStatistics: async () => {
    try {
      const response = await axiosInstance.get('/admin/players/statistics');
      return response.data;
    } catch (error) {
      console.error('[adminService] Error fetching player statistics:', error);
      throw error;
    }
  },

  /**
   * Lấy players chưa claim (unclaimed)
   * GET /api/admin/players/unclaimed
   * @param {Object} params - Filter parameters
   * @returns {Promise<Object>} Unclaimed players list
   */
  getUnclaimedPlayers: async (params = {}) => {
    try {
      const response = await axiosInstance.get('/admin/players/unclaimed', { params });
      return response.data;
    } catch (error) {
      console.error('[adminService] Error fetching unclaimed players:', error);
      throw error;
    }
  },

  /**
   * Lấy chi tiết 1 player
   * GET /api/admin/players/{id}
   * @param {number} playerId - Player ID
   * @returns {Promise<Object>} Player detail
   */
  getPlayerById: async (playerId) => {
    try {
      const response = await axiosInstance.get(`/admin/players/${playerId}`);
      return response.data;
    } catch (error) {
      console.error('[adminService] Error fetching player detail:', error);
      throw error;
    }
  },

  /**
   * Link player với user
   * POST /api/admin/players/{playerId}/link-user
   * @param {number} playerId - Player ID
   * @param {string} userId - User ID (GUID)
   * @returns {Promise<Object>} Success message
   */
  linkPlayerToUser: async (playerId, userId) => {
    try {
      const response = await axiosInstance.post(`/admin/players/${playerId}/link-user`, { userId });
      return response.data;
    } catch (error) {
      console.error('[adminService] Error linking player to user:', error);
      throw error;
    }
  },

  /**
   * Unlink player khỏi user
   * POST /api/admin/players/{playerId}/unlink-user
   * @param {number} playerId - Player ID
   * @returns {Promise<Object>} Success message
   */
  unlinkPlayerFromUser: async (playerId) => {
    try {
      const response = await axiosInstance.post(`/admin/players/${playerId}/unlink-user`);
      return response.data;
    } catch (error) {
      console.error('[adminService] Error unlinking player from user:', error);
      throw error;
    }
  },

  /**
   * Lấy user đã link với player
   * GET /api/admin/players/{playerId}/linked-user
   * @param {number} playerId - Player ID
   * @returns {Promise<Object>} Linked user info
   */
  getLinkedUser: async (playerId) => {
    try {
      const response = await axiosInstance.get(`/admin/players/${playerId}/linked-user`);
      return response.data;
    } catch (error) {
      console.error('[adminService] Error fetching linked user:', error);
      throw error;
    }
  },

  /**
   * Lấy data quality report
   * GET /api/admin/players/data-quality
   * @returns {Promise<Object>} Data quality report
   */
  getPlayerDataQuality: async () => {
    try {
      const response = await axiosInstance.get('/admin/players/data-quality');
      return response.data;
    } catch (error) {
      console.error('[adminService] Error fetching data quality:', error);
      throw error;
    }
  },

  /**
   * Export players to CSV
   * GET /api/admin/players/export
   * @param {Object} params - Filter parameters
   * @returns {Promise<Blob>} CSV file
   */
  exportPlayers: async (params = {}) => {
    try {
      const response = await axiosInstance.get('/admin/players/export', {
        params,
        responseType: 'blob',
      });
      return response.data;
    } catch (error) {
      console.error('[adminService] Error exporting players:', error);
      throw error;
    }
  },

  /**
   * Bulk link players
   * POST /api/admin/players/bulk-link
   * @param {Array} links - Array of {playerId, userId}
   * @returns {Promise<Object>} Bulk operation result
   */
  bulkLinkPlayers: async (links) => {
    try {
      const response = await axiosInstance.post('/admin/players/bulk-link', { links });
      return response.data;
    } catch (error) {
      console.error('[adminService] Error bulk linking players:', error);
      throw error;
    }
  },

  /**
   * Bulk unlink players
   * POST /api/admin/players/bulk-unlink
   * @param {Array} playerIds - Array of player IDs
   * @returns {Promise<Object>} Bulk operation result
   */
  bulkUnlinkPlayers: async (playerIds) => {
    try {
      const response = await axiosInstance.post('/admin/players/bulk-unlink', { playerIds });
      return response.data;
    } catch (error) {
      console.error('[adminService] Error bulk unlinking players:', error);
      throw error;
    }
  },

  /**
   * User Statistics - Bổ sung API mới
   * GET /api/admin/users/statistics
   * @returns {Promise<Object>} User statistics
   */
  getUserStatistics: async () => {
    try {
      const response = await axiosInstance.get('/admin/users/statistics');
      return response.data;
    } catch (error) {
      console.error('[adminService] Error fetching user statistics:', error);
      throw error;
    }
  },

  /**
   * User Activity Log
   * GET /api/admin/users/{id}/activity-log
   * @param {string} userId - User ID
   * @returns {Promise<Object>} Activity log
   */
  getUserActivityLog: async (userId) => {
    try {
      const response = await axiosInstance.get(`/admin/users/${userId}/activity-log`);
      return response.data;
    } catch (error) {
      console.error('[adminService] Error fetching activity log:', error);
      throw error;
    }
  },

  /**
   * Bulk deactivate users
   * POST /api/admin/users/bulk-deactivate
   * @param {Array} userIds - Array of user IDs
   * @param {string} reason - Reason for deactivation
   * @returns {Promise<Object>} Bulk operation result
   */
  bulkDeactivateUsers: async (userIds, reason = '') => {
    try {
      const response = await axiosInstance.post('/admin/users/bulk-deactivate', {
        userIds,
        reason,
        force: false
      });
      return response.data;
    } catch (error) {
      console.error('[adminService] Error bulk deactivating users:', error);
      throw error;
    }
  },

  /**
   * Bulk reactivate users
   * POST /api/admin/users/bulk-reactivate
   * @param {Array} userIds - Array of user IDs
   * @param {string} reason - Reason for reactivation
   * @returns {Promise<Object>} Bulk operation result
   */
  bulkReactivateUsers: async (userIds, reason = '') => {
    try {
      const response = await axiosInstance.post('/admin/users/bulk-reactivate', {
        userIds,
        reason
      });
      return response.data;
    } catch (error) {
      console.error('[adminService] Error bulk reactivating users:', error);
      throw error;
    }
  },

  /**
   * Export users to CSV
   * GET /api/admin/users/export
   * @param {Object} params - Filter parameters
   * @returns {Promise<Blob>} CSV file
   */
  exportUsers: async (params = {}) => {
    try {
      const response = await axiosInstance.get('/admin/users/export', {
        params,
        responseType: 'blob',
      });
      return response.data;
    } catch (error) {
      console.error('[adminService] Error exporting users:', error);
      throw error;
    }
  },
};

export default adminService;
