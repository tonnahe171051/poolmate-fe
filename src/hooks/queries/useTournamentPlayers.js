import { useState, useEffect, useCallback } from "react";
import { tournamentService } from "../../services";
import { toast } from "react-toastify";

/**
 * Custom hook to fetch and manage tournament players list
 * @param {number|string} tournamentId - The tournament ID
 * @returns {Object} { players, loading, error, refetch }
 */
export const useTournamentPlayers = (tournamentId) => {
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchPlayers = useCallback(async () => {
    if (!tournamentId) {
      console.warn("⚠️ No tournament ID provided to useTournamentPlayers");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      console.log(`🔍 Fetching players for tournament ${tournamentId}...`);
      const data = await tournamentService.getTournamentPlayers(tournamentId);
      
      console.log("✅ Players fetched successfully:", data);
      setPlayers(data || []);
    } catch (err) {
      console.error("❌ Error fetching tournament players:", err);
      setError(err);
      
      // Don't show toast if it's just a 404 (no players yet)
      if (err.response?.status !== 404) {
        toast.error("Failed to load players list");
      } else {
        console.log("ℹ️ No players found for this tournament (404)");
        setPlayers([]);
      }
    } finally {
      setLoading(false);
    }
  }, [tournamentId]);

  useEffect(() => {
    fetchPlayers();
  }, [fetchPlayers]);

  return {
    players,
    loading,
    error,
    refetch: fetchPlayers,
  };
};

export default useTournamentPlayers;
