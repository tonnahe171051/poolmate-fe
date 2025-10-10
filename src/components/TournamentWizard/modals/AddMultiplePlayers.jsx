import React, { useState } from "react";
import {
  Modal,
  Form,
  Input,
  Select,
  Button,
  Alert,
  Space,
  Typography,
} from "antd";
import { UsergroupAddOutlined, InfoCircleOutlined } from "@ant-design/icons";
import { toast } from "react-toastify";
import { tournamentPlayerService } from "../../../services";

const { TextArea } = Input;
const { Option } = Select;
const { Text } = Typography;

// Player Status Options
const PLAYER_STATUS_OPTIONS = [
  { value: "Confirmed", label: "Confirmed", color: "#52c41a" },
  { value: "Unconfirmed", label: "Unconfirmed", color: "#fa8c16" },
];

const AddMultiplePlayers = ({ visible, onCancel, onSubmit, tournamentId }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      if (!tournamentId) {
        toast.error("Tournament ID is missing");
        return;
      }

      // Prepare data for API
      const bulkData = {
        lines: values.playerNames.trim(),
        defaultStatus: values.defaultStatus,
      };

      // Call API
      const result = await tournamentPlayerService.addMultiplePlayers(
        tournamentId,
        bulkData
      );

      // Show success message with details
      const successMessage = `Successfully added ${result.addedCount} player(s)!`;
      const skippedMessage =
        result.skipped?.length > 0
          ? ` ${result.skipped.length} line(s) were skipped.`
          : "";

      toast.success(successMessage + skippedMessage);

      // Show skipped items if any
      if (result.skipped?.length > 0) {
        console.warn("Skipped lines:", result.skipped);
      }

      form.resetFields();
      onSubmit(result); // Pass result to parent component
    } catch (error) {
      console.error("Error adding multiple players:", error);

      // Handle specific error messages from backend
      if (error.response?.status === 400) {
        const errorMessage =
          error.response?.data?.message || "Invalid player data";

        if (errorMessage.includes("full") || errorMessage.includes("slots")) {
          toast.error(errorMessage);
        } else {
          toast.error("Invalid input. Please check your player list.");
        }
      } else if (error.response?.status === 404) {
        toast.error("Tournament not found.");
      } else if (
        error.response?.status === 403 ||
        error.response?.status === 401
      ) {
        toast.error(
          "You don't have permission to add players to this tournament."
        );
      } else {
        toast.error("Failed to add players. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    form.resetFields();
    onCancel();
  };

  const getSampleText = () => {
    return `John Smith
Mary Johnson
Robert Brown
Patricia Davis
Michael Wilson`;
  };

  const handleUseSample = () => {
    form.setFieldsValue({
      playerNames: getSampleText(),
    });
  };

  return (
    <Modal
      title={
        <div
          style={{
            fontSize: "18px",
            fontWeight: "600",
            color: "#35374b",
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          <UsergroupAddOutlined />
          Add Multiple Players
        </div>
      }
      open={visible}
      onCancel={handleCancel}
      footer={null}
      width={700}
      destroyOnClose
      style={{ top: 50 }}
    >
      <Alert
        message="Instructions"
        description={
          <div>
            <Text>• Enter one player name per line</Text>
            <br />
            <Text>• Empty lines will be skipped automatically</Text>
            <br />
            <Text>• Names longer than 200 characters will be truncated</Text>
            <br />
            <Text strong>
              • All players will have the same status you select below
            </Text>
          </div>
        }
        type="info"
        icon={<InfoCircleOutlined />}
        showIcon
        style={{ marginTop: "16px", marginBottom: "24px" }}
      />

      <Form
        form={form}
        layout="vertical"
        initialValues={{
          defaultStatus: "Confirmed",
          playerNames: "",
        }}
      >
        <Form.Item
          name="playerNames"
          label={
            <Space>
              <span>Player Names</span>
              <Button type="link" size="small" onClick={handleUseSample}>
                Use Sample
              </Button>
            </Space>
          }
          rules={[
            {
              required: true,
              message: "Please enter at least one player name",
            },
            {
              validator: (_, value) => {
                if (!value || value.trim().length === 0) {
                  return Promise.reject(
                    new Error("Player names cannot be empty")
                  );
                }
                const lines = value.split("\n").filter((line) => line.trim());
                if (lines.length === 0) {
                  return Promise.reject(
                    new Error("Please enter at least one valid player name")
                  );
                }
                return Promise.resolve();
              },
            },
          ]}
        >
          <TextArea
            rows={10}
            placeholder="Enter player names (one per line)&#10;Example:&#10;John Smith&#10;Mary Johnson&#10;Robert Brown"
            style={{
              borderRadius: "6px",
              fontFamily: "monospace",
            }}
          />
        </Form.Item>

        <Form.Item
          name="defaultStatus"
          label="Default Status for All Players"
          rules={[{ required: true, message: "Please select default status" }]}
          tooltip="All players added will have this status"
        >
          <Select
            placeholder="Select default status"
            style={{ height: "40px" }}
          >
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
            icon={<UsergroupAddOutlined />}
            style={{
              backgroundColor: "#e5b300",
              borderColor: "#e5b300",
              minWidth: "140px",
            }}
          >
            Add Players
          </Button>
        </div>
      </Form>
    </Modal>
  );
};

export default AddMultiplePlayers;
