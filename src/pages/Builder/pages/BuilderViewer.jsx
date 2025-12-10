import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { Spin, message } from "antd";
import BuilderSidebar from "../../../components/Sidebar/BuilderSidebar";
import TournamentStatus from "../components/TournamentStatus";
import ViewerBracket from "../components/ViewerBracket";
import ViewerTables from "../components/ViewerTables";
import tournamentService from "../../../services/tournamentService";
import "../css/builderViewer.css";

const BuilderViewer = () => {
  const { id } = useParams();
  const [tournament, setTournament] = useState(null);
  const [loading, setLoading] = useState(true);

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

  // Auto-refresh status summary every 5 seconds when tournament is running
  useEffect(() => {
    if (!tournament?.isStarted) return;

    const refreshStatusSummary = async () => {
      try {
        const statusSummary = await tournamentService.getStatusSummary(id);
        setTournament((prev) => ({
          ...prev,
          matches: statusSummary.matches,
          tables: statusSummary.tables,
          completionPercent: statusSummary.completionPercent,
          runtime: statusSummary.runtime,
          // ✅ NEW: Merge standings (champion, runnerUp, additionalPlacements)
          standings: {
            champion: statusSummary.champion,
            runnerUp: statusSummary.runnerUp,
            additionalPlacements: statusSummary.additionalPlacements,
          },
        }));
      } catch (error) {
        // Silent refresh, don't spam console
      }
    };

    // Refresh every 5 seconds
    const intervalId = setInterval(refreshStatusSummary, 5000);

    return () => clearInterval(intervalId);
  }, [id, tournament?.isStarted]);

  // Callback when tournament is started
  const handleTournamentStarted = () => {
    // Reload tournament data to get updated status
    fetchTournamentData();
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
            <button className="btn-setup">
              <span>⚙️</span> Setup
            </button>
            <button className="btn-overlays">
              <span>📺</span> Overlays
            </button>
            <button className="btn-public-page">
              <span>🌐</span> Public Page
            </button>
          </div>
        </div>

        {/* Main Content - 3 Columns */}
        <div className="viewer-main">
          {/* Left: Tournament Status */}
          <div className="viewer-main__left">
            <TournamentStatus
              tournament={tournament}
              onTournamentStarted={handleTournamentStarted}
            />
          </div>

          {/* Center: Bracket */}
          <div className="viewer-main__center">
            <ViewerBracket tournament={tournament} />
          </div>

          {/* Right: Tables */}
          <div className="viewer-main__right">
            <ViewerTables tournament={tournament} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default BuilderViewer;
