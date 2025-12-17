import axiosInstance from "./axiosConfig";

/**
 * Admin Service - Quản lý API cho Admin Dashboard
 * Cập nhật theo API documentation mới nhất (Swagger)
 */
const adminService = {
  // ============================================
  // DASHBOARD APIs
  // ============================================

  /**
   * Lấy thống kê tổng quan nhanh (requires Admin role)
   * GET /api/admin/dashboard/summary
   * Response: { totalUsers, totalTournaments, activeTournaments, totalVenues }
   */
  getQuickSummary: async () => {
    try {
      const response = await axiosInstance.get('/admin/dashboard/summary');
      return response.data;
    } catch (error) {
      console.error("[adminService] Error fetching dashboard summary:", error);
      throw error;
    }
  },

  /**
   * Lấy dữ liệu biểu đồ chi tiết (requires Admin role)
   * GET /api/admin/dashboard/stats
   * Response: { currentYear, previousYear, userRegistrations, tournamentCreations, generatedAt }
   * - userRegistrations/tournamentCreations có: currentYear, previousYear, currentYearTotal, previousYearTotal, percentageChange
   * - Mỗi year có: year, label, data (12 tháng), labels (tên tháng)
   */
  getDashboardStats: async () => {
    try {
      const response = await axiosInstance.get('/admin/dashboard/stats');
      return response.data;
    } catch (error) {
      console.error("[adminService] Error fetching dashboard stats:", error);
      throw error;
    }
  },

  // ============================================
  // ADMIN USERS APIs (9 endpoints theo Swagger)
  // ============================================

  /**
   * 1. GET /api/admin/users - Lấy danh sách users với pagination và filters
   * @param {Object} params - Filter parameters theo tài liệu
   * @param {string} [params.searchTerm] - Tìm kiếm theo username, email, fullname, nickname, phone
   * @param {boolean} [params.emailConfirmed] - Filter email đã confirm
   * @param {boolean} [params.phoneNumberConfirmed] - Filter phone đã confirm
   * @param {boolean} [params.twoFactorEnabled] - Filter 2FA enabled
   * @param {boolean} [params.lockoutEnabled] - Filter lockout enabled
   * @param {boolean} [params.isLockedOut] - Filter đang bị lock
   * @param {string} [params.country] - Filter theo quốc gia
   * @param {string} [params.city] - Filter theo thành phố
   * @param {string} [params.role] - Filter theo role: "Admin", "Player"
   * @param {string} [params.createdFrom] - Từ ngày tạo (ISO date)
   * @param {string} [params.createdTo] - Đến ngày tạo (ISO date)
   * @param {string} [params.sortBy] - Sort field: "username", "email", "createdat", "firstname", "lastname", "fullname"
   * @param {boolean} [params.isDescending] - Sort descending
   * @param {number} [params.pageIndex=1] - Trang hiện tại
   * @param {number} [params.pageSize=10] - Số items mỗi trang
   * @returns {Promise<{items: Array, pageIndex: number, pageSize: number, totalRecords: number, totalPages: number}>}
   */
  getUsers: async (params = {}) => {
    try {
      console.log('[adminService] GET /admin/users with params:', params);
      const response = await axiosInstance.get('/admin/users', { params });
      return response.data;
    } catch (error) {
      console.error('[adminService] Error fetching users:', error);
      throw error;
    }
  },

  /**
   * 2. GET /api/admin/users/statistics - Lấy thống kê users
   * Note: This must be called BEFORE getUserById to avoid route conflicts
   * @returns {Promise<Object>} User statistics với trends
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
   * 3. GET /api/admin/users/{id} - Lấy chi tiết 1 user
   * @param {string} userId - User ID (GUID)
   * @returns {Promise<Object>} User detail với thông tin đầy đủ
   */
  getUserById: async (userId) => {
    try {
      const response = await axiosInstance.get(`/admin/users/${userId}`);
      return response.data;
    } catch (error) {
      console.error("[adminService] Error fetching user detail:", error);
      throw error;
    }
  },

  /**
   * 4. GET /api/admin/users/{id}/activity-log - Lấy activity log của user
   * @param {string} userId - User ID
   * @returns {Promise<Object>} Activity log data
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
   * 5. PUT /api/admin/users/{id}/deactivate - Deactivate/Lock user
   * Sets LockoutEnd = MaxValue (vĩnh viễn), invalidates all sessions
   * @param {string} userId - User ID
   * @returns {Promise<Object>} Success message
   */
  deactivateUser: async (userId) => {
    try {
      const response = await axiosInstance.put(`/admin/users/${userId}/deactivate`);
      return response.data;
    } catch (error) {
      console.error("[adminService] Error deactivating user:", error);
      throw error;
    }
  },

  /**
   * 6. PUT /api/admin/users/{id}/reactivate - Reactivate/Unlock user
   * Sets LockoutEnd = null, user can login again
   * @param {string} userId - User ID
   * @returns {Promise<Object>} Success message
   */
  reactivateUser: async (userId) => {
    try {
      const response = await axiosInstance.put(`/admin/users/${userId}/reactivate`);
      return response.data;
    } catch (error) {
      console.error("[adminService] Error reactivating user:", error);
      throw error;
    }
  },

  /**
   * 7. POST /api/admin/users/bulk-deactivate - Bulk deactivate users
   * @param {Array<string>} userIds - Array of user IDs
   * @param {string} [reason] - Reason for deactivation
   * @param {boolean} [force=false] - Force deactivate protected accounts
   * @returns {Promise<Object>} Bulk operation result with success/failed counts
   */
  bulkDeactivateUsers: async (userIds, reason = '', force = false) => {
    try {
      const response = await axiosInstance.post('/admin/users/bulk-deactivate', {
        userIds,
        reason,
        force
      });
      return response.data;
    } catch (error) {
      console.error('[adminService] Error bulk deactivating users:', error);
      throw error;
    }
  },

  /**
   * 8. POST /api/admin/users/bulk-reactivate - Bulk reactivate users
   * @param {Array<string>} userIds - Array of user IDs
   * @param {string} [reason] - Reason for reactivation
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
   * 9. GET /api/admin/users/export - Export users to CSV
   * Supports same filter params as getUsers
   * @param {Object} params - Filter parameters (same as getUsers)
   * @returns {Promise<Blob>} CSV file blob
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

  // ============================================
  // ADMIN PLAYERS APIs (7 endpoints theo Swagger)
  // ============================================

  /**
   * 1. GET /api/admin/players - Lấy danh sách players với pagination và filters
   * @param {Object} params - Filter parameters theo tài liệu
   * @param {string} [params.searchName] - Tìm theo tên, email, phone, nickname
   * @param {string} [params.searchEmail] - Tìm theo email
   * @param {string} [params.searchPhone] - Tìm theo số điện thoại
   * @param {string} [params.searchTournament] - Tìm theo tên giải đấu
   * @param {string} [params.country] - Filter theo quốc gia
   * @param {string} [params.city] - Filter theo thành phố
   * @param {number} [params.minSkillLevel] - Mức kỹ năng tối thiểu (1-10)
   * @param {number} [params.maxSkillLevel] - Mức kỹ năng tối đa
   * @param {string} [params.createdFrom] - Từ ngày tạo
   * @param {string} [params.createdTo] - Đến ngày tạo
   * @param {string} [params.lastTournamentFrom] - Từ ngày tham gia giải cuối
   * @param {string} [params.lastTournamentTo] - Đến ngày tham gia giải cuối
   * @param {boolean} [params.hasEmail] - true = có email
   * @param {boolean} [params.hasPhone] - true = có phone
   * @param {boolean} [params.hasSkillLevel] - true = có skill level
   * @param {string} [params.sortBy="CreatedAt"] - Sort field
   * @param {string} [params.sortOrder="desc"] - "asc" hoặc "desc"
   * @param {number} [params.pageIndex=1] - Trang
   * @param {number} [params.pageSize=10] - Số items/trang
   * @returns {Promise<Object>} Paginated player list
   */
  getPlayers: async (params = {}) => {
    try {
      console.log('[adminService] GET /admin/players with params:', params);
      const response = await axiosInstance.get('/admin/players', { params });
      return response.data;
    } catch (error) {
      console.error('[adminService] Error fetching players:', error);
      throw error;
    }
  },

  /**
   * 2. GET /api/admin/players/statistics - Lấy thống kê players
   * @returns {Promise<Object>} Player statistics với distribution, trends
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
   * 3. GET /api/admin/players/{playerId} - Lấy chi tiết 1 player
   * @param {number} playerId - Player ID
   * @returns {Promise<Object>} Player detail với tournament history, data quality issues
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
   * 4. GET /api/admin/players/data-quality - Lấy data quality report
   * @returns {Promise<Object>} Data quality report với overview và issues breakdown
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
   * 5. GET /api/admin/players/issues/{issueType} - Lấy players với specific issues
   * @param {string} issueType - Loại issue: 
   *   - "missing-email" - Không có email
   *   - "missing-phone" - Không có số điện thoại
   *   - "missing-skill" - Không có mức kỹ năng
   *   - "inactive-1y" - Không tham gia giải nào trong 1 năm
   *   - "never-played" - Chưa từng tham gia giải
   *   - "invalid-email" - Email format không hợp lệ
   *   - "invalid-phone" - Phone format không hợp lệ
   *   - "potential-duplicates" - Có khả năng là trùng lặp
   * @param {number} [pageIndex=1] - Trang
   * @param {number} [pageSize=20] - Số items/trang (max 100)
   * @returns {Promise<Object>} Players with issues
   */
  getPlayersWithIssues: async (issueType, pageIndex = 1, pageSize = 20) => {
    try {
      const response = await axiosInstance.get(`/admin/players/issues/${issueType}`, {
        params: { pageIndex, pageSize }
      });
      return response.data;
    } catch (error) {
      console.error('[adminService] Error fetching players with issues:', error);
      throw error;
    }
  },

  /**
   * 6. GET /api/admin/players/export - Export players to CSV
   * @param {Object} params - Filter parameters (same as getPlayers)
   * @param {boolean} [params.includeTournamentHistory=false] - Include tournament history in export
   * @param {string} [params.format="csv"] - Export format
   * @returns {Promise<Blob>} CSV file blob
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
   * 7. POST /api/admin/players/merge - Merge 2 player records
   * Keeps target player, moves all tournament history from source to target, deletes source
   * Transaction-safe: all-or-nothing
   * NOTE: Backend mới chỉ hỗ trợ merge 2 người (1 target + 1 source)
   * @param {number} targetPlayerId - Player ID to keep
   * @param {number} sourcePlayerId - Player ID to merge into target (will be deleted)
   * @returns {Promise<Object>} Merge result with details:
   *   - targetPlayerId, targetPlayerName
   *   - deletedSourcePlayerId, deletedSourcePlayerName
   *   - transferredTournamentRecords (số record chuyển thành công)
   *   - orphanedConflictRecords (số record bị conflict, đã orphan)
   *   - message
   */
  mergePlayers: async (targetPlayerId, sourcePlayerId) => {
    try {
      const response = await axiosInstance.post('/admin/players/merge', {
        targetPlayerId,
        sourcePlayerId // Single ID, không phải array
      });
      return response.data;
    } catch (error) {
      console.error('[adminService] Error merging players:', error);
      throw error;
    }
  },

  // ============================================
  // LEGACY ALIASES (backward compatibility)
  // ============================================
  
  /** @deprecated Use getUsers instead */
  getAllUsers: async (params = {}) => {
    return adminService.getUsers(params);
  },

  /** @deprecated Use getPlayers instead */
  getAllPlayers: async (params = {}) => {
    return adminService.getPlayers(params);
  },
};

export default adminService;
