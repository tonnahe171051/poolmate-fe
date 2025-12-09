import * as signalR from "@microsoft/signalr";

// Extract base URL without /api suffix for SignalR hub
const getHubUrl = (token) => {
  const backendUrl =
    process.env.REACT_APP_BACKEND_URL || "http://157.10.43.240:7127/api";
  const baseUrl = backendUrl.replace(/\/api\/?$/, ""); // Remove /api suffix
  // Token MUST be passed in query string (SignalR limitation)
  // Not in header like REST APIs
  const hubUrl = `${baseUrl}/hubs/tournament`;
  if (token) {
    return `${hubUrl}?access_token=${token}`;
  }
  return hubUrl;
};

// HUB_URL will be set dynamically with token in startConnection()

class TournamentHubService {
  constructor() {
    this.connection = null;
    this.currentTournamentId = null;
    this.isConnecting = false; // Prevent duplicate connection attempts
    this.listeners = {
      matchUpdated: [],
      tableUpdated: [],
      bracketUpdated: [],
      connectionStateChanged: [],
    };
  }

  /**
   * Start connection to SignalR hub
   * Token MUST be valid and not expired
   */
  async startConnection(token) {
    if (this.connection?.state === signalR.HubConnectionState.Connected) {
      return;
    }

    // Prevent duplicate connection attempts (React Strict Mode protection)
    if (this.isConnecting) {
      // Wait for existing connection attempt to complete
      while (this.isConnecting) {
        await new Promise((resolve) => setTimeout(resolve, 100));
      }
      // Check if connection succeeded
      if (this.connection?.state === signalR.HubConnectionState.Connected) {
        return;
      }
    }

    this.isConnecting = true;

    try {
      const hubUrl = getHubUrl(token);

      this.connection = new signalR.HubConnectionBuilder()
        .withUrl(hubUrl, {
          skipNegotiation: false,
          transport:
            signalR.HttpTransportType.WebSockets |
            signalR.HttpTransportType.LongPolling,
        })
        .withAutomaticReconnect({
          nextRetryDelayInMilliseconds: (retryContext) => {
            // Exponential backoff: 0s, 2s, 10s, 30s, then 30s
            const delays = [0, 2000, 10000, 30000, 30000];
            const delay =
              delays[
                Math.min(retryContext.previousRetryCount, delays.length - 1)
              ];
            console.log(
              `[SignalR] Reconnect attempt ${
                retryContext.previousRetryCount + 1
              } - waiting ${delay}ms`
            );
            return delay;
          },
        })
        .build();

      // Register event handlers (case-sensitive - camelCase!)
      this.connection.on("matchUpdated", (matchData) => {
        console.log('📡 [SignalR] matchUpdated event received:', matchData);
        this.listeners.matchUpdated.forEach((callback) => callback(matchData));
      });

      this.connection.on("tableUpdated", (tableData) => {
        console.log('📡 [SignalR] tableUpdated event received:', tableData);
        this.listeners.tableUpdated.forEach((callback) => callback(tableData));
      });

      this.connection.on("bracketUpdated", (bracketData) => {
        console.log('📡 [SignalR] bracketUpdated event received:', bracketData);
        this.listeners.bracketUpdated.forEach((callback) =>
          callback(bracketData)
        );
      });

      // Connection state handlers
      this.connection.onreconnecting((error) => {
        this.notifyConnectionStateChanged("reconnecting", error);
      });

      this.connection.onreconnected((connectionId) => {
        this.notifyConnectionStateChanged("connected", null);
        // Rejoin tournament if we were in one
        if (this.currentTournamentId) {
          this.joinTournament(this.currentTournamentId);
        }
      });

      this.connection.onclose((error) => {
        this.notifyConnectionStateChanged("disconnected", error);
      });

      await this.connection.start();

      // Wait a moment for state to settle after connection
      await new Promise((resolve) => setTimeout(resolve, 100));

      // Verify connection state after start
      if (!this.connection) {
        throw new Error("Connection object is null after start");
      }

      const finalState = this.connection.state;
      if (finalState !== signalR.HubConnectionState.Connected) {
        throw new Error(`Connection not established. State: ${finalState}`);
      }

      this.isConnecting = false;
      this.notifyConnectionStateChanged("connected", null);
    } catch (error) {
      console.error("[SignalR] Error starting connection:", error.message);

      // Check if connection actually succeeded despite error
      if (this.connection?.state === signalR.HubConnectionState.Connected) {
        this.isConnecting = false;
        this.notifyConnectionStateChanged("connected", null);
        return; // Success!
      }

      // Handle abort error (React Strict Mode cleanup)
      if (
        error.name === "AbortError" ||
        error.message?.includes("stopped during negotiation")
      ) {
        this.isConnecting = false;
        return; // Don't throw, just exit gracefully
      }

      // Real failure - clean up
      this.isConnecting = false;
      this.notifyConnectionStateChanged("disconnected", error);
      throw error;
    }
  }

