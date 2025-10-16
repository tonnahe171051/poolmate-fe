import React from "react";
import { Table, Tag } from "antd";
import "../css/Players.css";

const Players = ({ tournamentData }) => {
  const { playersList = [], totalPlayers = 0 } = tournamentData;

  const columns = [
    {
      title: "#",
      key: "index",
      render: (text, record, index) => index + 1,
      width: "5%",
    },
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
      render: (text, record) => (
        <div className="player-name-cell">
          {record.country && (
            <img
              src={`https://flagcdn.com/w20/${record.country.toLowerCase()}.png`}
              alt={record.country}
              className="country-flag"
              onError={(e) => {
                e.target.style.display = "none";
              }}
            />
          )}
          <span>{text}</span>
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
          <Tag color={isConfirmed ? "blue" : "default"}>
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
      />
    </div>
  );
};

export default Players;