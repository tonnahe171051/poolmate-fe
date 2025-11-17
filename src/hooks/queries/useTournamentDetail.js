import { useState, useEffect, useCallback } from "react";
import tournamentService from "../../services/tournamentService";
import { toast } from "react-toastify";

/**
 * Custom hook to fetch and manage tournament detail/overview data
 * @param {number} tournamentId - The ID of the tournament to fetch
 * @returns {Object} - { tournament, loading, error, refetch }
 */
export const useTournamentDetail = (tournamentId) => {
  const [tournament, setTournament] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchTournament = useCallback(async () => {
    if (!tournamentId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const data = await tournamentService.getTournamentDetail(tournamentId);
      console.log("🔍 Tournament Detail API Response:", data);
      console.log("📊 Tournament Fields:", {
        status: data.status,
        playerType: data.playerType,
        bracketType: data.bracketType,
        gameType: data.gameType,
        bracketOrdering: data.bracketOrdering,
        rule: data.rule,
        breakFormat: data.breakFormat,
        onlineRegistrationEnabled: data.onlineRegistrationEnabled,
        totalPlayers: data.totalPlayers,
        playersList: data.playersList,
      });
      setTournament(data);
    } catch (err) {
      console.error("Error fetching tournament detail:", err);
      
      const errorMessage = err.response?.data?.message || 
                          err.message || 
                          "Failed to fetch tournament details";
      
      setError(errorMessage);
      setTournament(null);
      
      // Show toast for user feedback
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [tournamentId]);

  useEffect(() => {
    fetchTournament();
  }, [fetchTournament]);

  // Refetch function for manual refresh
  const refetch = useCallback(() => {
    fetchTournament();
  }, [fetchTournament]);

  return { 
    tournament, 
    loading, 
    error, 
    refetch 
  };
};

export default useTournamentDetail;
