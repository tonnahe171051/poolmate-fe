import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Spin, message } from "antd";
import BuilderSidebar from "../../../components/Sidebar/BuilderSidebar";
import TournamentStatus from "../components/TournamentStatus";
import ViewerBracket from "../components/ViewerBracket";
import ViewerTables from "../components/ViewerTables";
import tournamentService from "../../../services/tournamentService";
import tournamentHubService from "../../../services/tournamentHubService";
import "../css/builderViewer.css";

const BuilderViewer = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tournament, setTournament] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0); // Force re-render on bracket update
  const [showStatus, setShowStatus] = useState(true); // Toggle tournament status visibility
  const [showTables, setShowTables] = useState(true); // Toggle tables visibility

  const fetchTournamentData = async () => {
    try {
      setLoading(true);
      const data = await tournamentService.getTournamentDetail(id);

      // Fetch status summary if tournament is started
      if (data.isStarted) {
        try {
          const statusSummary = await tournamentService.getStatusSummary(id);
          // Merge status-summary data structure into tournament
          data.matches = statusSummary.matches;
          data.tables = statusSummary.tables;
          data.completionPercent = statusSummary.completionPercent;
          data.runtime = statusSummary.runtime;
          // ✅ NEW: Merge standings (champion, runnerUp, additionalPlacements)
          data.standings = {
            champion: statusSummary.champion,
            runnerUp: statusSummary.runnerUp,
            additionalPlacements: statusSummary.additionalPlacements,
          };
        } catch (error) {
          console.warn("Failed to fetch status summary:", error);
        }
      }

      setTournament(data);
    } catch (error) {
      console.error("Error fetching tournament:", error);
      message.error("Failed to load tournament data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTournamentData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // ✅ SignalR real-time updates - Replace 5-second polling
  useEffect(() => {
    if (!tournament?.isStarted) return;

    let isSubscribed = true;
    let unsubscribeMatch = null;
    let unsubscribeTable = null;
    let unsubscribeBracket = null;

    const setupSignalR = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;

        // Start SignalR connection
        try {
          await tournamentHubService.startConnection(token);
        } catch (connError) {
          // Ignore abort errors from React Strict Mode cleanup
          if (
            connError.message?.includes("stopped during negotiation") ||
            connError.name === "AbortError"
          ) {
            console.warn(
              "[SignalR] Connection setup aborted (likely React Strict Mode), will retry..."
            );
            return;
          }
          // For other errors, log but continue (auto-reconnect will handle it)
          console.warn(
            "[SignalR] Connection failed, auto-reconnect will retry:",
            connError.message
          );
          return;
        }

        if (!isSubscribed) return; // Check if still subscribed after async op

        // Join tournament room with retry
        try {
          await tournamentHubService.joinTournament(id);
        } catch (joinError) {
          console.warn(
            "[SignalR] Failed to join tournament, will retry on reconnect:",
            joinError.message
          );
        }

        if (!isSubscribed) return; // Check again

        // Listen to real-time events
        const handleMatchUpdated = async () => {
          if (!isSubscribed) return;
          try {
            const statusSummary = await tournamentService.getStatusSummary(id);
            setTournament((prev) => ({
              ...prev,
              matches: statusSummary.matches,
              tables: statusSummary.tables,
              completionPercent: statusSummary.completionPercent,
              runtime: statusSummary.runtime,
              standings: {
                champion: statusSummary.champion,
                runnerUp: statusSummary.runnerUp,
                additionalPlacements: statusSummary.additionalPlacements,
              },
            }));
          } catch (error) {
            console.warn("Failed to refresh after match update:", error);
          }
        };

        const handleBracketUpdated = async () => {
          if (!isSubscribed) return;
          console.log("🔄 Bracket updated event received");
          // ViewerBracket handles its own bracket updates via its internal SignalR handler
          // BuilderViewer only needs to refresh when explicitly requested via handleBracketChange
          // (e.g., stage completion, bracket reset)
          // This prevents unnecessary re-renders on simple match score updates
        };

        // Subscribe to SignalR events
        unsubscribeMatch =
          tournamentHubService.onMatchUpdated(handleMatchUpdated);
        unsubscribeTable =
          tournamentHubService.onTableUpdated(handleMatchUpdated);
        unsubscribeBracket =
          tournamentHubService.onBracketUpdated(handleBracketUpdated);
      } catch (error) {
        console.warn(
          "SignalR setup failed, tournament updates may be delayed:",
          error
        );
      }
    };

    setupSignalR();

    return () => {
      isSubscribed = false;

      // Cleanup event subscriptions
      if (unsubscribeMatch) unsubscribeMatch();
      if (unsubscribeTable) unsubscribeTable();
      if (unsubscribeBracket) unsubscribeBracket();

      // Safely leave tournament only if connected
      if (tournamentHubService.isConnected()) {
        tournamentHubService.leaveTournament(id).catch(() => {});
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, tournament?.isStarted]);

  // Callback when tournament is started
  const handleTournamentStarted = () => {
    // Reload tournament data to get updated status
    fetchTournamentData();
  };

  // Callback when bracket changes (complete stage, reset bracket)
  const handleBracketChange = async () => {
    console.log("🔄 Bracket changed - refreshing tournament data...");
    await fetchTournamentData();
    // Force re-render TournamentStatus with new data
    setRefreshKey((prev) => prev + 1);
    console.log("✅ Tournament data refreshed after bracket change");
  };

  // Navigate to tournament setup
  const handleNavigateToSetup = () => {
    navigate(`/builder/edit/${id}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Navigate to public tournament page
  const handleNavigateToPublicPage = () => {
    window.open(`/tournaments/view/${id}`, "_blank");
  };

  if (loading) {
    return (
      <div className="builder-viewer">
        <BuilderSidebar tournamentId={id} activePage="viewer" />
        <div className="builder-viewer__loading">
          <Spin size="large" />
          <p>Loading viewer...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="builder-viewer">
      <BuilderSidebar tournamentId={id} activePage="viewer" />

      <div className="builder-viewer__content">
        {/* Header */}
        <div className="viewer-header">
          <div className="viewer-header__title">
            <h1>{tournament?.name || "Tournament Viewer"}</h1>
          </div>
          <div className="viewer-header__actions">
            <button
              className={`btn-toggle ${!showStatus ? "active" : ""}`}
              onClick={() => setShowStatus(!showStatus)}
              title={showStatus ? "Hide Status" : "Show Status"}
            >
              <span>{showStatus ? "📊" : "📊"}</span>{" "}
              {showStatus ? "Hide Status" : "Show Status"}
            </button>
            <button
              className={`btn-toggle ${!showTables ? "active" : ""}`}
              onClick={() => setShowTables(!showTables)}
              title={showTables ? "Hide Tables" : "Show Tables"}
            >
              <span>{showTables ? "🎱" : "🎱"}</span>{" "}
              {showTables ? "Hide Tables" : "Show Tables"}
            </button>
            <button className="btn-setup" onClick={handleNavigateToSetup}>
              <span>⚙️</span> Setup
            </button>
            <button
              className="btn-public-page"
              onClick={handleNavigateToPublicPage}
            >
              <span>🌐</span> Public Page
            </button>
          </div>
        </div>

        {/* Main Content - 3 Columns */}
        <div
          className={`viewer-main ${!showStatus ? "hide-status" : ""} ${
            !showTables ? "hide-tables" : ""
          }`}
        >
          {/* Left: Tournament Status */}
          {showStatus && (
            <div className="viewer-main__left">
              <TournamentStatus
                key={refreshKey}
                tournament={tournament}
                onTournamentStarted={handleTournamentStarted}
              />
            </div>
          )}

          {/* Center: Bracket */}
          <div className="viewer-main__center">
            <ViewerBracket
              tournament={tournament}
              onBracketChange={handleBracketChange}
            />
          </div>

          {/* Right: Tables */}
          {showTables && (
            <div className="viewer-main__right">
              <ViewerTables tournament={tournament} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BuilderViewer;
