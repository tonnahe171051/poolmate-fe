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

  /**
   * TODO: Implement khi backend có API
   * GET /api/admin/dashboard/stats?period={today|week|month}
   */
  // getDashboardStats: async (period = 'month') => {
  //   try {
  //     const response = await axiosInstance.get('/admin/dashboard/stats', {
  //       params: { period }
  //     });
  //     return response.data;
  //   } catch (error) {
  //     console.error("Error fetching dashboard stats:", error);
  //     throw error;
  //   }
  // },

  /**
   * TODO: Implement khi backend có API
   * GET /api/admin/dashboard/users/chart?year={2025}
   */
  // getUserChart: async (year) => {
  //   try {
  //     const response = await axiosInstance.get('/admin/dashboard/users/chart', {
  //       params: { year }
  //     });
  //     return response.data;
  //   } catch (error) {
  //     console.error("Error fetching user chart:", error);
  //     throw error;
  //   }
  // },

  /**
   * TODO: Implement khi backend có API
   * GET /api/admin/dashboard/tournaments/chart?year={2025}
   */
  // getTournamentChart: async (year) => {
  //   try {
  //     const response = await axiosInstance.get('/admin/dashboard/tournaments/chart', {
  //       params: { year }
  //     });
  //     return response.data;
  //   } catch (error) {
  //     console.error("Error fetching tournament chart:", error);
  //     throw error;
  //   }
  // }
};

export default adminService;
