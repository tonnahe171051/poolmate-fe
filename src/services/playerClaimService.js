import apiClient from './axiosConfig';
export const getClaimablePlayers = async () => {
  try {
    const response = await apiClient.get('/players/claimable');
    const unclaimedPlayers = response.data.filter(player => player.isClaimed === false);
    return unclaimedPlayers;
  } catch (error) {
    console.error('Error fetching claimable players:', error);
    throw error;
  }
};


export const claimPlayer = async (playerId) => {
  try {
    const response = await apiClient.post(`/players/${playerId}/claim`);
    return response.data;
  } catch (error) {
    console.error('Error claiming player:', error);
    throw error;
  }
};


export const getMyPlayers = async () => {
  try {
    const response = await apiClient.get('/players/my-players');
    return response.data;
  } catch (error) {
    console.error('Error fetching my players:', error);
    throw error;
  }
};


export const unclaimPlayer = async (playerId) => {
  try {
    const response = await apiClient.post(`/players/${playerId}/unclaim`);
    return response.data;
  } catch (error) {
    console.error('Error unclaiming player:', error);
    throw error;
  }
};

const playerClaimService = {
  getClaimablePlayers,
  claimPlayer,
  getMyPlayers,
  unclaimPlayer,
};

export default playerClaimService;
