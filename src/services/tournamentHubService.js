import * as signalR from "@microsoft/signalr";

// Extract base URL without /api suffix for SignalR hub
const getHubUrl = (token) => {
  const backendUrl =
    process.env.REACT_APP_BACKEND_URL || "https://localhost:7127/api";

  console.log("[SignalR] 🔧 Environment:", {
    NODE_ENV: process.env.NODE_ENV,
    REACT_APP_BACKEND_URL: process.env.REACT_APP_BACKEND_URL,
    rawBackendUrl: backendUrl,
  });

  // More robust URL cleaning
  let baseUrl = backendUrl.trim();

  console.log("[SignalR] 📝 Before cleaning:", baseUrl);

  // Remove /api, /api/, /api//, etc.
  baseUrl = baseUrl.replace(/\/api\/*$/, "");

  console.log("[SignalR] 🧹 After removing /api:", baseUrl);

  // Ensure HTTPS in production (required for Vercel)
  if (
    process.env.NODE_ENV === "production" &&
    !baseUrl.startsWith("https://")
  ) {
    console.warn(
      "[SignalR] ⚠️ Backend URL must use HTTPS in production. Got:",
      baseUrl
    );
    // Optionally force HTTPS
    const originalUrl = baseUrl;
    baseUrl = baseUrl.replace(/^http:\/\//, "https://");
    console.log("[SignalR] 🔒 Forced HTTPS:", {
      original: originalUrl,
      updated: baseUrl,
    });
  }

  const hubUrl = `${baseUrl}/hubs/tournament`;

  console.log("[SignalR] 🎯 Final Hub URL:", hubUrl);
  console.log("[SignalR] 🔑 Has token:", !!token);

  if (token) {
    const fullUrl = `${hubUrl}?access_token=${encodeURIComponent(token)}`;
    console.log(
      "[SignalR] 🔐 Full URL with token:",
      fullUrl.replace(/access_token=[^&]+/, "access_token=***")
    );
    return fullUrl;
  }
  return hubUrl;
};

class TournamentHubService {
  constructor() {
    this.connection = null;
    this.currentTournamentId = null;
    this.isConnecting = false;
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
      console.log("[SignalR] Already connected");
      return;
    }

    if (this.isConnecting) {
      console.log("[SignalR] Connection attempt in progress, waiting...");
      while (this.isConnecting) {
        await new Promise((resolve) => setTimeout(resolve, 100));
      }
      if (this.connection?.state === signalR.HubConnectionState.Connected) {
        return;
      }
    }

    this.isConnecting = true;

    try {
      const hubUrl = getHubUrl(token);

      console.log("[SignalR] 🚀 Starting connection...");
      console.log(
        "[SignalR] 📡 Connecting to:",
        hubUrl.replace(/access_token=[^&]+/, "access_token=***")
      );
      console.log("[SignalR] 🌍 Environment:", process.env.NODE_ENV);

      this.connection = new signalR.HubConnectionBuilder()
        .withUrl(hubUrl, {
          // Let SignalR negotiate the best transport
          skipNegotiation: false,
          // Prefer WebSockets, fallback to others
          transport:
            signalR.HttpTransportType.WebSockets |
            signalR.HttpTransportType.ServerSentEvents |
            signalR.HttpTransportType.LongPolling,
          // Add timeout for production
          timeout: 30000,
          // Add headers if needed (token already in query string)
        })
        .withAutomaticReconnect({
          nextRetryDelayInMilliseconds: (retryContext) => {
            const delays = [0, 2000, 5000, 10000, 30000];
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
        .configureLogging(
          process.env.NODE_ENV === "development"
            ? signalR.LogLevel.Debug
            : signalR.LogLevel.Warning
        )
        .build();

      // Register event handlers (use camelCase - ASP.NET Core default)
      this.connection.on("matchUpdated", (matchData) => {
        console.log("[SignalR] 🔴 matchUpdated event received:", matchData);
        this.listeners.matchUpdated.forEach((callback) => callback(matchData));
      });

      this.connection.on("tableUpdated", (tableData) => {
        console.log("[SignalR] 🔴 tableUpdated event received:", tableData);
        this.listeners.tableUpdated.forEach((callback) => callback(tableData));
      });

      this.connection.on("bracketUpdated", (bracketData) => {
        console.log("[SignalR] 🔴 bracketUpdated event received:", bracketData);
        this.listeners.bracketUpdated.forEach((callback) =>
          callback(bracketData)
        );
      });

      // Connection state handlers
      this.connection.onreconnecting((error) => {
        console.warn("[SignalR] Reconnecting...", error?.message);
        this.notifyConnectionStateChanged("reconnecting", error);
      });

      this.connection.onreconnected((connectionId) => {
        console.log("[SignalR] Reconnected with ID:", connectionId);
        this.notifyConnectionStateChanged("connected", null);

        // Rejoin tournament if we were in one
        if (this.currentTournamentId) {
          console.log(
            "[SignalR] Rejoining tournament:",
            this.currentTournamentId
          );
          this.joinTournament(this.currentTournamentId);
        }
      });

      this.connection.onclose((error) => {
        console.error("[SignalR] Connection closed:", error?.message);
        this.notifyConnectionStateChanged("disconnected", error);
      });

      await this.connection.start();

      console.log("[SignalR] ✅ Connected successfully");

      await new Promise((resolve) => setTimeout(resolve, 100));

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
      console.error("[SignalR] ❌ Error starting connection:", error.message);

      if (this.connection?.state === signalR.HubConnectionState.Connected) {
        console.log("[SignalR] Connection succeeded despite error");
        this.isConnecting = false;
        this.notifyConnectionStateChanged("connected", null);
        return;
      }

      if (
        error.name === "AbortError" ||
        error.message?.includes("stopped during negotiation")
      ) {
        console.log("[SignalR] Connection aborted (React Strict Mode cleanup)");
        this.isConnecting = false;
        return;
      }

      this.isConnecting = false;
      this.notifyConnectionStateChanged("disconnected", error);
      throw error;
    }
  }

  async stopConnection() {
    if (this.connection) {
      try {
        console.log("[SignalR] Stopping connection...");
        await this.connection.stop();
        this.connection = null;
        this.currentTournamentId = null;
        this.isConnecting = false;
        console.log("[SignalR] Connection stopped");
      } catch (error) {
        console.error("[SignalR] Error stopping connection:", error.message);
        this.isConnecting = false;
      }
    }
  }

  async joinTournament(tournamentId) {
    const maxRetries = 20;
    const retryDelay = 100;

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
      const tournamentIdNum = parseInt(tournamentId);

      console.log("[SignalR] Joining tournament:", tournamentIdNum);

      // ASP.NET Core SignalR uses camelCase by default
      await this.connection.invoke("joinTournament", tournamentIdNum);

      this.currentTournamentId = tournamentId;
      console.log("[SignalR] ✅ Joined tournament:", tournamentIdNum);
      return true;
    } catch (error) {
      console.error("[SignalR] ❌ Error joining tournament:", error.message);

      // If camelCase fails, try PascalCase (for custom backend config)
      try {
        const tournamentIdNum = parseInt(tournamentId);
        console.log("[SignalR] Retrying with PascalCase: JoinTournament");
        await this.connection.invoke("JoinTournament", tournamentIdNum);
        this.currentTournamentId = tournamentId;
        console.log(
          "[SignalR] ✅ Joined tournament (PascalCase):",
          tournamentIdNum
        );
        return true;
      } catch (retryError) {
        console.error(
          "[SignalR] ❌ Both camelCase and PascalCase failed:",
          retryError.message
        );
        return false;
      }
    }
  }

  async leaveTournament(tournamentId) {
    if (
      !this.connection ||
      this.connection.state !== signalR.HubConnectionState.Connected
    ) {
      return;
    }

    try {
      const tournamentIdNum = parseInt(tournamentId);

      console.log("[SignalR] Leaving tournament:", tournamentIdNum);

      await this.connection.invoke("leaveTournament", tournamentIdNum);

      if (this.currentTournamentId === tournamentId) {
        this.currentTournamentId = null;
      }
      console.log("[SignalR] ✅ Left tournament:", tournamentIdNum);
    } catch (error) {
      console.error("[SignalR] ❌ Error leaving tournament:", error.message);

      // Try PascalCase
      try {
        const tournamentIdNum = parseInt(tournamentId);
        await this.connection.invoke("LeaveTournament", tournamentIdNum);
        if (this.currentTournamentId === tournamentId) {
          this.currentTournamentId = null;
        }
      } catch (retryError) {
        console.error(
          "[SignalR] Both leave attempts failed:",
          retryError.message
        );
      }
    }
  }

  onMatchUpdated(callback) {
    this.listeners.matchUpdated.push(callback);
    return () => {
      this.listeners.matchUpdated = this.listeners.matchUpdated.filter(
        (cb) => cb !== callback
      );
    };
  }

  offMatchUpdated(callback) {
    this.listeners.matchUpdated = this.listeners.matchUpdated.filter(
      (cb) => cb !== callback
    );
  }

  onTableUpdated(callback) {
    this.listeners.tableUpdated.push(callback);
    return () => {
      this.listeners.tableUpdated = this.listeners.tableUpdated.filter(
        (cb) => cb !== callback
      );
    };
  }

  offTableUpdated(callback) {
    this.listeners.tableUpdated = this.listeners.tableUpdated.filter(
      (cb) => cb !== callback
    );
  }

  onBracketUpdated(callback) {
    this.listeners.bracketUpdated.push(callback);
    return () => {
      this.listeners.bracketUpdated = this.listeners.bracketUpdated.filter(
        (cb) => cb !== callback
      );
    };
  }

  offBracketUpdated(callback) {
    this.listeners.bracketUpdated = this.listeners.bracketUpdated.filter(
      (cb) => cb !== callback
    );
  }

  onConnectionStateChanged(callback) {
    this.listeners.connectionStateChanged.push(callback);
    return () => {
      this.listeners.connectionStateChanged =
        this.listeners.connectionStateChanged.filter((cb) => cb !== callback);
    };
  }

  notifyConnectionStateChanged(state, error) {
    console.log("[SignalR] Connection state changed:", state, error?.message);
    this.listeners.connectionStateChanged.forEach((callback) =>
      callback(state, error)
    );
  }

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

  isConnected() {
    return this.connection?.state === signalR.HubConnectionState.Connected;
  }
}

const tournamentHubService = new TournamentHubService();
export default tournamentHubService;
