import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
} from "react";
import { useTournamentHub } from "../hooks/useTournamentHub";
import { useAuth } from "./AuthContext";
import tournamentService from "../services/tournamentService";

const TournamentContext = createContext(null);

export const TournamentProvider = ({ children, tournamentId }) => {
  const { token } = useAuth();
  const [bracket, setBracket] = useState(null);
  const [matches, setMatches] = useState({});
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(false);

  // Handle match updates from SignalR
  const handleMatchUpdated = useCallback((matchData) => {
    // Update individual match in state
    setMatches((prev) => ({
      ...prev,
      [matchData.id]: matchData,
    }));

    // Update bracket if match is part of current bracket
    setBracket((prev) => {
      if (!prev) return prev;

      // Deep clone to avoid mutation
      const updated = JSON.parse(JSON.stringify(prev));

      // Find and update the match in stages
      updated.stages?.forEach((stage) => {
        const matchIndex = stage.matches?.findIndex(
          (m) => m.id === matchData.id
        );
        if (matchIndex !== -1) {
          stage.matches[matchIndex] = matchData;
        }
      });

      return updated;
    });
  }, []);

  // Handle table updates from SignalR
  const handleTableUpdated = useCallback((tableData) => {
    setTables((prev) => {
      const index = prev.findIndex((t) => t.id === tableData.id);
      if (index !== -1) {
        const updated = [...prev];
        updated[index] = tableData;
        return updated;
      }
      return prev;
    });
  }, []);

  // Handle bracket updates from SignalR
  const handleBracketUpdated = useCallback(
    async (bracketData) => {
      // Reload full bracket data
      if (tournamentId) {
        try {
          const fullBracket = await tournamentService.getBracket(tournamentId);
          setBracket(fullBracket);

          // Update matches map
          const matchesMap = {};
          fullBracket.stages?.forEach((stage) => {
            stage.matches?.forEach((match) => {
              matchesMap[match.id] = match;
            });
          });
          setMatches(matchesMap);
        } catch (error) {
          console.error("Failed to reload bracket:", error);
        }
      }
    },
    [tournamentId]
  );

  // Connect to SignalR hub
  const {
    connectionState,
    isConnected,
    error: hubError,
  } = useTournamentHub(tournamentId, token, {
    autoConnect: !!tournamentId && !!token,
    onMatchUpdated: handleMatchUpdated,
    onTableUpdated: handleTableUpdated,
    onBracketUpdated: handleBracketUpdated,
  });

  // Load initial data
  const loadBracket = useCallback(async () => {
    if (!tournamentId) return;

    setLoading(true);
    try {
      const bracketData = await tournamentService.getBracket(tournamentId);
      setBracket(bracketData);

      // Build matches map
      const matchesMap = {};
      bracketData.stages?.forEach((stage) => {
        stage.matches?.forEach((match) => {
          matchesMap[match.id] = match;
        });
      });
      setMatches(matchesMap);
    } catch (error) {
      console.error("Failed to load bracket:", error);
    } finally {
      setLoading(false);
    }
  }, [tournamentId]);

  const loadTables = useCallback(async () => {
    if (!tournamentId) return;

    try {
      const tablesData = await tournamentService.getTournamentTables(
        tournamentId
      );
      setTables(tablesData);
    } catch (error) {
      console.error("Failed to load tables:", error);
    }
  }, [tournamentId]);

  // Load data on mount or tournament change
  useEffect(() => {
    if (tournamentId) {
      loadBracket();
      loadTables();
    }
  }, [tournamentId, loadBracket, loadTables]);

  // Get match by ID
  const getMatch = useCallback(
    (matchId) => {
      return matches[matchId] || null;
    },
    [matches]
  );

  // Refresh data
  const refresh = useCallback(async () => {
    await Promise.all([loadBracket(), loadTables()]);
  }, [loadBracket, loadTables]);

  const value = {
    tournamentId,
    bracket,
    matches,
    tables,
    loading,
    connectionState,
    isConnected,
    hubError,
    getMatch,
    loadBracket,
    loadTables,
    refresh,
  };

  return (
    <TournamentContext.Provider value={value}>
      {children}
    </TournamentContext.Provider>
  );
};

export const useTournament = () => {
  const context = useContext(TournamentContext);
  if (!context) {
    throw new Error("useTournament must be used within TournamentProvider");
  }
  return context;
};

export default TournamentContext;
