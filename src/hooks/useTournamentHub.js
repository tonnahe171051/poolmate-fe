import { useEffect, useState, useCallback, useRef } from "react";
import tournamentHubService from "../services/tournamentHubService";

/**
 * Hook to manage SignalR connection for a tournament
 * @param {number} tournamentId - Tournament ID to join
 * @param {string} token - Authentication token
 * @param {Object} options - Configuration options
 * @returns {Object} - Connection state and event handlers
 */
export const useTournamentHub = (tournamentId, token, options = {}) => {
  const {
    autoConnect = true,
    onMatchUpdated,
    onTableUpdated,
    onBracketUpdated,
  } = options;

  const [connectionState, setConnectionState] = useState("disconnected");
  const [error, setError] = useState(null);
  const isInitialized = useRef(false);
  const unsubscribers = useRef([]);
  
  // Store callbacks in refs to avoid re-subscribing on every render
  const onMatchUpdatedRef = useRef(onMatchUpdated);
  const onTableUpdatedRef = useRef(onTableUpdated);
  const onBracketUpdatedRef = useRef(onBracketUpdated);

  // Keep refs updated with latest callbacks
  useEffect(() => {
    onMatchUpdatedRef.current = onMatchUpdated;
    onTableUpdatedRef.current = onTableUpdated;
    onBracketUpdatedRef.current = onBracketUpdated;
  }, [onMatchUpdated, onTableUpdated, onBracketUpdated]);

  // Start connection
  const connect = useCallback(async () => {
    if (!token) {
      return;
    }

    try {
      setError(null);
      setConnectionState("connecting");
      await tournamentHubService.startConnection(token);
      setConnectionState("connected");

      if (tournamentId) {
        await tournamentHubService.joinTournament(tournamentId);
      }
    } catch (err) {
      console.error("Failed to connect to tournament hub:", err.message);
      setError(err);
      setConnectionState("disconnected");
    }
  }, [token, tournamentId]);

  // Disconnect
  const disconnect = useCallback(async () => {
    try {
      if (tournamentId) {
        await tournamentHubService.leaveTournament(tournamentId);
      }
      await tournamentHubService.stopConnection();
      setConnectionState("disconnected");
    } catch (err) {
      console.error("Disconnect error:", err.message);
    }
  }, [tournamentId]);

  // Join tournament room
  const joinTournament = useCallback(
    async (tid) => {
      const id = tid || tournamentId;
      if (!id) return;

      try {
        await tournamentHubService.joinTournament(id);
      } catch (err) {
        setError(err);
      }
    },
    [tournamentId]
  );

  // Leave tournament room
  const leaveTournament = useCallback(
    async (tid) => {
      const id = tid || tournamentId;
      if (!id) return;

      try {
        await tournamentHubService.leaveTournament(id);
      } catch (err) {
        // Silently handle leave errors
      }
    },
    [tournamentId]
  );

  // Setup event listeners - ONLY ONCE on mount
  useEffect(() => {
    // Clean up previous listeners
    unsubscribers.current.forEach((unsub) => unsub());
    unsubscribers.current = [];

    // Subscribe to events with stable callbacks that use refs
    if (onMatchUpdatedRef.current) {
      const unsub = tournamentHubService.onMatchUpdated((data) => {
        if (onMatchUpdatedRef.current) {
          onMatchUpdatedRef.current(data);
        }
      });
      unsubscribers.current.push(unsub);
    }

    if (onTableUpdatedRef.current) {
      const unsub = tournamentHubService.onTableUpdated((data) => {
        if (onTableUpdatedRef.current) {
          onTableUpdatedRef.current(data);
        }
      });
      unsubscribers.current.push(unsub);
    }

    if (onBracketUpdatedRef.current) {
      const unsub = tournamentHubService.onBracketUpdated((data) => {
        if (onBracketUpdatedRef.current) {
          onBracketUpdatedRef.current(data);
        }
      });
      unsubscribers.current.push(unsub);
    }

    // Subscribe to connection state changes
    const connectionUnsub = tournamentHubService.onConnectionStateChanged(
      (state, err) => {
        setConnectionState(state);
        if (err) setError(err);
      }
    );
    unsubscribers.current.push(connectionUnsub);

    return () => {
      unsubscribers.current.forEach((unsub) => unsub());
      unsubscribers.current = [];
    };
  }, []); // Empty deps - only run once on mount

  // Auto-connect on mount
  useEffect(() => {
    if (autoConnect && !isInitialized.current && token) {
      isInitialized.current = true;
      connect();
    }

    return () => {
      if (autoConnect && isInitialized.current) {
        disconnect();
        isInitialized.current = false;
      }
    };
  }, [autoConnect, token, tournamentId, connect, disconnect]);

  return {
    connectionState,
    isConnected: connectionState === "connected",
    isConnecting: connectionState === "connecting",
    isReconnecting: connectionState === "reconnecting",
    error,
    connect,
    disconnect,
    joinTournament,
    leaveTournament,
  };
};

export default useTournamentHub;