  /**
   * Stop connection
   */
  async stopConnection() {
    if (this.connection) {
      try {
        await this.connection.stop();
        this.connection = null;
        this.currentTournamentId = null;
        this.isConnecting = false;
      } catch (error) {
        console.error("[SignalR] Error stopping connection:", error.message);
        this.isConnecting = false;
      }
    }
  }

  /**
   * Join a tournament room/group
   * MUST be called AFTER connection.start()
   */
  async joinTournament(tournamentId) {
    // Wait for connection to be ready with retry logic
    const maxRetries = 10;
    const retryDelay = 100; // ms

    for (let i = 0; i < maxRetries; i++) {
      if (this.connection?.state === signalR.HubConnectionState.Connected) {
        break;
      }
      await new Promise((resolve) => setTimeout(resolve, retryDelay));
    }

    if (
      !this.connection ||
      this.connection.state !== signalR.HubConnectionState.Connected
    ) {
      console.error("[SignalR] Cannot join tournament: SignalR not connected");
      return false;
    }

    try {
      const tournamentIdStr = String(tournamentId);
      const tournamentIdNum = parseInt(tournamentId);

      // Try PascalCase first
      try {
        await this.connection.invoke("JoinTournament", tournamentIdStr);
      } catch (pascalError) {
        // If PascalCase fails, try camelCase with number
        await this.connection.invoke("joinTournament", tournamentIdNum);
      }

      this.currentTournamentId = tournamentId;
      return true;
    } catch (error) {
      console.error("[SignalR] Error joining tournament:", error.message);
      return false;
    }
  }

  /**
   * Leave current tournament room
   */
  async leaveTournament(tournamentId) {
    if (
      !this.connection ||
      this.connection.state !== signalR.HubConnectionState.Connected
    ) {
      return;
    }

    try {
      const tournamentIdStr = String(tournamentId);
      const tournamentIdNum = parseInt(tournamentId);

      // Try PascalCase first
      try {
        await this.connection.invoke("LeaveTournament", tournamentIdStr);
      } catch (pascalError) {
        // If PascalCase fails, try camelCase with number
        await this.connection.invoke("leaveTournament", tournamentIdNum);
      }

      if (this.currentTournamentId === tournamentId) {
        this.currentTournamentId = null;
      }
    } catch (error) {
      console.error("[SignalR] Error leaving tournament:", error.message);
    }
  }

  /**
   * Subscribe to match updates
   * Returns unsubscribe function
   */
  onMatchUpdated(callback) {
    this.listeners.matchUpdated.push(callback);
    return () => {
      this.listeners.matchUpdated = this.listeners.matchUpdated.filter(
        (cb) => cb !== callback
      );
    };
  }

  /**
   * Unsubscribe from match updates
   */
  offMatchUpdated(callback) {
    this.listeners.matchUpdated = this.listeners.matchUpdated.filter(
      (cb) => cb !== callback
    );
  }

  /**
   * Subscribe to table updates
   * Returns unsubscribe function
   */
  onTableUpdated(callback) {
    this.listeners.tableUpdated.push(callback);
    return () => {
      this.listeners.tableUpdated = this.listeners.tableUpdated.filter(
        (cb) => cb !== callback
      );
    };
  }

  /**
   * Unsubscribe from table updates
   */
  offTableUpdated(callback) {
    this.listeners.tableUpdated = this.listeners.tableUpdated.filter(
      (cb) => cb !== callback
    );
  }

  /**
   * Subscribe to bracket updates
   * Returns unsubscribe function
   */
  onBracketUpdated(callback) {
    this.listeners.bracketUpdated.push(callback);
    return () => {
      this.listeners.bracketUpdated = this.listeners.bracketUpdated.filter(
        (cb) => cb !== callback
      );
    };
  }

  /**
   * Unsubscribe from bracket updates
   */
  offBracketUpdated(callback) {
    this.listeners.bracketUpdated = this.listeners.bracketUpdated.filter(
      (cb) => cb !== callback
    );
  }

  /**
   * Subscribe to connection state changes
   * Returns unsubscribe function
   */
  onConnectionStateChanged(callback) {
    this.listeners.connectionStateChanged.push(callback);
    return () => {
      this.listeners.connectionStateChanged =
        this.listeners.connectionStateChanged.filter((cb) => cb !== callback);
    };
  }

  notifyConnectionStateChanged(state, error) {
    this.listeners.connectionStateChanged.forEach((callback) =>
      callback(state, error)
    );
  }

  /**
   * Get current connection state
   */
  getConnectionState() {
    if (!this.connection) return "disconnected";

    switch (this.connection.state) {
      case signalR.HubConnectionState.Connected:
        return "connected";
      case signalR.HubConnectionState.Connecting:
      case signalR.HubConnectionState.Reconnecting:
        return "connecting";
      case signalR.HubConnectionState.Disconnected:
      case signalR.HubConnectionState.Disconnecting:
      default:
        return "disconnected";
    }
  }

  /**
   * Check if connected
   */
  isConnected() {
    return this.connection?.state === signalR.HubConnectionState.Connected;
  }
}

// Export singleton instance
const tournamentHubService = new TournamentHubService();
export default tournamentHubService;
