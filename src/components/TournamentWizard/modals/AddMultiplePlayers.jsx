import React, { useState } from "react";
import {
  Modal,
  Form,
  Input,
  Button,
  Alert,
  Space,
  Typography,
  Tabs,
  Upload,
  message,
} from "antd";
import {
  UsergroupAddOutlined,
  InfoCircleOutlined,
  UploadOutlined,
  DownloadOutlined,
  FileExcelOutlined,
} from "@ant-design/icons";
import { toast } from "react-toastify";
import { tournamentPlayerService, tournamentService } from "../../../services";

const { TextArea } = Input;
const { Text } = Typography;

const AddMultiplePlayers = ({ visible, onCancel, onSubmit, tournamentId }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("manual");
  const [fileList, setFileList] = useState([]);
  const [uploadLoading, setUploadLoading] = useState(false);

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
        // defaultStatus removed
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
    setFileList([]);
    setActiveTab("manual");
    onCancel();
  };

  // Download Excel template
  const handleDownloadTemplate = async () => {
    try {
      const blob = await tournamentService.downloadPlayersTemplate();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "Players_Template.xlsx";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      message.success("Template downloaded successfully!");
    } catch (error) {
      console.error("Error downloading template:", error);
      toast.error("Failed to download template. Please try again.");
    }
  };

  // Handle file upload from Excel
  const handleExcelUpload = async () => {
    if (fileList.length === 0) {
      toast.error("Please select an Excel file to upload");
      return;
    }

    try {
      setUploadLoading(true);
      const file = fileList[0].originFileObj || fileList[0];

      const result = await tournamentService.importPlayersFromExcel(
        tournamentId,
        file
      );

      // Show success message
      const successMessage = `Successfully imported ${result.addedCount} player(s)!`;
      const skippedMessage =
        result.skipped?.length > 0
          ? ` ${result.skipped.length} row(s) were skipped.`
          : "";

      toast.success(successMessage + skippedMessage);

      // Show skipped items if any
      if (result.skipped?.length > 0) {
        console.warn("Skipped rows:", result.skipped);
      }

      // Reset and close
      setFileList([]);
      form.resetFields();
      onSubmit(result);
    } catch (error) {
      console.error("Error importing Excel:", error);

      if (error.response?.status === 400) {
        const errorMessage =
          error.response?.data?.message || "Invalid Excel file";
        toast.error(errorMessage);
      } else if (error.response?.status === 404) {
        toast.error("Tournament not found.");
      } else if (
        error.response?.status === 403 ||
        error.response?.status === 401
      ) {
        toast.error(
          "You don't have permission to import players to this tournament."
        );
      } else {
        toast.error("Failed to import players. Please try again.");
      }
    } finally {
      setUploadLoading(false);
    }
  };

  // Upload props for Ant Design Upload component
  const uploadProps = {
    beforeUpload: (file) => {
      // Validate file type
      const isExcel =
        file.type ===
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
        file.type === "application/vnd.ms-excel" ||
        file.name.endsWith(".xlsx") ||
        file.name.endsWith(".xls");

      if (!isExcel) {
        message.error("You can only upload Excel files (.xlsx, .xls)!");
        return Upload.LIST_IGNORE;
      }

      // Validate file size (10MB)
      const isLt10M = file.size / 1024 / 1024 < 10;
      if (!isLt10M) {
        message.error("File must be smaller than 10MB!");
        return Upload.LIST_IGNORE;
      }

      return false; // Prevent auto upload
    },
    onChange: ({ fileList: newFileList }) => {
      setFileList(newFileList.slice(-1)); // Only keep the last file
    },
    onRemove: () => {
      setFileList([]);
    },
    fileList,
    maxCount: 1,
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
      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        items={[
          {
            key: "manual",
            label: (
              <span>
                <UsergroupAddOutlined /> Manual Input
              </span>
            ),
            children: (
              <>
                <Alert
                  message="Instructions"
                  description={
                    <div>
                      <Text>• Enter one player name per line</Text>
                      <br />
                      <Text>• Empty lines will be skipped automatically</Text>
                      <br />
                      <Text>
                        • Names longer than 200 characters will be truncated
                      </Text>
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
                    playerNames: "",
                  }}
                >
                  <Form.Item
                    name="playerNames"
                    label={
                      <Space>
                        <span>Player Names</span>
                        <Button
                          type="link"
                          size="small"
                          onClick={handleUseSample}
                        >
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
                          const lines = value
                            .split("\n")
                            .filter((line) => line.trim());
                          if (lines.length === 0) {
                            return Promise.reject(
                              new Error(
                                "Please enter at least one valid player name"
                              )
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
                </Form>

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
              </>
            ),
          },
          {
            key: "excel",
            label: (
              <span>
                <FileExcelOutlined /> Import from Excel
              </span>
            ),
            children: (
              <>
                <Alert
                  message="Import Instructions"
                  description={
                    <div>
                      <Text>
                        • Download the template file to see the required format
                      </Text>
                      <br />
                      <Text>
                        • Fill in player information in the Excel file
                      </Text>
                      <br />
                      <Text>• Upload the completed file (max 10MB)</Text>
                      <br />
                      <Text>• Supported formats: .xlsx, .xls</Text>
                    </div>
                  }
                  type="info"
                  icon={<InfoCircleOutlined />}
                  showIcon
                  style={{ marginTop: "16px", marginBottom: "24px" }}
                />

                <div style={{ marginBottom: "24px" }}>
                  <Button
                    icon={<DownloadOutlined />}
                    onClick={handleDownloadTemplate}
                    style={{
                      borderColor: "#52c41a",
                      color: "#52c41a",
                    }}
                  >
                    Download Excel Template
                  </Button>
                </div>

                <Upload {...uploadProps} accept=".xlsx,.xls">
                  <Button
                    icon={<UploadOutlined />}
                    style={{ width: "100%" }}
                    size="large"
                  >
                    Select Excel File
                  </Button>
                </Upload>

                {fileList.length > 0 && (
                  <Alert
                    message={`Selected file: ${fileList[0].name}`}
                    type="success"
                    showIcon
                    style={{ marginTop: "16px" }}
                  />
                )}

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
                    onClick={handleExcelUpload}
                    loading={uploadLoading}
                    disabled={fileList.length === 0}
                    size="large"
                    icon={<UploadOutlined />}
                    style={{
                      backgroundColor: "#e5b300",
                      borderColor: "#e5b300",
                      minWidth: "140px",
                    }}
                  >
                    Import Players
                  </Button>
                </div>
              </>
            ),
          },
        ]}
      />
    </Modal>
  );
};

export default AddMultiplePlayers;
