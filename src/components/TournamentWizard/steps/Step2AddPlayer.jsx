import {
  DeleteOutlined,
  DownOutlined,
  EditOutlined,
  LinkOutlined,
  DisconnectOutlined,
  PlusOutlined,
  UserAddOutlined,
  UsergroupAddOutlined,
  WarningOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import {
  Button,
  Dropdown,
  Input,
  Popconfirm,
  Space,
  Table,
  Tag,
  Alert,
} from "antd";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { tournamentPlayerService } from "../../../services";
import { useQueryClient } from "@tanstack/react-query";
import AddMultiplePlayers from "../modals/AddMultiplePlayers";
import AddPlayer from "../modals/AddPlayer";
import LinkPlayerModal from "../modals/LinkPlayerModal";
import "../stepWizard.css";
import FargoRatingModal from "../modals/FargoRatingModal";

const Step2AddPlayer = ({
  data,
  onNext,
  onBack,
  onClear,
  isFirstStep,
  isLastStep,
  tournamentId,
}) => {
  const queryClient = useQueryClient();
  const [players, setPlayers] = useState([]);
  const [searchValue, setSearchValue] = useState("");
  const [isAddPlayerVisible, setIsAddPlayerVisible] = useState(false);
  const [isEditPlayerVisible, setIsEditPlayerVisible] = useState(false);
  const [isAddMultiplePlayersVisible, setIsAddMultiplePlayersVisible] =
    useState(false);
  const [isLinkPlayerModalVisible, setIsLinkPlayerModalVisible] =
    useState(false);
  const [editingPlayer, setEditingPlayer] = useState(null);
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [loading, setLoading] = useState(false);
  const [unlinkingPlayers, setUnlinkingPlayers] = useState({});
  const [deletingPlayers, setDeletingPlayers] = useState({});
  const [showFargoModal, setShowFargoModal] = useState(false);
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
        nickname: player.nickname,
        country: player.country || "N/A",
        email: player.email || "N/A",
        phone: player.phone || "N/A",
        city: player.city || "N/A",
        seed: player.seed || "N/A",
        skillLevel: player.skillLevel || "N/A",
        status: player.status,
        playerId: player.playerId,
      }));

      setPlayers(formattedPlayers);
      // Update react-query cache so other components (Step4) see the new list
      try {
        queryClient.setQueryData(
          ["tournamentPlayers", tournamentId],
          playersData
        );
      } catch (e) {
        // swallow cache errors
        console.debug("Failed to set tournamentPlayers cache:", e);
      }
    } catch (error) {
      console.error("Error loading tournament players:", error);

      const status = error.response?.status;
      const message = error.response?.data?.message;

      if (status === 401) {
        toast.error("Session expired. Please login again.");
      } else if (status === 403) {
        toast.error("You don't have permission to view tournament players.");
      } else if (status === 404) {
        toast.error("Tournament not found.");
      } else if (message) {
        toast.error(message);
      } else {
        toast.error("Failed to load tournament players");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleFargoApply = async (result) => {
    console.log("Fargo ratings applied:", result);

    // Refresh player list after applying Fargo ratings
    if (tournamentId) {
      try {
        await loadTournamentPlayers();
        toast.success(
          `Successfully applied Fargo ratings to ${result.updatedCount} player(s)!`
        );
      } catch (error) {
        console.error("Error refreshing players:", error);
        toast.error("Failed to refresh player list. Please refresh the page.");
      }
    }
  };

  // Load tournament players on mount
  useEffect(() => {
    if (tournamentId) {
      loadTournamentPlayers();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tournamentId]);

  const unlinkedPlayersCount = players.filter((p) => !p.playerId).length;

  const handleUnlinkPlayer = async (tpId, playerName) => {
    try {
      setUnlinkingPlayers((prev) => ({ ...prev, [tpId]: true }));

      await tournamentPlayerService.unlinkPlayer(tournamentId, tpId);

      toast.success(`Successfully unlinked ${playerName}!`);
      await loadTournamentPlayers();
    } catch (error) {
      console.error("Error unlinking player:", error);

      const status = error.response?.status;
      const message = error.response?.data?.message;

      if (status === 400) {
        if (message?.toLowerCase().includes("not linked")) {
          toast.error("This player is not linked to any profile.");
        } else {
          toast.error(message || "Cannot unlink player.");
        }
      } else if (status === 401) {
        toast.error("Session expired. Please login again.");
      } else if (status === 403) {
        toast.error(
          "You don't have permission to unlink players in this tournament."
        );
      } else if (status === 404) {
        toast.error("Tournament player not found.");
      } else if (status === 500) {
        toast.error("Server error while unlinking player. Please try again.");
      } else if (message) {
        toast.error(message);
      } else {
        toast.error("Failed to unlink player. Please try again.");
      }
    } finally {
      setUnlinkingPlayers((prev) => ({ ...prev, [tpId]: false }));
    }
  };

  const handleEditPlayer = (player) => {
    setEditingPlayer(player);
    setIsEditPlayerVisible(true);
  };

  const handleDeletePlayer = async (tpId, playerName) => {
    try {
      setDeletingPlayers((prev) => ({ ...prev, [tpId]: true }));

      await tournamentPlayerService.deletePlayers(tournamentId, [tpId]);

      toast.success(`Successfully deleted ${playerName}!`);
      await loadTournamentPlayers();

      // Remove from selected if was selected
      setSelectedRowKeys((prev) => prev.filter((key) => key !== tpId));
    } catch (error) {
      console.error("Error deleting player:", error);

      const status = error.response?.status;
      const message = error.response?.data?.message;

      if (status === 400) {
        if (message?.toLowerCase().includes("started")) {
          toast.error("Cannot delete player. Tournament has already started.");
        } else if (message?.toLowerCase().includes("match")) {
          toast.error("Cannot delete player. Player has matches scheduled.");
        } else {
          toast.error(message || "Cannot delete player.");
        }
      } else if (status === 401) {
        toast.error("Session expired. Please login again.");
      } else if (status === 403) {
        toast.error(
          "You don't have permission to delete players in this tournament."
        );
      } else if (status === 404) {
        toast.error("Tournament player not found.");
      } else {
        toast.error(
          "Failed to delete player. Tournament may have already started or player has matches scheduled."
        );
      }
    } finally {
      setDeletingPlayers((prev) => ({ ...prev, [tpId]: false }));
    }
  };

  const handleDeleteSelected = async () => {
    if (selectedRowKeys.length === 0) return;

    try {
      setLoading(true);

      await tournamentPlayerService.deletePlayers(
        tournamentId,
        selectedRowKeys
      );

      toast.success(
        `Successfully deleted ${selectedRowKeys.length} player(s)!`
      );
      setSelectedRowKeys([]);
      await loadTournamentPlayers();
    } catch (error) {
      console.error("Error deleting players:", error);

      const status = error.response?.status;
      const message = error.response?.data?.message;

      if (status === 400) {
        if (message?.toLowerCase().includes("started")) {
          toast.error("Cannot delete players. Tournament has already started.");
        } else if (message?.toLowerCase().includes("match")) {
          toast.error(
            "Cannot delete some players. They have matches scheduled."
          );
        } else {
          toast.error(message || "Cannot delete selected players.");
        }
      } else if (status === 401) {
        toast.error("Session expired. Please login again.");
      } else if (status === 403) {
        toast.error(
          "You don't have permission to delete players in this tournament."
        );
      } else if (status === 404) {
        toast.error("Some players not found.");
      } else if (status === 500) {
        toast.error("Server error while deleting players. Please try again.");
      } else if (message) {
        toast.error(message);
      } else {
        toast.error("Failed to delete players. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAddSinglePlayer = () => {
    if (!tournamentId) {
      toast.error("Tournament ID is missing. Please create tournament first.");
      return;
    }
    setIsAddPlayerVisible(true);
  };

  const handleAddMultiplePlayers = () => {
    if (!tournamentId) {
      toast.error("Tournament ID is missing. Please create tournament first.");
      return;
    }
    setIsAddMultiplePlayersVisible(true);
  };

  const handleCheckPlayerLinks = () => {
    setIsLinkPlayerModalVisible(true);
  };

  const handleAddPlayerSubmit = async () => {
    // Reload players after adding
    await loadTournamentPlayers();
    setIsAddPlayerVisible(false);
  };

  const handleEditPlayerSubmit = async () => {
    // Reload players after editing
    await loadTournamentPlayers();
    setIsEditPlayerVisible(false);
    setEditingPlayer(null);
  };

  const handleAddMultiplePlayersSubmit = async () => {
    // Reload players after adding
    await loadTournamentPlayers();
    setIsAddMultiplePlayersVisible(false);
  };

  const handleLinkPlayerSuccess = async () => {
    // Reload players after linking
    await loadTournamentPlayers();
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

  // Dropdown menu items for Add Player button
  const addPlayerMenuItems = [
    {
      key: "single",
      label: "Add Single Player",
      icon: <UserAddOutlined />,
      onClick: handleAddSinglePlayer,
    },
    {
      key: "multiple",
      label: "Add Multiple Players",
      icon: <UsergroupAddOutlined />,
      onClick: handleAddMultiplePlayers,
    },
  ];

  const columns = [
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
      width: 150,
      render: (text, record) => (
        <Space>
          <span>{text}</span>
          {!record.playerId && (
            <Tag color="orange" style={{ fontSize: "10px" }}>
              Unlinked
            </Tag>
          )}
          {record.playerId && (
            <Tag color="green" style={{ fontSize: "10px" }}>
              Linked
            </Tag>
          )}
        </Space>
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
      width: 150,
      render: (_, record) => (
        <Space>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleEditPlayer(record)}
            style={{ padding: 0, color: "#1890ff" }}
            title="Edit player"
          />

          {record.playerId ? (
            <Popconfirm
              title="Are you sure to unlink this player?"
              description="The player will remain in tournament but won't be linked to their profile."
              onConfirm={() => handleUnlinkPlayer(record.id, record.name)}
              okText="Yes"
              cancelText="No"
            >
              <Button
                type="link"
                icon={<DisconnectOutlined />}
                loading={unlinkingPlayers[record.id]}
                style={{ padding: 0, color: "#ff9800" }}
                title="Unlink player"
              />
            </Popconfirm>
          ) : (
            <Button
              type="link"
              icon={<LinkOutlined />}
              onClick={handleCheckPlayerLinks}
              style={{ padding: 0, color: "#52c41a" }}
              title="Link player"
            />
          )}

          <Popconfirm
            title="Are you sure to delete this player?"
            description="This action cannot be undone."
            onConfirm={() => handleDeletePlayer(record.id, record.name)}
            okText="Yes"
            cancelText="No"
            okButtonProps={{ danger: true }}
          >
            <Button
              type="link"
              icon={<DeleteOutlined />}
              loading={deletingPlayers[record.id]}
              style={{ padding: 0, color: "#ff4d4f" }}
              title="Delete player"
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

      {/* Unlinked Players Warning */}
      {unlinkedPlayersCount > 0 && (
        <Alert
          message={`${unlinkedPlayersCount} of ${players.length} players appear to not have linked player records.`}
          description="We recommend checking for player links to maintain consistent player data."
          type="warning"
          showIcon
          icon={<WarningOutlined />}
          action={
            <Button
              size="small"
              type="primary"
              onClick={handleCheckPlayerLinks}
            >
              Check Player Links
            </Button>
          }
          style={{ marginBottom: "16px" }}
        />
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

          <Dropdown
            menu={{ items: addPlayerMenuItems }}
            disabled={!tournamentId}
          >
            <Button
              type="primary"
              icon={<PlusOutlined />}
              style={{
                backgroundColor: "#E5B300",
                borderColor: "#E5B300",
                borderRadius: "6px",
                fontWeight: "500",
              }}
            >
              Add Player <DownOutlined />
            </Button>
          </Dropdown>
          <Button
            icon={<SearchOutlined />}
            onClick={() => setShowFargoModal(true)}
            disabled={players.length === 0}
          >
            Get Fargo Rating
          </Button>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <Input
            placeholder="Search players..."
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            style={{ width: "300px" }}
          />
          <Popconfirm
            title={`Delete ${selectedRowKeys.length} selected player(s)?`}
            description="This action cannot be undone."
            onConfirm={handleDeleteSelected}
            okText="Yes"
            cancelText="No"
            okButtonProps={{ danger: true }}
            disabled={selectedRowKeys.length === 0}
          >
            <Button
              onClick={() => {}}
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
          </Popconfirm>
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

      {/* Add Single Player Modal */}
      <AddPlayer
        visible={isAddPlayerVisible}
        onCancel={() => setIsAddPlayerVisible(false)}
        onSubmit={handleAddPlayerSubmit}
        tournamentId={tournamentId}
        mode="add"
      />

      {/* Edit Player Modal */}
      <AddPlayer
        visible={isEditPlayerVisible}
        onCancel={() => {
          setIsEditPlayerVisible(false);
          setEditingPlayer(null);
        }}
        onSubmit={handleEditPlayerSubmit}
        tournamentId={tournamentId}
        mode="edit"
        editingPlayer={editingPlayer}
      />

      {/* Add Multiple Players Modal */}
      <AddMultiplePlayers
        visible={isAddMultiplePlayersVisible}
        onCancel={() => setIsAddMultiplePlayersVisible(false)}
        onSubmit={handleAddMultiplePlayersSubmit}
        tournamentId={tournamentId}
      />

      {/* Link Player Modal */}
      <LinkPlayerModal
        visible={isLinkPlayerModalVisible}
        onCancel={() => setIsLinkPlayerModalVisible(false)}
        onSuccess={handleLinkPlayerSuccess}
        tournamentId={tournamentId}
        players={players}
      />
      {/* Fargo Rating Modal */}
      <FargoRatingModal
        visible={showFargoModal}
        onCancel={() => setShowFargoModal(false)}
        onApply={handleFargoApply}
        players={players}
        tournamentId={tournamentId}
      />
    </div>
  );
};

export default Step2AddPlayer;
