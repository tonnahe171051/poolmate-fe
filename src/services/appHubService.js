import * as signalR from "@microsoft/signalr";

/**
 * App Hub Service - SignalR connection for user notifications
 * Handles real-time events like account deactivation
 */

// Extract base URL for SignalR hub
const getHubUrl = (token) => {
  const backendUrl =
    process.env.REACT_APP_BACKEND_URL || "http://157.10.43.240:7127/api";
  const baseUrl = backendUrl.replace(/\/api\/?$/, "");
  const hubUrl = `${baseUrl}/hubs/app`;
  if (token) {
    return `${hubUrl}?access_token=${token}`;
  }
  return hubUrl;
};

class AppHubService {
  constructor() {
    this.connection = null;
    this.isConnecting = false;
    this.listeners = {
      logoutCommand: [],
      connectionStateChanged: [],
    };
  }

  /**
   * Start connection to App SignalR hub
   * @param {string} token - JWT access token
   */
  async startConnection(token) {
    if (!token) {
      console.log('[AppHub] No token provided, skipping connection');
      return;
    }

    if (this.connection?.state === signalR.HubConnectionState.Connected) {
      console.log('[AppHub] Already connected');
      return;
    }

    if (this.isConnecting) {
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
      console.log('[AppHub] Connecting to:', hubUrl);

      this.connection = new signalR.HubConnectionBuilder()
        .withUrl(hubUrl, {
          skipNegotiation: false,
          transport:
            signalR.HttpTransportType.WebSockets |
            signalR.HttpTransportType.LongPolling,
        })
        .withAutomaticReconnect({
          nextRetryDelayInMilliseconds: (retryContext) => {
            const delays = [0, 2000, 10000, 30000, 30000];
            const delay =
              delays[
                Math.min(retryContext.previousRetryCount, delays.length - 1)
              ];
            console.log(
              `[AppHub] Reconnect attempt ${
                retryContext.previousRetryCount + 1
              } - waiting ${delay}ms`
            );
            return delay;
          },
        })
        .build();

      // Register event handlers
      // Event từ backend: ReceiveLogoutCommand
      this.connection.on("ReceiveLogoutCommand", (message) => {
        console.log('🔒 [AppHub] ReceiveLogoutCommand event received:', message);
        this.listeners.logoutCommand.forEach((callback) => callback(message));
      });

      // Connection state handlers
      this.connection.onreconnecting((error) => {
        console.log('[AppHub] Reconnecting...', error);
        this.notifyConnectionStateChanged("reconnecting", error);
      });

      this.connection.onreconnected((connectionId) => {
        console.log('[AppHub] Reconnected:', connectionId);
        this.notifyConnectionStateChanged("connected", null);
      });

      this.connection.onclose((error) => {
        console.log('[AppHub] Connection closed', error);
        this.notifyConnectionStateChanged("disconnected", error);
      });

      await this.connection.start();
      console.log('✅ [AppHub] Connected successfully');

      this.isConnecting = false;
      this.notifyConnectionStateChanged("connected", null);
    } catch (error) {
      console.error("[AppHub] Error starting connection:", error.message);

      if (this.connection?.state === signalR.HubConnectionState.Connected) {
        this.isConnecting = false;
        this.notifyConnectionStateChanged("connected", null);
        return;
      }

      this.isConnecting = false;
      this.notifyConnectionStateChanged("disconnected", error);
    }
  }

  /**
   * Stop connection
   */
  async stopConnection() {
    if (this.connection) {
      try {
        await this.connection.stop();
        console.log('[AppHub] Disconnected');
      } catch (error) {
        console.error('[AppHub] Error stopping connection:', error);
      }
      this.connection = null;
    }
  }

  /**
   * Register listener for logout command
   * @param {Function} callback - (message) => void
   *   message: { message: string, reason: string, timestamp: string, requireLogout: boolean }
   */
  onLogoutCommand(callback) {
    this.listeners.logoutCommand.push(callback);
    return () => {
      this.listeners.logoutCommand = this.listeners.logoutCommand.filter(
        (cb) => cb !== callback
      );
    };
  }

  /**
   * Register listener for connection state changes
   * @param {Function} callback - (state, error) => void
   */
  onConnectionStateChanged(callback) {
    this.listeners.connectionStateChanged.push(callback);
    return () => {
      this.listeners.connectionStateChanged = this.listeners.connectionStateChanged.filter(
        (cb) => cb !== callback
      );
    };
  }

  /**
   * Notify all connection state listeners
   */
  notifyConnectionStateChanged(state, error) {
    this.listeners.connectionStateChanged.forEach((callback) =>
      callback(state, error)
    );
  }

  /**
   * Get current connection state
   */
  getState() {
    if (!this.connection) return "disconnected";
    switch (this.connection.state) {
      case signalR.HubConnectionState.Connected:
        return "connected";
      case signalR.HubConnectionState.Connecting:
        return "connecting";
      case signalR.HubConnectionState.Reconnecting:
        return "reconnecting";
      default:
        return "disconnected";
    }
  }
}

// Singleton instance
const appHubService = new AppHubService();

export default appHubService;
