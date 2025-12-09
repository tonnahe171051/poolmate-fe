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
      
      // Check if tournament is in progress or completed - fetch additional data
      const isInProgress = data.status === "InProgress" || data.status === "In Progress" || data.status === 1;
      const isCompleted = data.status === "Completed" || data.status === 2;
      
      if (isInProgress || isCompleted || data.isStarted) {
        try {
          // Fetch status summary for progress info and standings
          const statusResponse = await tournamentService.getStatusSummary(tournamentId);
          const statusSummary = statusResponse?.data || statusResponse;
          
          console.log(`📊 [useTournamentDetail] Status summary fetched:`, statusSummary?.matches);
          
          // Merge status summary with tournament data
          if (statusSummary?.matches) {
            data.matches = statusSummary.matches;
            console.log(`✅ [useTournamentDetail] Merged matches data:`, data.matches);
          }
          
          // Extract champion and placements from status summary
          if (statusSummary?.champion) {
            if (!data.standings) data.standings = {};
            data.standings.champion = statusSummary.champion;
          }
          if (statusSummary?.runnerUp) {
            if (!data.standings) data.standings = {};
            data.standings.runnerUp = statusSummary.runnerUp;
          }
          if (statusSummary?.additionalPlacements) {
            if (!data.standings) data.standings = {};
            data.standings.additionalPlacements = statusSummary.additionalPlacements;
          }
          
          // Fetch player stats for results table (with match history)
          try {
            const playerStatsResponse = await tournamentService.getPlayerStats(tournamentId);
            const playerStats = Array.isArray(playerStatsResponse) ? playerStatsResponse : playerStatsResponse?.data || [];
            data.playerStats = playerStats;
          } catch (statsErr) {
            console.warn("Player stats not available, falling back to players list");
            // Fallback to basic players list
            const playersResponse = await tournamentService.getTournamentPlayers(tournamentId);
            data.players = Array.isArray(playersResponse) ? playersResponse : playersResponse?.data || [];
          }
        } catch (err) {
          console.warn("Could not fetch additional tournament data:", err);
        }
      }
      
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
