import React, { useState, useEffect } from "react";
import {
  Modal,
  Form,
  Input,
  Select,
  Button,
  AutoComplete,
  InputNumber,
} from "antd";
import { toast } from "react-toastify";
import { COUNTRIES } from "../../../constants/countries";
import { PLAYER_VALIDATION } from "../../../utils/validation";
import { tournamentPlayerService } from "../../../services";

const { Option } = Select;

const PLAYER_STATUS_OPTIONS = [
  { value: "Confirmed", label: "Confirmed", color: "#52c41a" },
  { value: "Unconfirmed", label: "Unconfirmed", color: "#fa8c16" },
];

const AddPlayer = ({
  visible,
  onCancel,
  onSubmit,
  tournamentId,
  editingPlayer = null, // New prop for edit mode
  mode = "add", // "add" or "edit"
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [searchingPlayers, setSearchingPlayers] = useState(false);
  const [playerOptions, setPlayerOptions] = useState([]);

  const isEditMode = mode === "edit" && editingPlayer;

  // Populate form when editing
  useEffect(() => {
    if (isEditMode && visible) {
      form.setFieldsValue({
        playerId: editingPlayer.playerId || null,
        displayName: editingPlayer.name || "",
        nickname: editingPlayer.nickname || "",
        email: editingPlayer.email !== "N/A" ? editingPlayer.email : "",
        phone: editingPlayer.phone !== "N/A" ? editingPlayer.phone : "",
        country: editingPlayer.country !== "N/A" ? editingPlayer.country : "",
        city: editingPlayer.city || "",
        skillLevel:
          editingPlayer.skillLevel !== "N/A"
            ? editingPlayer.skillLevel
            : undefined,
        seed: editingPlayer.seed !== "N/A" ? editingPlayer.seed : undefined,
        status: editingPlayer.status || "Confirmed",
      });
    } else if (!visible) {
      form.resetFields();
      setPlayerOptions([]);
    }
  }, [visible, isEditMode, editingPlayer, form]);

  const handlePlayerSearch = async (value) => {
    if (!value || value.trim().length < 2) {
      setPlayerOptions([]);
      return;
    }

    try {
      setSearchingPlayers(true);
      const players = await tournamentPlayerService.searchPlayers(value, 10);
      setPlayerOptions(
        players.map((player) => ({
          value: player.fullName,
          label: `${player.fullName} (ID: ${player.id})`,
          player: player,
        }))
      );
    } catch (error) {
      console.error("Error searching players:", error);
      const status = error.response?.status;
      const message = error.response?.data?.message;

      if (status === 401) {
        toast.error("Session expired. Please login again.");
      } else if (status === 403) {
        toast.error("You don't have permission to search players.");
      } else if (message) {
        toast.error(message);
      } else {
        toast.error("Failed to search players");
      }
    } finally {
      setSearchingPlayers(false);
    }
  };

  const handlePlayerSelect = (value, option) => {
    const player = option.player;
    if (player) {
      form.setFieldsValue({
        playerId: player.id,
        displayName: player.fullName,
        email: player.email || "",
        phone: player.phone || "",
        country: player.country || "",
        city: player.city || "",
        skillLevel: player.skillLevel || undefined,
      });
      // Clear search options after selection
      setPlayerOptions([]);
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      if (!tournamentId) {
        toast.error("Tournament ID is missing");
        return;
      }

      // Prepare data for API
      const playerData = {
        playerId: values.playerId || null,
        displayName: values.displayName.trim(),
        nickname: values.nickname?.trim() || null,
        email: values.email?.trim() || null,
        phone: values.phone?.trim() || null,
        country: values.country || null,
        city: values.city?.trim() || null,
        skillLevel: values.skillLevel || null,
        seed: values.seed || null,
        status: values.status,
      };

      let result;
      if (isEditMode) {
        // Update player
        result = await tournamentPlayerService.updatePlayer(
          tournamentId,
          editingPlayer.id,
          playerData
        );
        toast.success("Player updated successfully!");
      } else {
        // Add new player
        result = await tournamentPlayerService.addPlayer(
          tournamentId,
          playerData
        );
        toast.success("Player added successfully!");
      }

      form.resetFields();
      setPlayerOptions([]);
      onSubmit(result);
    } catch (error) {
      console.error(
        `Error ${isEditMode ? "updating" : "adding"} player:`,
        error
      );

      const status = error.response?.status;
      const message = error.response?.data?.message;

      if (status === 400) {
        if (message?.toLowerCase().includes("phone")) {
          toast.error(
            "Invalid phone number. Must be 10-15 digits, optional leading '+'."
          );
        } else if (message?.toLowerCase().includes("email")) {
          toast.error("Invalid email address format.");
        } else if (message?.toLowerCase().includes("full")) {
          toast.error("Tournament is full. Cannot add more players.");
        } else if (message?.toLowerCase().includes("already in")) {
          toast.error("This player is already in the tournament.");
        } else if (message?.toLowerCase().includes("displayname")) {
          toast.error("Player name is required and cannot be empty.");
        } else {
          toast.error(message || "Invalid player data.");
        }
      } else if (status === 401) {
        toast.error("Session expired. Please login again.");
      } else if (status === 403) {
        toast.error(
          `You don't have permission to ${
            isEditMode ? "update" : "add"
          } players in this tournament.`
        );
      } else if (status === 404) {
        if (isEditMode) {
          toast.error("Tournament player not found.");
        } else {
          toast.error("Tournament not found.");
        }
      } else if (status === 500) {
        toast.error("Server error. Please try again later.");
      } else if (message) {
        toast.error(message);
      } else {
        toast.error(
          `Failed to ${isEditMode ? "update" : "add"} player. Please try again.`
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    form.resetFields();
    setPlayerOptions([]);
    onCancel();
  };

  return (
    <Modal
      title={
        <div
          style={{
            fontSize: "18px",
            fontWeight: "600",
            color: "#35374b",
          }}
        >
          {isEditMode ? "Edit Player" : "Add New Player"}
        </div>
      }
      open={visible}
      onCancel={handleCancel}
      footer={null}
      width={700}
      destroyOnClose
      style={{ top: 50 }}
    >
      <Form
        form={form}
        layout="vertical"
        style={{ marginTop: "24px" }}
        initialValues={{
          skillLevel: undefined,
          seed: undefined,
          status: "Confirmed",
        }}
      >
        {/* Search existing player - Only show in Add mode */}
        {!isEditMode && (
          <Form.Item
            label="Search Existing Player (Optional)"
            tooltip="Search and select an existing player to auto-fill information"
          >
            <AutoComplete
              onSearch={handlePlayerSearch}
              onSelect={handlePlayerSelect}
              loading={searchingPlayers}
              options={playerOptions}
              style={{ width: "100%" }}
            >
              <Input.Search size="large" placeholder="Search player..." />
            </AutoComplete>
          </Form.Item>
        )}

        <Form.Item name="playerId" hidden>
          <Input />
        </Form.Item>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "16px",
          }}
        >
          <Form.Item
            name="displayName"
            label="Player Name"
            rules={PLAYER_VALIDATION.displayName.rules}
          >
            <Input
              placeholder="Enter player name"
              style={{ height: "40px", borderRadius: "6px" }}
              maxLength={200}
            />
          </Form.Item>

          <Form.Item
            name="nickname"
            label="Nickname (Optional)"
            rules={PLAYER_VALIDATION.nickname.rules}
          >
            <Input
              placeholder="Enter nickname"
              style={{ height: "40px", borderRadius: "6px" }}
              maxLength={100}
            />
          </Form.Item>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "16px",
          }}
        >
          <Form.Item
            name="email"
            label="Email (Optional)"
            rules={PLAYER_VALIDATION.email.rules}
          >
            <Input
              placeholder="Enter email address"
              style={{ height: "40px", borderRadius: "6px" }}
              type="email"
            />
          </Form.Item>

          <Form.Item
            name="phone"
            label="Phone Number (Optional)"
            rules={[{ validator: PLAYER_VALIDATION.phone.validator }]}
          >
            <Input
              placeholder="+1234567890 or 1234567890"
              style={{ height: "40px", borderRadius: "6px" }}
              maxLength={16}
            />
          </Form.Item>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "16px",
          }}
        >
          <Form.Item
            name="country"
            label="Country (Optional)"
            rules={PLAYER_VALIDATION.country.rules}
          >
            <Select
              placeholder="Select country"
              style={{ height: "40px" }}
              showSearch
              optionFilterProp="label"
            >
              {COUNTRIES.map((country) => (
                <Option
                  key={country.code}
                  value={country.code}
                  label={`${country.name} (${country.code})`}
                >
                  {country.name} ({country.code})
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item name="city" label="City (Optional)">
            <Input
              placeholder="Enter city"
              style={{ height: "40px", borderRadius: "6px" }}
            />
          </Form.Item>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "16px",
          }}
        >
          <Form.Item
            name="seed"
            label="Seed (Optional)"
            rules={PLAYER_VALIDATION.seed.rules}
          >
            <InputNumber
              placeholder="Enter seed number"
              style={{ width: "100%", height: "40px", borderRadius: "6px" }}
            />
          </Form.Item>

          <Form.Item
            name="skillLevel"
            label="Skill Level (Optional)"
            rules={PLAYER_VALIDATION.skillLevel.rules}
            tooltip="Enter skill level or Fargo rating (e.g., 1-10 for skill level, or 200-800 for Fargo rating)"
          >
            <InputNumber
              placeholder="Enter skill level or Fargo rating"
              style={{ width: "100%", height: "40px", borderRadius: "6px" }}
              min={0}
              max={1000}
            />
          </Form.Item>
        </div>

        <Form.Item
          name="status"
          label="Player Status"
          rules={[{ required: true, message: "Please select player status" }]}
          tooltip="Confirmed: Player has confirmed participation. Unconfirmed: Waiting for player confirmation."
        >
          <Select placeholder="Select player status" style={{ height: "40px" }}>
            {PLAYER_STATUS_OPTIONS.map((status) => (
              <Option key={status.value} value={status.value}>
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "8px",
                  }}
                >
                  <span
                    style={{
                      width: "8px",
                      height: "8px",
                      borderRadius: "50%",
                      backgroundColor: status.color,
                    }}
                  />
                  {status.label}
                </span>
              </Option>
            ))}
          </Select>
        </Form.Item>

        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: "12px",
            marginTop: "32px",
            paddingTop: "16px",
            borderTop: "1px solid #f0f0f0",
          }}
        >
          <Button
            onClick={handleCancel}
            size="large"
            style={{ minWidth: "100px" }}
          >
            Cancel
          </Button>
          <Button
            type="primary"
            onClick={handleSubmit}
            loading={loading}
            size="large"
            style={{
              backgroundColor: "#e5b300",
              borderColor: "#e5b300",
              minWidth: "120px",
            }}
          >
            {isEditMode ? "Update Player" : "Add Player"}
          </Button>
        </div>
      </Form>
    </Modal>
  );
};

export default AddPlayer;
