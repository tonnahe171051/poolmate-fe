import React, { useState, useEffect } from "react";
import { Button, Table, Input, Select, Tag, Space, Popconfirm } from "antd";
import { PlusOutlined, DeleteOutlined, EditOutlined } from "@ant-design/icons";
import { toast } from "react-toastify";
import AddPlayer from "../modals/AddPlayer";
import { tournamentPlayerService } from "../../../services";
import "../stepWizard.css";

const { Option } = Select;

const Step2AddPlayer = ({
  data,
  onNext,
  onBack,
  onClear,
  isFirstStep,
  isLastStep,
  tournamentId, // Receive tournamentId from StepWizard
}) => {
  const [players, setPlayers] = useState([]);
  const [editingKey, setEditingKey] = useState("");
  const [searchValue, setSearchValue] = useState("");
  const [isAddPlayerVisible, setIsAddPlayerVisible] = useState(false);
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [loading, setLoading] = useState(false);

  // Load tournament players on mount
  useEffect(() => {
    if (tournamentId) {
      loadTournamentPlayers();
    }
  }, [tournamentId]);

  const loadTournamentPlayers = async () => {
    try {
      setLoading(true);
      const playersData = await tournamentPlayerService.getTournamentPlayers(
        tournamentId
      );

      // Transform data to match table format
      const formattedPlayers = playersData.map((player) => ({
        key: player.id,
        id: player.id,
        name: player.displayName,
        country: player.country || "N/A",
        email: player.email || "N/A",
        phone: player.phone || "N/A",
        seed: player.seed || "N/A",
        skillLevel: player.skillLevel || "N/A",
        status: player.status,
        playerId: player.playerId,
      }));

      setPlayers(formattedPlayers);
    } catch (error) {
      console.error("Error loading tournament players:", error);
      toast.error("Failed to load tournament players");
    } finally {
      setLoading(false);
    }
  };

  const isEditing = (record) => record.key === editingKey;

  const edit = (record) => {
    setEditingKey(record.key);
  };

  const cancel = () => {
    setEditingKey("");
  };

  const save = async (key) => {
    setEditingKey("");
  };

  const handleDelete = (key) => {
    setPlayers(players.filter((player) => player.key !== key));
  };

  const handleDeleteSelected = () => {
    setPlayers(
      players.filter((player) => !selectedRowKeys.includes(player.key))
    );
    setSelectedRowKeys([]);
  };

  const handleAddPlayer = () => {
    if (!tournamentId) {
      toast.error("Tournament ID is missing. Please create tournament first.");
      return;
    }
    setIsAddPlayerVisible(true);
  };

  const handleAddPlayerSubmit = async (result) => {
    // Reload players after adding
    await loadTournamentPlayers();
    setIsAddPlayerVisible(false);
    toast.success("Player list updated!");
  };

  const handleNext = () => {
    onNext({ players });
  };

  const handleClear = () => {
    setPlayers([]);
    setSelectedRowKeys([]);
    onClear();
  };

  const rowSelection = {
    selectedRowKeys,
    onChange: (newSelectedRowKeys) => {
      setSelectedRowKeys(newSelectedRowKeys);
    },
  };

  const columns = [
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
      width: 150,
      render: (text) => (
        <span style={{ color: "#1890ff", cursor: "pointer" }}>{text}</span>
      ),
    },
    {
      title: "Country",
      dataIndex: "country",
      key: "country",
      width: 120,
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
      width: 150,
    },
    {
      title: "Phone",
      dataIndex: "phone",
      key: "phone",
      width: 120,
    },
    {
      title: "Seed",
      dataIndex: "seed",
      key: "seed",
      width: 80,
    },
    {
      title: "Skill Level",
      dataIndex: "skillLevel",
      key: "skillLevel",
      width: 120,
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      width: 120,
      render: (status) => {
        const color = status === "Confirmed" ? "green" : "orange";
        return <Tag color={color}>{status}</Tag>;
      },
    },
    {
      title: "Action",
      key: "action",
      width: 120,
      render: (_, record) => (
        <Space>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => edit(record)}
            style={{ padding: 0, color: "#1890ff" }}
          />
          <Popconfirm
            title="Are you sure to delete this player?"
            onConfirm={() => handleDelete(record.key)}
            okText="Yes"
            cancelText="No"
          >
            <Button
              type="link"
              icon={<DeleteOutlined />}
              style={{ padding: 0, color: "#ff4d4f" }}
            />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const filteredPlayers = players.filter(
    (player) =>
      player.name.toLowerCase().includes(searchValue.toLowerCase()) ||
      (player.email &&
        player.email.toLowerCase().includes(searchValue.toLowerCase()))
  );

  return (
    <div className="step-form">
      <h2 className="step-form__title">STEP 2 - Add Players</h2>

      {!tournamentId && (
        <div
          style={{
            padding: "16px",
            background: "#fff7e6",
            border: "1px solid #ffd666",
            borderRadius: "6px",
            marginBottom: "16px",
          }}
        >
          ⚠️ Tournament must be created first before adding players
        </div>
      )}

      <div className="step2-header" style={{ marginBottom: "24px" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
            marginBottom: "16px",
          }}
        >
          <Tag
            color="#E5B300"
            style={{
              padding: "8px 16px",
              borderRadius: "20px",
              fontSize: "14px",
              fontWeight: "500",
            }}
          >
            All Players ({players.length})
          </Tag>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAddPlayer}
            disabled={!tournamentId}
            style={{
              backgroundColor: "#E5B300",
              borderColor: "#E5B300",
              borderRadius: "6px",
              fontWeight: "500",
            }}
          >
            Add Player
          </Button>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <Input
            placeholder="Search players..."
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            style={{ width: "300px" }}
          />
          <Button
            onClick={handleDeleteSelected}
            disabled={selectedRowKeys.length === 0}
            style={{
              backgroundColor:
                selectedRowKeys.length > 0 ? "#ff4d4f" : "#f5f5f5",
              borderColor: selectedRowKeys.length > 0 ? "#ff4d4f" : "#d9d9d9",
              color: selectedRowKeys.length > 0 ? "white" : "#00000040",
              borderRadius: "6px",
            }}
          >
            Remove
          </Button>
          <Button
            style={{
              backgroundColor: selectedRowKeys.length > 0 ? "#52c41a" : "#fff",
              borderColor: selectedRowKeys.length > 0 ? "#52c41a" : "#d9d9d9",
              color: selectedRowKeys.length > 0 ? "white" : "#000",
              borderRadius: "6px",
            }}
          >
            Selected {selectedRowKeys.length}
          </Button>
        </div>
      </div>

      <div
        className="step-form__fields"
        style={{ flex: 1, overflow: "hidden" }}
      >
        <Table
          columns={columns}
          dataSource={filteredPlayers}
          rowSelection={rowSelection}
          loading={loading}
          pagination={false}
          scroll={{ y: 400 }}
          size="middle"
          className="players-table"
          style={{
            backgroundColor: "white",
            borderRadius: "8px",
            border: "1px solid #f0f0f0",
          }}
        />
      </div>

      <div className="step-form__actions">
        <div className="step-form__actions-left">
          {!isFirstStep && (
            <Button onClick={onBack} size="large">
              Back
            </Button>
          )}
        </div>

        <div className="step-form__actions-right">
          <Button
            onClick={handleClear}
            size="large"
            style={{ marginRight: 16 }}
          >
            Clear
          </Button>

          <Button
            type="primary"
            onClick={handleNext}
            size="large"
            className="step-form__next-btn"
          >
            {isLastStep ? "Complete Tournament" : "Go to Step 3"}
          </Button>
        </div>
      </div>

      <AddPlayer
        visible={isAddPlayerVisible}
        onCancel={() => setIsAddPlayerVisible(false)}
        onSubmit={handleAddPlayerSubmit}
        tournamentId={tournamentId}
      />
    </div>
  );
};

export default Step2AddPlayer;
