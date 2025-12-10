import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button, Tabs, Spin, Alert } from "antd";
import {
  LeftOutlined,
  ShareAltOutlined,
} from "@ant-design/icons";
import TournamentOverview from "./TournamentOverview";
import TournamentBracket from "./TournamentBracket";
import LiveScores from "./LiveScores";
import Players from "./Players";
import useTournamentDetail from "../../../hooks/queries/useTournamentDetail";
import tournamentHubService from "../../../services/tournamentHubService";
import "../css/viewTournament.css";

const { TabPane } = Tabs;

const ViewTournament = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("overview");
  
  // Use custom hook to fetch tournament detail
  const { tournament, loading, error, refetch } = useTournamentDetail(parseInt(id));

  // SignalR connection for real-time updates
  useEffect(() => {
    const token = localStorage.getItem("token"); // Fixed: was "accessToken"
    const tournamentId = parseInt(id);
    
    if (!token || !id) {
      console.log("[SignalR] Skipped - no token or id");
      return;
    }

    const setupSignalR = async () => {
      try {
        console.log("[SignalR] Connecting to tournament:", tournamentId);
        await tournamentHubService.startConnection(token);
        const joinResult = await tournamentHubService.joinTournament(tournamentId);
        console.log("[SignalR] Connected:", joinResult);
      } catch (err) {
        console.warn("[SignalR] Connection failed:", err.message);
      }
    };

    setupSignalR();

    // Subscribe to match updates to refetch data
    const unsubscribeMatch = tournamentHubService.onMatchUpdated((matchData) => {
      console.log("[SignalR] 🔴 Match updated - refetching tournament data...", matchData);
      refetch();
    });

    const unsubscribeBracket = tournamentHubService.onBracketUpdated((bracketData) => {
      console.log("[SignalR] 🔴 Bracket updated - refetching tournament data...", bracketData);
      refetch();
    });

    return () => {
      unsubscribeMatch();
      unsubscribeBracket();
      tournamentHubService.leaveTournament(tournamentId);
    };
  }, [id, refetch]);

  // Scroll to top when component mounts or id changes
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  const handleBack = () => {
    navigate("/tournaments");
  };

  const handleShare = () => {
    console.log("Share tournament");
  };

  // Show error state if fetch failed
  if (error && !loading) {
    return (
      <div className="view-tournament">
        <div className="view-tournament__header">
          <div className="view-tournament__header-content">
            <Button
              icon={<LeftOutlined />}
              onClick={handleBack}
              className="view-tournament__back-btn"
              type="text"
            >
              Back
            </Button>
            <h1 className="view-tournament__title">Tournament Not Found</h1>
          </div>
        </div>
        <div className="view-tournament__content">
          <div className="view-tournament__error">
            <Alert
              message="Error"
              description={error}
              type="error"
              showIcon
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="view-tournament">
      <div className="view-tournament__header">
        <div className="view-tournament__header-content">
          <Button
            icon={<LeftOutlined />}
            onClick={handleBack}
            className="view-tournament__back-btn"
            type="text"
          >
            Back
          </Button>
          <h1 className="view-tournament__title">
            {tournament?.name || "Loading..."}
          </h1>
          <div className="view-tournament__actions">
            <Button
              icon={<ShareAltOutlined />}
              onClick={handleShare}
              className="view-tournament__action-btn"
            >
              Share
            </Button>
          </div>
        </div>
      </div>

      <div className="view-tournament__nav">
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          className="view-tournament__tabs"
        >
          <TabPane tab="OVERVIEW" key="overview" />
          <TabPane tab="BRACKET/MATCHES" key="bracket" />
          <TabPane tab="LIVE SCORES" key="livescores" />
          <TabPane tab="PLAYERS" key="players" />
        </Tabs>
      </div>

      <div className="view-tournament__content">
        {loading ? (
          <div className="view-tournament__loading">
            <Spin size="large" tip="Loading tournament details..." />
          </div>
        ) : (
          <>
            {activeTab === "bracket" ? (
              <TournamentBracket tournamentData={tournament} tournamentId={parseInt(id)} />
            ) : activeTab === "overview" ? (
              <TournamentOverview 
                tournament={tournament} 
                onSwitchToPlayers={() => setActiveTab("players")}
              />
            ) : activeTab === "livescores" ? (
              <LiveScores tournament={tournament} />
            ) : activeTab === "players" ? (
              <Players tournament={tournament} />
            ) : null}
          </>
        )}
      </div>
    </div>
  );
};

export default ViewTournament;
