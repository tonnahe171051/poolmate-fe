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

  useEffect(() => {
    const fetchTournamentData = async () => {
      try {
        setLoading(true);
        const data = await tournamentService.getTournamentDetail(id);
        setTournament(data);
      } catch (error) {
        console.error("Error fetching tournament:", error);
        message.error("Failed to load tournament data");
      } finally {
        setLoading(false);
      }
    };

    fetchTournamentData();
  }, [id]);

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
            <TournamentStatus tournament={tournament} />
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
