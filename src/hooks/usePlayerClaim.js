import { useState, useEffect, useCallback } from 'react';
import { message } from 'antd';
import playerClaimService from '../services/playerClaimService';

/**
 * Custom Hook để quản lý logic Player Claiming
 * Xử lý: Load danh sách claimable, my players, claim, unclaim
 * @param {boolean} autoLoad - Tự động load data khi mount (default: false)
 */
export const usePlayerClaim = (autoLoad = false) => {
  const [claimablePlayers, setClaimablePlayers] = useState([]);
  const [myPlayers, setMyPlayers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [claimLoading, setClaimLoading] = useState({});
  const [unclaimLoading, setUnclaimLoading] = useState({});

  /**
   * Load danh sách Players có thể claim
   */
  const fetchClaimablePlayers = useCallback(async () => {
    try {
      setLoading(true);
      const data = await playerClaimService.getClaimablePlayers();
      setClaimablePlayers(data);
    } catch (error) {
      message.error('Không thể tải danh sách hồ sơ gợi ý');
      console.error('Error fetching claimable players:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Load danh sách Players đã claim (của tôi)
   */
  const fetchMyPlayers = useCallback(async () => {
    try {
      setLoading(true);
      const data = await playerClaimService.getMyPlayers();
      setMyPlayers(data);
    } catch (error) {
      message.error('Không thể tải danh sách hồ sơ của bạn');
      console.error('Error fetching my players:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Claim một Player
   */
  const handleClaimPlayer = useCallback(async (playerId) => {
    try {
      setClaimLoading((prev) => ({ ...prev, [playerId]: true }));
      
      const claimedPlayer = await playerClaimService.claimPlayer(playerId);
      
      // Cập nhật UI: Xóa khỏi claimable, thêm vào myPlayers
      setClaimablePlayers((prev) => prev.filter((p) => p.id !== playerId));
      setMyPlayers((prev) => [...prev, claimedPlayer]);
      
      message.success('Đã liên kết hồ sơ thành công!');
      return claimedPlayer;
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Không thể nhận hồ sơ này';
      message.error(errorMsg);
      console.error('Error claiming player:', error);
      throw error;
    } finally {
      setClaimLoading((prev) => ({ ...prev, [playerId]: false }));
    }
  }, []);

  /**
   * Unclaim một Player
   */
  const handleUnclaimPlayer = useCallback(async (playerId) => {
    try {
      setUnclaimLoading((prev) => ({ ...prev, [playerId]: true }));
      
      await playerClaimService.unclaimPlayer(playerId);
      
      // Cập nhật UI: Xóa khỏi myPlayers
      setMyPlayers((prev) => prev.filter((p) => p.id !== playerId));
      
      message.success('Đã gỡ liên kết hồ sơ');
      
      // Optional: Refresh claimable list (có thể Player này quay lại claimable)
      await fetchClaimablePlayers();
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Không thể gỡ liên kết hồ sơ này';
      message.error(errorMsg);
      console.error('Error unclaiming player:', error);
      throw error;
    } finally {
      setUnclaimLoading((prev) => ({ ...prev, [playerId]: false }));
    }
  }, [fetchClaimablePlayers]);

  /**
   * Load cả 2 danh sách - chỉ chạy khi autoLoad = true
   */
  useEffect(() => {
    if (autoLoad) {
      const loadAllData = async () => {
        await Promise.all([
          fetchClaimablePlayers(),
          fetchMyPlayers(),
        ]);
      };
      
      loadAllData();
    }
  }, [autoLoad, fetchClaimablePlayers, fetchMyPlayers]);

  /**
   * Refresh toàn bộ data
   */
  const refreshAll = useCallback(async () => {
    await Promise.all([
      fetchClaimablePlayers(),
      fetchMyPlayers(),
    ]);
  }, [fetchClaimablePlayers, fetchMyPlayers]);

  return {
    // State
    claimablePlayers,
    myPlayers,
    loading,
    claimLoading,
    unclaimLoading,
    
    // Actions
    handleClaimPlayer,
    handleUnclaimPlayer,
    refreshAll,
    fetchClaimablePlayers,
    fetchMyPlayers,
  };
};

export default usePlayerClaim;
