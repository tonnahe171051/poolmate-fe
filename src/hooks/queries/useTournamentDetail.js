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
