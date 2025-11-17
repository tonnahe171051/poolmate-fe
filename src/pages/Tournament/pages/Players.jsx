import React from "react";
import { Table, Tag } from "antd";
import { useTournamentPlayers } from "../../../hooks/queries/useTournamentPlayers";
import CountryFlag from "../../../components/common/CountryFlag";
import "../css/Players.css";

const Players = ({ tournament }) => {
  // Handle both prop names for backward compatibility
  const tournamentData = tournament || {};
  const tournamentId = tournamentData?.id;
  
  // Fetch players list from dedicated endpoint
  const { players, loading } = useTournamentPlayers(tournamentId);
  
  // Use fetched players if available, fallback to tournament.playersList
  const playersList = players.length > 0 ? players : (tournamentData.playersList || []);
  const totalPlayers = tournamentData.totalPlayers || playersList.length;

  // Debug: Log players data
  console.log("👥 Players Component Data:", {
    playersFromHook: players,
    playersFromTournament: tournamentData.playersList,
    finalPlayersList: playersList,
    totalPlayers,
    firstPlayer: playersList[0]
  });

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
      render: () => "-", // Placeholder as data is not available in playersList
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