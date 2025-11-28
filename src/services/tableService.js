import axiosInstance from "./axiosConfig";

/**
 * Table Service - Quản lý bàn bi-a trong giải đấu
 */
const tableService = {
  /**
   * Lấy danh sách tất cả bàn trong tournament
   * GET /api/tournaments/{id}/tables
   */
  getTables: async (tournamentId) => {
    try {
      const response = await axiosInstance.get(`/Tournaments/${tournamentId}/tables`);
      return response.data;
    } catch (error) {
      console.error("Error fetching tables:", error);
      throw error;
    }
  },

  /**
   * Thêm 1 bàn đơn lẻ
   * POST /api/tournaments/{id}/tables
   */
  addSingleTable: async (tournamentId, tableData) => {
    try {
      const response = await axiosInstance.post(
        `/Tournaments/${tournamentId}/tables`,
        tableData
      );
      return response.data;
    } catch (error) {
      console.error("Error adding single table:", error);
      throw error;
    }
  },

  /**
   * Thêm nhiều bàn cùng lúc (bulk)
   * POST /api/tournaments/{id}/tables/bulk
   */
  addMultipleTables: async (tournamentId, bulkData) => {
    try {
      const response = await axiosInstance.post(
        `/Tournaments/${tournamentId}/tables/bulk`,
        bulkData
      );
      return response.data;
    } catch (error) {
      console.error("Error adding multiple tables:", error);
      throw error;
    }
  },

  /**
   * Cập nhật thông tin bàn
   * PUT /api/tournaments/{tournamentId}/tables/{tableId}
   */
  updateTable: async (tournamentId, tableId, updateData) => {
    try {
      const response = await axiosInstance.put(
        `/Tournaments/${tournamentId}/tables/${tableId}`,
        updateData
      );
      return response.data;
    } catch (error) {
      console.error("Error updating table:", error);
      throw error;
    }
  },

  /**
   * Xóa một bàn đơn lẻ
   * DELETE /api/tournaments/{tournamentId}/tables/{tableId}
   */
  deleteTable: async (tournamentId, tableId) => {
    try {
      const response = await axiosInstance.delete(
        `/Tournaments/${tournamentId}/tables/${tableId}`
      );
      return response.data;
    } catch (error) {
      console.error("Error deleting table:", error);
      throw error;
    }
  },

  /**
   * Xóa nhiều bàn (bulk delete)
   * DELETE /api/tournaments/{tournamentId}/tables
   */
  deleteTables: async (tournamentId, tableIds) => {
    try {
      const response = await axiosInstance.delete(
        `/Tournaments/${tournamentId}/tables`,
        {
          data: { tableIds }
        }
      );
      return response.data;
    } catch (error) {
      console.error("Error deleting tables:", error);
      throw error;
    }
  },

  /**
   * Lấy thông tin chi tiết một bàn
   * GET /api/tournaments/{tournamentId}/tables/{tableId}
   */
  getTableDetail: async (tournamentId, tableId) => {
    try {
      const response = await axiosInstance.get(
        `/Tournaments/${tournamentId}/tables/${tableId}`
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching table detail:", error);
      throw error;
    }
  }
};

export default tableService;
