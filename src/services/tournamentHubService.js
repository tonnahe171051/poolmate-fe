import * as signalR from "@microsoft/signalr";

// Extract base URL without /api suffix for SignalR hub
const getHubUrl = () => {
  const backendUrl =
    process.env.REACT_APP_BACKEND_URL || "https://localhost:7127/api";
  const baseUrl = backendUrl.replace(/\/api\/?$/, ""); // Remove /api suffix
  return `${baseUrl}/hubs/tournament`;
};

const HUB_URL = getHubUrl();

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
      this.connection = new signalR.HubConnectionBuilder()
        .withUrl(HUB_URL, {
          accessTokenFactory: () => {
            console.log("  Providing auth token to SignalR");
            return token;
          },
          skipNegotiation: false,
          transport:
            signalR.HttpTransportType.WebSockets |
            signalR.HttpTransportType.LongPolling,
        })
        .withAutomaticReconnect({
          nextRetryDelayInMilliseconds: (retryContext) => {
            // Exponential backoff: 0s, 2s, 10s, 30s, then 30s
            console.log(
              `  Reconnect attempt ${retryContext.previousRetryCount + 1}`
            );
            if (retryContext.previousRetryCount === 0) return 0;
            if (retryContext.previousRetryCount === 1) return 2000;
            if (retryContext.previousRetryCount === 2) return 10000;
            return 30000;
          },
        })
        .configureLogging(signalR.LogLevel.Information)
        .build();

      // Register event handlers (case-sensitive - must match backend!)
      this.connection.on("matchUpdated", (matchData) => {
        this.listeners.matchUpdated.forEach((callback) => callback(matchData));
      });

      this.connection.on("tableUpdated", (tableData) => {
        this.listeners.tableUpdated.forEach((callback) => callback(tableData));
      });

      this.connection.on("bracketUpdated", (bracketData) => {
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
      console.error("❌ Error starting SignalR connection:", error);
      console.error("  Error details:", {
        message: error.message,
        statusCode: error.statusCode,
        url: HUB_URL,
      });

      // Check if connection actually succeeded despite error
      if (this.connection?.state === signalR.HubConnectionState.Connected) {
        console.log("⚠️ Connection succeeded despite error - continuing");
        this.isConnecting = false;
        this.notifyConnectionStateChanged("connected", null);
        return; // Success!
      }

      // Handle abort error (React Strict Mode cleanup)
      if (
        error.name === "AbortError" ||
        error.message?.includes("stopped during negotiation")
      ) {
        console.log(
          "⚠️ Connection aborted (likely React Strict Mode) - ignoring"
        );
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
        console.error("Failed to stop SignalR:", error.message);
        this.isConnecting = false;
      }
    }
  }

  /**
   * Join a tournament room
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
      console.warn(
        "❌ Cannot join tournament: SignalR not connected after retries"
      );
      console.warn("  Connection state:", this.connection?.state);
      return false;
    }

    try {
      console.log(`📡 Invoking JoinTournament(${tournamentId})...`);
      await this.connection.invoke("JoinTournament", tournamentId);
      this.currentTournamentId = tournamentId;
      console.log(`✅ Joined tournament ${tournamentId}`);
      return true;
    } catch (error) {
      console.error("❌ Error joining tournament:", error);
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
      await this.connection.invoke("LeaveTournament", tournamentId);
      if (this.currentTournamentId === tournamentId) {
        this.currentTournamentId = null;
      }
      console.log(`Left tournament ${tournamentId}`);
    } catch (error) {
      console.error("Error leaving tournament:", error);
    }
  }

  /**
   * Subscribe to match updates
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
   * Subscribe to table updates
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
   * Subscribe to bracket updates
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
   * Subscribe to connection state changes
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
