import {
  CloseCircleOutlined,
  LinkOutlined,
  PlusCircleOutlined,
  UserOutlined,
} from "@ant-design/icons";
import {
  Alert,
  Avatar,
  Button,
  Checkbox,
  Empty,
  Input,
  List,
  Modal,
  Space,
  Tabs,
  Typography,
} from "antd";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { tournamentPlayerService } from "../../../services";

const { Text, Title } = Typography;
const { Search } = Input;

const LinkPlayerModal = ({
  visible,
  onCancel,
  onSuccess,
  tournamentId,
  players = [], // Add default empty array
}) => {
  const [activeTab, setActiveTab] = useState("unlinked");
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [selectedPlayers, setSelectedPlayers] = useState([]);
  const [linkingPlayers, setLinkingPlayers] = useState({});
  const [creatingProfiles, setCreatingProfiles] = useState({});

  // Separate players into linked and unlinked
  const unlinkedPlayers = players.filter((p) => !p.playerId);

  const searchMissingPlayers = async () => {
    const searches = unlinkedPlayers.map((player) =>
      tournamentPlayerService.searchPlayers(player.name, 3)
    );

    try {
      await Promise.all(searches);
    } catch (error) {
      console.error("Error searching missing players:", error);
    }
  };

  useEffect(() => {
    if (visible && unlinkedPlayers.length > 0) {
      // Auto search for missing players
      searchMissingPlayers();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, unlinkedPlayers.length]);

  const handleSearch = async (value) => {
    if (!value || value.trim().length < 2) {
      setSearchResults([]);
      return;
    }

    try {
      setSearching(true);
      const results = await tournamentPlayerService.searchPlayers(value, 10);
      setSearchResults(results);
    } catch (error) {
      console.error("Error searching players:", error);

      const status = error.response?.status;
      const message = error.response?.data?.message;

      if (status === 401) {
        toast.error("Session expired. Please login again.");
      } else if (status === 403) {
        toast.error("You don't have permission to search players.");
      } else if (status === 500) {
        toast.error("Server error. Please try again later.");
      } else if (message) {
        toast.error(message);
      } else {
        toast.error("Failed to search players. Please try again.");
      }
    } finally {
      setSearching(false);
    }
  };

  const handleLinkPlayer = async (tpId, playerId, playerName) => {
    try {
      setLinkingPlayers((prev) => ({ ...prev, [tpId]: true }));

      await tournamentPlayerService.linkPlayer(tournamentId, tpId, {
        playerId: playerId,
        overwriteSnapshot: true,
      });

      toast.success(`Successfully linked ${playerName}!`);
      setSearchResults([]);
      onSuccess();
    } catch (error) {
      console.error("Error linking player:", error);

      const status = error.response?.status;
      const message = error.response?.data?.message;

      if (status === 400) {
        if (message?.toLowerCase().includes("not found")) {
          toast.error("Player profile not found in database.");
        } else if (message?.toLowerCase().includes("already")) {
          toast.error("This player is already linked.");
        } else {
          toast.error(message || "Invalid link request.");
        }
      } else if (status === 401) {
        toast.error("Session expired. Please login again.");
      } else if (status === 403) {
        toast.error(
          "You don't have permission to link players in this tournament."
        );
      } else if (status === 404) {
        toast.error("Tournament player not found.");
      } else if (status === 500) {
        toast.error("Server error while linking player. Please try again.");
      } else if (message) {
        toast.error(message);
      } else {
        toast.error("Failed to link player. Please try again.");
      }
    } finally {
      setLinkingPlayers((prev) => ({ ...prev, [tpId]: false }));
    }
  };

  const handleCreateProfile = async (tpId, playerName) => {
    try {
      setCreatingProfiles((prev) => ({ ...prev, [tpId]: true }));

      await tournamentPlayerService.createProfileFromSnapshot(
        tournamentId,
        tpId,
        { copyBackToSnapshot: true }
      );

      toast.success(`Successfully created profile for ${playerName}!`);
      onSuccess();
    } catch (error) {
      console.error("Error creating profile:", error);

      const status = error.response?.status;
      const message = error.response?.data?.message;

      if (status === 400) {
        if (message?.toLowerCase().includes("invalid")) {
          toast.error("Invalid player data. Please check player information.");
        } else if (message?.toLowerCase().includes("missing")) {
          toast.error("Missing required player information.");
        } else {
          toast.error(message || "Cannot create player profile.");
        }
      } else if (status === 401) {
        toast.error("Session expired. Please login again.");
      } else if (status === 403) {
        toast.error("You don't have permission to create player profiles.");
      } else if (status === 404) {
        toast.error("Tournament player not found.");
      } else if (status === 409) {
        toast.error("A player profile with this information already exists.");
      } else if (status === 500) {
        toast.error("Server error while creating profile. Please try again.");
      } else if (message) {
        toast.error(message);
      } else {
        toast.error("Failed to create player profile. Please try again.");
      }
    } finally {
      setCreatingProfiles((prev) => ({ ...prev, [tpId]: false }));
    }
  };

  const handleCreateSelectedProfiles = async () => {
    if (selectedPlayers.length === 0) return;

    const promises = selectedPlayers.map((tpId) =>
      tournamentPlayerService.createProfileFromSnapshot(tournamentId, tpId, {
        copyBackToSnapshot: true,
      })
    );

    try {
      const results = await Promise.allSettled(promises);

      const successCount = results.filter(
        (r) => r.status === "fulfilled"
      ).length;
      const failedCount = results.filter((r) => r.status === "rejected").length;

      if (successCount > 0) {
        toast.success(
          `Successfully created ${successCount} player profile(s)!`
        );
      }

      if (failedCount > 0) {
        const firstError = results.find((r) => r.status === "rejected")?.reason;
        const status = firstError?.response?.status;
        const message = firstError?.response?.data?.message;

        if (status === 400) {
          toast.error(
            `Failed to create ${failedCount} profile(s). Invalid player data.`
          );
        } else if (status === 403) {
          toast.error(
            `Failed to create ${failedCount} profile(s). Permission denied.`
          );
        } else if (message) {
          toast.error(`Failed to create ${failedCount} profile(s). ${message}`);
        } else {
          toast.error(`Failed to create ${failedCount} profile(s).`);
        }
      }

      if (successCount > 0) {
        setSelectedPlayers([]);
        onSuccess();
      }
    } catch (error) {
      console.error("Error creating profiles:", error);
      toast.error("Unexpected error while creating player profiles.");
    }
  };

  const unlinkedTab = (
    <div>
      <Alert
        message="Unlinked Players"
        description="These players in your tournament don't have linked player records. Search and link them to existing players."
        type="info"
        showIcon
        style={{ marginBottom: 16 }}
      />

      <List
        dataSource={unlinkedPlayers}
        locale={{ emptyText: <Empty description="No unlinked players" /> }}
        renderItem={(player) => (
          <List.Item
            key={player.id}
            style={{
              padding: "16px",
              background: "#fafafa",
              marginBottom: "8px",
              borderRadius: "6px",
            }}
          >
            <List.Item.Meta
              avatar={<Avatar icon={<UserOutlined />} />}
              title={<Text strong>{player.name}</Text>}
              description={
                <Space direction="vertical" size={4}>
                  {player.email !== "N/A" && (
                    <Text type="secondary">Email: {player.email}</Text>
                  )}
                  {player.phone !== "N/A" && (
                    <Text type="secondary">Phone: {player.phone}</Text>
                  )}
                  {player.country !== "N/A" && (
                    <Text type="secondary">Country: {player.country}</Text>
                  )}
                </Space>
              }
            />
            <Space>
              <Search
                placeholder="Search player to link..."
                onSearch={handleSearch}
                style={{ width: 250 }}
                loading={searching}
              />
              <Button
                type="primary"
                icon={<LinkOutlined />}
                disabled={searchResults.length === 0}
                onClick={() =>
                  searchResults[0] &&
                  handleLinkPlayer(player.id, searchResults[0].id, player.name)
                }
                loading={linkingPlayers[player.id]}
              >
                Link
              </Button>
            </Space>
          </List.Item>
        )}
      />

      {searchResults.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <Title level={5}>Search Results:</Title>
          <List
            dataSource={searchResults}
            renderItem={(result) => (
              <List.Item key={result.id}>
                <List.Item.Meta
                  avatar={
                    <Avatar
                      icon={<UserOutlined />}
                      style={{ backgroundColor: "#52c41a" }}
                    />
                  }
                  title={result.fullName}
                  description={`ID: ${result.id} | Email: ${
                    result.email || "N/A"
                  } | Phone: ${result.phone || "N/A"}`}
                />
              </List.Item>
            )}
          />
        </div>
      )}
    </div>
  );

  const missingTab = (
    <div>
      <Alert
        message="Missing Players"
        description="These players don't exist in the database. Create player records for them."
        type="warning"
        showIcon
        style={{ marginBottom: 16 }}
      />

      {unlinkedPlayers.length > 0 && (
        <Space style={{ marginBottom: 16 }}>
          <Checkbox
            checked={selectedPlayers.length === unlinkedPlayers.length}
            indeterminate={
              selectedPlayers.length > 0 &&
              selectedPlayers.length < unlinkedPlayers.length
            }
            onChange={(e) => {
              if (e.target.checked) {
                setSelectedPlayers(unlinkedPlayers.map((p) => p.id));
              } else {
                setSelectedPlayers([]);
              }
            }}
          >
            Select all
          </Checkbox>
          <Button
            type="primary"
            icon={<PlusCircleOutlined />}
            onClick={handleCreateSelectedProfiles}
            disabled={selectedPlayers.length === 0}
          >
            Create {selectedPlayers.length} Player Record(s)
          </Button>
        </Space>
      )}

      <List
        dataSource={unlinkedPlayers}
        locale={{ emptyText: <Empty description="No missing players" /> }}
        renderItem={(player) => (
          <List.Item
            key={player.id}
            style={{
              padding: "16px",
              background: "#fff7e6",
              marginBottom: "8px",
              borderRadius: "6px",
              border: "1px solid #ffd666",
            }}
          >
            <Checkbox
              checked={selectedPlayers.includes(player.id)}
              onChange={(e) => {
                if (e.target.checked) {
                  setSelectedPlayers([...selectedPlayers, player.id]);
                } else {
                  setSelectedPlayers(
                    selectedPlayers.filter((id) => id !== player.id)
                  );
                }
              }}
              style={{ marginRight: 12 }}
            />
            <List.Item.Meta
              avatar={
                <Avatar
                  icon={<CloseCircleOutlined />}
                  style={{ backgroundColor: "#ff4d4f" }}
                />
              }
              title={<Text strong>{player.name}</Text>}
              description={
                <Space direction="vertical" size={4}>
                  {player.email !== "N/A" && (
                    <Text type="secondary">Email: {player.email}</Text>
                  )}
                  {player.phone !== "N/A" && (
                    <Text type="secondary">Phone: {player.phone}</Text>
                  )}
                </Space>
              }
            />
            <Button
              type="primary"
              icon={<PlusCircleOutlined />}
              onClick={() => handleCreateProfile(player.id, player.name)}
              loading={creatingProfiles[player.id]}
              style={{ backgroundColor: "#52c41a", borderColor: "#52c41a" }}
            >
              Create Profile
            </Button>
          </List.Item>
        )}
      />
    </div>
  );

  const tabItems = [
    {
      key: "unlinked",
      label: (
        <span>
          <UserOutlined /> UNLINKED PLAYERS ({unlinkedPlayers.length})
        </span>
      ),
      children: unlinkedTab,
    },
    {
      key: "missing",
      label: (
        <span>
          <CloseCircleOutlined /> MISSING PLAYERS ({unlinkedPlayers.length})
        </span>
      ),
      children: missingTab,
    },
  ];

  return (
    <Modal
      title={<Title level={4}>Link Player Records</Title>}
      open={visible}
      onCancel={onCancel}
      footer={[
        <Button key="cancel" onClick={onCancel}>
          Cancel
        </Button>,
        <Button
          key="done"
          type="primary"
          onClick={onCancel}
          style={{ backgroundColor: "#52c41a", borderColor: "#52c41a" }}
        >
          Done
        </Button>,
      ]}
      width={800}
      destroyOnClose
    >
      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        items={tabItems}
        style={{ minHeight: 400 }}
      />
    </Modal>
  );
};

export default LinkPlayerModal;
