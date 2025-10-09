import React, { useState } from "react";
import { Button, Table, Tag, Progress, Space } from "antd";
import { EditOutlined, EyeOutlined, PlusOutlined } from "@ant-design/icons";
import "../css/tournamentBuilder.css";
import { useNavigate } from "react-router-dom";
import TournamentList from "./TournamentList";

const TournamentBuilder = () => {
  const navigate = useNavigate();
  // Mock data cho tournaments
  const handleCreateTournament = () => {
    navigate("/builder/create");
  };
  const handleEditTournament = (id) => {
    navigate(`/builder/edit/${id}`);
  };

  const handleViewTournament = (id) => {
    navigate(`/builder/view/${id}`);
  };
  
  const [tournaments] = useState([
    {
      key: 1,
      created: "11/11/2022",
      name: "Fire&Blood",
      player: 27,
      type: "Double Elimination",
      progress: 100,
      status: "Completed",
      gameType: "Eight Ball",
      location: "FPT, Ho Noi",
    },
    {
      key: 2,
      created: "11/11/2022",
      name: "Fire&Blood",
      player: 27,
      type: "Double Elimination",
      progress: 100,
      status: "Completed",
      gameType: "Eight Ball",
      location: "FPT, Ho Noi",
    },
    {
      key: 3,
      created: "11/11/2022",
      name: "Fire&Blood",
      player: 27,
      type: "Double Elimination",
      progress: 100,
      status: "Completed",
      gameType: "Eight Ball",
      location: "FPT, Ho Noi",
    },
  ]);

  // Table columns configuration
  const columns = [
    {
      title: "Created",
      dataIndex: "created",
      key: "created",
      width: 100,
    },
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
      width: 120,
    },
    {
      title: "Player",
      dataIndex: "player",
      key: "player",
      width: 80,
      align: "center",
    },
    {
      title: "Type",
      dataIndex: "type",
      key: "type",
      width: 150,
      render: (type) => (
        <Tag color="green" style={{ borderRadius: "4px" }}>
          {type}
        </Tag>
      ),
    },
    {
      title: "Progress",
      dataIndex: "progress",
      key: "progress",
      width: 100,
      render: (progress) => (
        <Progress
          percent={progress}
          size="small"
          strokeColor="#52c41a"
          showInfo={false}
        />
      ),
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      width: 100,
      render: (status) => (
        <Tag color="green" style={{ borderRadius: "4px" }}>
          {status}
        </Tag>
      ),
    },
    {
      title: "Game Type",
      dataIndex: "gameType",
      key: "gameType",
      width: 100,
    },
    {
      title: "Location",
      dataIndex: "location",
      key: "location",
      width: 120,
    },
    {
      title: "Actions",
      key: "actions",
      render: (_, record) => (
        <Space>
          <Button
            type="primary"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEditTournament(record.key)}
          >
            Edit
          </Button>
          <Button 
            size="small" 
            icon={<EyeOutlined />}
            onClick={() => handleViewTournament(record.key)}
          >
            View
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div className="tournament-builder">
      {/* Hero Section */}
      <div className="tournament-hero">
        <div className="tournament-hero__content">
          <h1 className="tournament-hero__title">
            This is the time to create your ultimate tournament.
          </h1>
          <Button
            type="primary"
            size="large"
            icon={<PlusOutlined />}
            className="tournament-hero__button"
            onClick={handleCreateTournament}
          >
            CREATE TOURNAMENT
          </Button>
        </div>
      </div>

      {/* Tournaments Table Section */}
      <div className="tournament-table-section">
        <h2 className="tournament-table__title">My tournaments</h2>
        <Table
          columns={columns}
          dataSource={tournaments}
          pagination={false}
          className="tournament-table"
          size="middle"
        />
      </div>
      <div>
        <TournamentList />
      </div>
    </div>
  );
};

export default TournamentBuilder;
