import React, { useState, useEffect } from "react";
import { Table, Tag } from "antd";
import { useTournamentPlayers } from "../../../hooks/queries/useTournamentPlayers";
import { tournamentService } from "../../../services";
import CountryFlag from "../../../components/common/CountryFlag";
import "../css/Players.css";

const Players = ({ tournament }) => {
  // Handle both prop names for backward compatibility
  const tournamentData = tournament || {};
  const tournamentId = tournamentData?.id;
  
  // Fetch players list from dedicated endpoint
  const { players, loading } = useTournamentPlayers(tournamentId);
  
  // Fetch player stats with match history
  const [playerStats, setPlayerStats] = useState([]);
  const [statsLoading, setStatsLoading] = useState(false);
  
  useEffect(() => {
    if (!tournamentId) return;
    
    const fetchPlayerStats = async () => {
      try {
        setStatsLoading(true);
        const stats = await tournamentService.getPlayerStats(tournamentId);
        console.log("📊 Player Stats fetched:", stats);
        setPlayerStats(Array.isArray(stats) ? stats : stats?.data || []);
      } catch (err) {
        console.warn("Player stats not available:", err);
        setPlayerStats([]);
      } finally {
        setStatsLoading(false);
      }
    };
    
    fetchPlayerStats();
  }, [tournamentId]);
  
  // Merge players with stats using id or displayName
  const enrichedPlayers = React.useMemo(() => {
    return players.map(player => {
      const stats = playerStats.find(s => 
        s.tournamentPlayerId === player.id || 
        s.tournamentPlayerId === player.tournamentPlayerId ||
        s.displayName === player.displayName
      );
      return { ...player, ...stats };
    });
  }, [players, playerStats]);
  
  // Use enriched players if available, fallback to tournament.playersList
  const playersList = enrichedPlayers.length > 0 ? enrichedPlayers : (tournamentData.playersList || []);
  const totalPlayers = tournamentData.totalPlayers || playersList.length;

  // Debug: Log players data with full details
  console.log("👥 Players Component Data:", {
    playersFromHook: players,
    playerStats: playerStats,
    enrichedPlayers: enrichedPlayers,
    totalPlayers,
    firstPlayer: playersList[0],
    firstPlayerAllFields: playersList[0] ? JSON.stringify(playersList[0], null, 2) : "N/A"
  });
  
  // Check match history fields
  if (playersList.length > 0) {
    console.log("🔍 Match History Fields in first player:");
    console.log({
      matchesWon: playersList[0].matchesWon,
      wins: playersList[0].wins,
      matchesLost: playersList[0].matchesLost,
      losses: playersList[0].losses,
      allKeys: Object.keys(playersList[0])
    });
  }

  const columns = [
    {
      title: "#",
      key: "index",
      render: (text, record, index) => index + 1,
      width: "5%",
    },
    {
      title: "Name",
      dataIndex: "displayName", // Changed from "name" to "displayName" to match API
      key: "displayName",
      render: (text, record) => (
        <div className="player-name-cell">
          {record.country && (
            <CountryFlag
              countryCode={record.country}
              size="small"
              showTooltip={true}
            />
          )}
          <span>{text || "-"}</span>
        </div>
      ),
    },
    {
      title: "Country",
      dataIndex: "country",
      key: "country",
      render: (text) => text || "-",
      width: "10%",
    },
    {
      title: "Place",
      dataIndex: "place",
      key: "place",
      render: (text) => text || "-",
      width: "10%",
    },
    {
      title: "Skill Level",
      dataIndex: "skillLevel",
      key: "skillLevel",
      render: (text) => text || "-",
      width: "12%",
    },
    {
      title: "Seed",
      dataIndex: "seed",
      key: "seed",
      render: (text) => text || "-",
      width: "10%",
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status) => {
        const isConfirmed = status?.toLowerCase() === "confirmed";
        return (
          <Tag color={isConfirmed ? "orange" : "default"}>
            {status?.toUpperCase() || "-"}
          </Tag>
        );
      },
      width: "15%",
    },
    {
      title: "Match History",
      key: "matchHistory",
      render: (_, record) => {
        const wins = record.matchesWon || record.wins || 0;
        const losses = record.matchesLost || record.losses || 0;
        
        if (wins === 0 && losses === 0) {
          return "-";
        }
        
        // Generate W/L badges like TournamentOverview
        const badges = [];
        for (let i = 0; i < Math.min(wins, 6); i++) {
          badges.push(<span key={`w-${i}`} className="match-badge win">W</span>);
        }
        for (let i = 0; i < Math.min(losses, 4); i++) {
          badges.push(<span key={`l-${i}`} className="match-badge loss">L</span>);
        }
        
        return (
          <div className="match-history-badges">
            {badges}
          </div>
        );
      },
      width: "15%",
    },
  ];

  return (
    <div className="players-tab">
      <h2 className="players-tab__title">Players ({totalPlayers})</h2>
      <Table
        columns={columns}
        dataSource={playersList}
        rowKey="id"
        pagination={false}
        className="players-table"
        loading={loading}
      />
    </div>
  );
};

export default Players;