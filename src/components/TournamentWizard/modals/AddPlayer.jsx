import React, { useState } from "react";
import { Modal, Form, Input, Select, Button, AutoComplete } from "antd";
import { toast } from "react-toastify";
import { COUNTRIES } from "../../../constants/countries";
import { PLAYER_VALIDATION } from "../../../utils/validation";
import { tournamentPlayerService } from "../../../services";

const { Option } = Select;

// Player Status Options
const PLAYER_STATUS_OPTIONS = [
  { value: "Confirmed", label: "Confirmed", color: "#52c41a" },
  { value: "Unconfirmed", label: "Unconfirmed", color: "#fa8c16" },
];

const AddPlayer = ({ visible, onCancel, onSubmit, tournamentId }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [searchingPlayers, setSearchingPlayers] = useState(false);
  const [playerOptions, setPlayerOptions] = useState([]);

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
          value: player.id,
          label: player.fullName,
          player: player,
        }))
      );
    } catch (error) {
      console.error("Error searching players:", error);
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
      };

      // Call API
      const result = await tournamentPlayerService.addPlayer(
        tournamentId,
        playerData
      );

      toast.success("Player added successfully!");
      form.resetFields();
      onSubmit(result); // Pass result to parent component
    } catch (error) {
      console.error("Error adding player:", error);

      // Handle specific error messages from backend
      if (error.response?.status === 400) {
        const errorMessage =
          error.response?.data?.message || "Invalid player data";

        // Handle specific validation errors
        if (errorMessage.includes("phone")) {
          toast.error(
            "Invalid phone number. Must be 10-15 digits, optional leading '+'."
          );
        } else if (errorMessage.includes("full")) {
          toast.error("Tournament is full. Cannot add more players.");
        } else if (errorMessage.includes("already in")) {
          toast.error("This player is already in the tournament.");
        } else {
          toast.error(errorMessage);
        }
      } else if (error.response?.status === 404) {
        toast.error("Tournament not found.");
      } else if (error.response?.status === 403) {
        toast.error(
          "You don't have permission to add players to this tournament."
        );
      } else {
        toast.error("Failed to add player. Please try again.");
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
          Add New Player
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
          status: "Confirmed", // Default status
        }}
      >
        {/* Search existing player */}
        {/* <Form.Item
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

        <Form.Item name="playerId" hidden>
          <Input />
        </Form.Item> */}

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
              filterOption={(input, option) =>
                option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
              }
            >
              {COUNTRIES.map((country) => (
                <Option key={country.code} value={country.code}>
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
            <Input
              placeholder="Enter seed number"
              type="number"
              min="1"
              style={{ height: "40px", borderRadius: "6px" }}
            />
          </Form.Item>

          <Form.Item
            name="skillLevel"
            label="Skill Level (Optional)"
            rules={PLAYER_VALIDATION.skillLevel.rules}
          >
            <Select
              placeholder="Select skill level (1-10)"
              style={{ height: "40px" }}
            >
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((level) => (
                <Option key={level} value={level}>
                  Level {level}
                </Option>
              ))}
            </Select>
          </Form.Item>
        </div>

        {/* Status Field */}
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
            Add Player
          </Button>
        </div>
      </Form>
    </Modal>
  );
};

export default AddPlayer;
