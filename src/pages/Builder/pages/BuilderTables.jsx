import React, { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  message,
  Spin,
  Empty,
  Card,
  Tag,
  Button,
  Tooltip,
  Space,
  Typography,
  Modal,
  Input,
  InputNumber,
  Select,
  Tabs,
  Checkbox,
  Row,
  Col,
} from "antd";
import {
  LinkOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  PlayCircleOutlined,
  PlusOutlined,
  DeleteOutlined,
} from "@ant-design/icons";
import BuilderSidebar from "../../../components/Sidebar/BuilderSidebar";
import tableService from "../../../services/tableService";
import tournamentService from "../../../services/tournamentService";
import CountryFlag from "../../../components/common/CountryFlag";
import tournamentHubService from "../../../services/tournamentHubService";
import "../css/builderTables.css";

const { Text } = Typography;
const { Option } = Select;

const BuilderTables = () => {
  const { id: tournamentId } = useParams();
  const navigate = useNavigate();
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(false);
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [addTableMode, setAddTableMode] = useState("single");
  const [submitting, setSubmitting] = useState(false);
  const unsubscribers = useRef([]);

  // Form states matching Step3
  const [validationErrors, setValidationErrors] = useState({});
  const [multipleValidationErrors, setMultipleValidationErrors] = useState({});
  const [newTable, setNewTable] = useState({
    label: "",
    size: "",
    make: "",
    streamingTable: false,
    streamingUrl: "",
    featuredTable: false,
    status: "OPEN",
  });
  const [multipleTableData, setMultipleTableData] = useState({
    startNumber: 1,
    endNumber: 1,
    size: "",
    make: "",
  });

  const sizeOptions = [
    { value: "6.5", label: "6.5 foot" },
    { value: "7", label: "7 foot" },
    { value: "8", label: "8 foot" },
    { value: "9", label: "9 foot" },
    { value: "10", label: "10 foot" },
    { value: "12", label: "12 foot" },
  ];

  const manufactureOptions = [
    { value: "diamond", label: "Diamond" },
    { value: "brunswick", label: "Brunswick" },
    { value: "olhausen", label: "Olhausen" },
    { value: "connelly", label: "Connelly" },
    { value: "imperial", label: "Imperial" },
    { value: "american_heritage", label: "American Heritage" },
    { value: "predator", label: "Predator" },
    { value: "rasson", label: "Rasson" },
  ];

  const statusOptions = [
    { value: "OPEN", label: "Open" },
    { value: "CLOSE", label: "Close" },
    { value: "IN_USE", label: "In Use" },
  ];

  // Fetch tables
  const fetchTables = useCallback(async () => {
    if (!tournamentId) return;

    try {
      setLoading(true);
      const tablesData = await tableService.getTables(tournamentId);

      let bracketData = null;
      try {
        bracketData = await tournamentService.getBracket(tournamentId);
      } catch (err) {
        // No bracket yet
      }

      const tablesWithMatches = tablesData.map((table) => {
        let activeMatch = null;
        if (bracketData?.stages) {
          outerLoop: for (const stage of bracketData.stages) {
            for (const bracket of stage.brackets || []) {
              for (const round of bracket.rounds || []) {
                for (const match of round.matches || []) {
                  if (
                    match.tableId === table.id &&
                    match.status === "InProgress"
                  ) {
                    activeMatch = match;
                    break outerLoop;
                  }
                }
              }
            }
          }
        }
        return { ...table, activeMatch };
      });

      setTables(tablesWithMatches || []);
    } catch (error) {
      console.error("Error fetching tables:", error);
      message.error("Failed to load tables");
    } finally {
      setLoading(false);
    }
  }, [tournamentId]);

  useEffect(() => {
    fetchTables();
  }, [tournamentId, fetchTables]);

  // Subscribe to SignalR events (connection managed externally)
  useEffect(() => {
    if (!tournamentId) return;

    const handleMatchUpdated = () => {
      fetchTables();
    };

    const handleBracketUpdated = () => {
      fetchTables();
    };

    // Subscribe to events only (don't manage connection lifecycle)
    const unsubMatch = tournamentHubService.onMatchUpdated(handleMatchUpdated);
    const unsubBracket =
      tournamentHubService.onBracketUpdated(handleBracketUpdated);

    unsubscribers.current = [unsubMatch, unsubBracket];

    // Cleanup: Only unsubscribe from events
    return () => {
      unsubscribers.current.forEach((unsub) => unsub?.());
      unsubscribers.current = [];
    };
  }, [tournamentId, fetchTables]);

  // Copy table control link
  const handleCopyLink = (tableId) => {
    const link = `${window.location.origin}/table-control/${tournamentId}-${tableId}`;
    navigator.clipboard.writeText(link).then(
      () => message.success("Link copied to clipboard!"),
      () => message.error("Failed to copy link")
    );
  };

  // Get status tag
  const getStatusTag = (table) => {
    if (table.activeMatch) {
      return (
        <Tag icon={<PlayCircleOutlined />} color="success">
          Live
        </Tag>
      );
    } else if (table.status === "Available") {
      return (
        <Tag icon={<CheckCircleOutlined />} color="default">
          Available
        </Tag>
      );
    }
    return (
      <Tag icon={<ClockCircleOutlined />} color="warning">
        Pending
      </Tag>
    );
  };

  // Navigate to table detail
  const handleTableClick = (tableId) => {
    navigate(`/builder/${tournamentId}/tables/${tableId}`);
  };

  // Delete table
  const handleDeleteTable = async (e, tableId) => {
    e.stopPropagation();
    Modal.confirm({
      title: "Delete Table",
      content: "Are you sure you want to delete this table?",
      okText: "Delete",
      okType: "danger",
      onOk: async () => {
        try {
          await tableService.deleteTable(tournamentId, tableId);
          message.success("Table deleted successfully");
          fetchTables();
        } catch (error) {
          message.error("Failed to delete table");
        }
      },
    });
  };

  // Add single table (same logic as Step3)
  const handleAddTable = async () => {
    const errors = {};
    if (!newTable.label.trim()) errors.label = "Please enter table label";
    else if (newTable.label.trim().length > 100)
      errors.label = "Table label cannot exceed 100 characters";
    if (!newTable.size) errors.size = "Please select table size";
    if (!newTable.make) errors.make = "Please select manufacture";

    // Validate streaming URL if provided
    if (newTable.streamingTable && newTable.streamingUrl) {
      const urlPattern =
        /^(https?:\/\/)?(www\.)?[-a-zA-Z0-9@:%._+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_+.~#?&//=]*)$/;
      if (!urlPattern.test(newTable.streamingUrl.trim())) {
        errors.streamingUrl =
          "Please enter a valid URL (e.g., https://youtube.com/...)";
      }
    }

    setValidationErrors(errors);
    if (Object.keys(errors).length > 0) return;

    try {
      setSubmitting(true);
      await tableService.addSingleTable(tournamentId, {
        label: newTable.label.trim(),
        manufacturer: newTable.make,
        sizeFoot: parseFloat(newTable.size),
        liveStreamUrl: newTable.streamingUrl || null,
        status:
          newTable.status === "OPEN" ? 0 : newTable.status === "IN_USE" ? 1 : 2,
      });

      message.success("Table added successfully");
      resetForm();
      setAddModalVisible(false);
      fetchTables();
    } catch (error) {
      console.error("Error adding table:", error);

      // Parse error from backend
      let errorMessage = "Failed to add table";

      if (error.response?.data) {
        const errorData = error.response.data;

        if (errorData.message) {
          errorMessage = errorData.message;
        } else if (typeof errorData === "object" && !Array.isArray(errorData)) {
          const errors = [];
          Object.keys(errorData).forEach((key) => {
            const fieldErrors = errorData[key];
            if (Array.isArray(fieldErrors)) {
              errors.push(...fieldErrors);
            } else if (typeof fieldErrors === "string") {
              errors.push(fieldErrors);
            }
          });

          if (errors.length > 0) {
            errorMessage = errors.join(". ");
          }
        }
      }

      message.error(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  // Add multiple tables (same logic as Step3)
  const handleCreateMultipleTables = async () => {
    const { startNumber, endNumber, size, make } = multipleTableData;
    const errors = {};

    if (!startNumber || !endNumber) {
      errors.numbers = "Please enter start and end numbers";
    } else if (startNumber < 1 || endNumber < 1) {
      errors.numbers = "Numbers must be greater than 0";
    } else if (endNumber < startNumber) {
      errors.numbers =
        "End Number must be greater than or equal to Start Number";
    } else if (endNumber - startNumber + 1 > 50) {
      errors.numbers = "Cannot add more than 50 tables at once";
    }
    if (!size) errors.size = "Please select table size";
    if (!make) errors.make = "Please select manufacture";

    setMultipleValidationErrors(errors);
    if (Object.keys(errors).length > 0) {
      message.error(Object.values(errors)[0]);
      return;
    }

    try {
      setSubmitting(true);
      await tableService.addMultipleTables(tournamentId, {
        startNumber,
        endNumber,
        manufacturer: make,
        sizeFoot: parseFloat(size),
        status: 0,
      });

      message.success(
        `Tables created successfully (Table ${startNumber} - Table ${endNumber})`
      );
      resetForm();
      setAddModalVisible(false);
      fetchTables();
    } catch (error) {
      console.error("Error creating tables:", error);

      // Parse error from backend
      let errorMessage = "Failed to create tables";

      if (error.response?.data) {
        const errorData = error.response.data;

        if (errorData.message) {
          errorMessage = errorData.message;
        } else if (typeof errorData === "object" && !Array.isArray(errorData)) {
          const errors = [];
          Object.keys(errorData).forEach((key) => {
            const fieldErrors = errorData[key];
            if (Array.isArray(fieldErrors)) {
              errors.push(...fieldErrors);
            } else if (typeof fieldErrors === "string") {
              errors.push(fieldErrors);
            }
          });

          if (errors.length > 0) {
            errorMessage = errors.join(". ");
          }
        }
      }

      message.error(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setNewTable({
      label: "",
      size: "",
      make: "",
      streamingTable: false,
      streamingUrl: "",
      featuredTable: false,
      status: "OPEN",
    });
    setMultipleTableData({
      startNumber: 1,
      endNumber: 1,
      size: "",
      make: "",
    });
    setValidationErrors({});
    setMultipleValidationErrors({});
    setAddTableMode("single");
  };

  return (
    <div className="builder-tables-page">
      <BuilderSidebar tournamentId={tournamentId} activePage="tables" />

      <div className="builder-tables-main">
        <div className="builder-tables-header">
          <h2>TABLES ({tables.length})</h2>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setAddModalVisible(true)}
          >
            Add Table
          </Button>
        </div>

        <div className="builder-tables-content">
          {loading ? (
            <div className="tables-loading">
              <Spin size="large" />
            </div>
          ) : tables.length === 0 ? (
            <Empty description="No tables available">
              <Button type="primary" onClick={() => setAddModalVisible(true)}>
                Add First Table
              </Button>
            </Empty>
          ) : (
            <div className="tables-grid">
              {tables.map((table) => (
                <Card
                  key={table.id}
                  className="table-card"
                  hoverable
                  onClick={() => handleTableClick(table.id)}
                  title={
                    <Space>
                      <span className="table-label">
                        {table.label || `Table ${table.id}`}
                      </span>
                      {getStatusTag(table)}
                    </Space>
                  }
                  extra={
                    <Space>
                      <Tooltip title="Copy control link">
                        <Button
                          type="text"
                          icon={<LinkOutlined />}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCopyLink(table.id);
                          }}
                        />
                      </Tooltip>
                      <Tooltip title="Delete table">
                        <Button
                          type="text"
                          danger
                          icon={<DeleteOutlined />}
                          onClick={(e) => handleDeleteTable(e, table.id)}
                        />
                      </Tooltip>
                    </Space>
                  }
                >
                  {table.activeMatch ? (
                    <div className="table-match-info">
                      <div className="match-players">
                        <div className="player-row">
                          <Space>
                            <CountryFlag
                              countryCode={table.activeMatch.player1?.country}
                              size="small"
                              showTooltip={false}
                            />
                            <Text strong>
                              {table.activeMatch.player1?.name || "TBD"}
                            </Text>
                          </Space>
                          <Text className="player-score">
                            {table.activeMatch.scoreP1 || 0}
                          </Text>
                        </div>
                        <div className="player-row">
                          <Space>
                            <CountryFlag
                              countryCode={table.activeMatch.player2?.country}
                              size="small"
                              showTooltip={false}
                            />
                            <Text strong>
                              {table.activeMatch.player2?.name || "TBD"}
                            </Text>
                          </Space>
                          <Text className="player-score">
                            {table.activeMatch.scoreP2 || 0}
                          </Text>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="table-empty-state">
                      <Text type="secondary">No active match</Text>
                    </div>
                  )}
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Add Table Modal - Same as Step3 */}
      <Modal
        title="Add Table"
        open={addModalVisible}
        onOk={
          addTableMode === "single"
            ? handleAddTable
            : handleCreateMultipleTables
        }
        onCancel={() => {
          setAddModalVisible(false);
          resetForm();
        }}
        okText={addTableMode === "single" ? "Add Table" : "Create Tables"}
        confirmLoading={submitting}
        className="step-form__modal"
        width={600}
      >
        <Tabs
          activeKey={addTableMode}
          onChange={setAddTableMode}
          items={[
            {
              key: "single",
              label: "Single Table",
              children: (
                <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
                  <Col span={24}>
                    <label className="form-field__label">Label *</label>
                    <Input
                      placeholder="Enter table label"
                      value={newTable.label}
                      onChange={(e) =>
                        setNewTable((prev) => ({
                          ...prev,
                          label: e.target.value,
                        }))
                      }
                      maxLength={100}
                      status={validationErrors.label ? "error" : ""}
                    />
                    {validationErrors.label && (
                      <div className="error-text">{validationErrors.label}</div>
                    )}
                  </Col>
                  <Col span={12}>
                    <label className="form-field__label">Size *</label>
                    <Select
                      placeholder="Select size"
                      value={newTable.size || undefined}
                      onChange={(value) =>
                        setNewTable((prev) => ({ ...prev, size: value }))
                      }
                      style={{ width: "100%" }}
                      status={validationErrors.size ? "error" : ""}
                    >
                      {sizeOptions.map((opt) => (
                        <Option key={opt.value} value={opt.value}>
                          {opt.label}
                        </Option>
                      ))}
                    </Select>
                    {validationErrors.size && (
                      <div className="error-text">{validationErrors.size}</div>
                    )}
                  </Col>
                  <Col span={12}>
                    <label className="form-field__label">Manufacture *</label>
                    <Select
                      placeholder="Select manufacture"
                      value={newTable.make || undefined}
                      onChange={(value) =>
                        setNewTable((prev) => ({ ...prev, make: value }))
                      }
                      style={{ width: "100%" }}
                      status={validationErrors.make ? "error" : ""}
                    >
                      {manufactureOptions.map((opt) => (
                        <Option key={opt.value} value={opt.value}>
                          {opt.label}
                        </Option>
                      ))}
                    </Select>
                    {validationErrors.make && (
                      <div className="error-text">{validationErrors.make}</div>
                    )}
                  </Col>
                  <Col span={12}>
                    <label className="form-field__label">Status</label>
                    <Select
                      value={newTable.status}
                      onChange={(value) =>
                        setNewTable((prev) => ({ ...prev, status: value }))
                      }
                      style={{ width: "100%" }}
                    >
                      {statusOptions.map((opt) => (
                        <Option key={opt.value} value={opt.value}>
                          {opt.label}
                        </Option>
                      ))}
                    </Select>
                  </Col>
                  <Col span={24}>
                    <div className="checkbox-group">
                      <Checkbox
                        checked={newTable.streamingTable}
                        onChange={(e) =>
                          setNewTable((prev) => ({
                            ...prev,
                            streamingTable: e.target.checked,
                          }))
                        }
                      >
                        Live Streaming Table
                      </Checkbox>
                      <Checkbox
                        checked={newTable.featuredTable}
                        onChange={(e) =>
                          setNewTable((prev) => ({
                            ...prev,
                            featuredTable: e.target.checked,
                          }))
                        }
                        style={{ marginLeft: 16 }}
                      >
                        Featured Table
                      </Checkbox>
                    </div>
                  </Col>
                  {newTable.streamingTable && (
                    <Col span={24}>
                      <label className="form-field__label">Streaming URL</label>
                      <Input
                        placeholder="Enter streaming URL (e.g., https://youtube.com/...)"
                        value={newTable.streamingUrl}
                        onChange={(e) =>
                          setNewTable((prev) => ({
                            ...prev,
                            streamingUrl: e.target.value,
                          }))
                        }
                        status={validationErrors.streamingUrl ? "error" : ""}
                      />
                      {validationErrors.streamingUrl && (
                        <div className="error-text">
                          {validationErrors.streamingUrl}
                        </div>
                      )}
                    </Col>
                  )}
                </Row>
              ),
            },
            {
              key: "multiple",
              label: "Multiple Tables",
              children: (
                <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
                  <Col span={12}>
                    <label className="form-field__label">Start Number *</label>
                    <InputNumber
                      max={999}
                      value={multipleTableData.startNumber}
                      onChange={(value) =>
                        setMultipleTableData((prev) => ({
                          ...prev,
                          startNumber: value,
                        }))
                      }
                      style={{ width: "100%" }}
                      status={multipleValidationErrors.numbers ? "error" : ""}
                    />
                    {multipleValidationErrors.numbers && (
                      <div className="error-text">
                        {multipleValidationErrors.numbers}
                      </div>
                    )}
                  </Col>
                  <Col span={12}>
                    <label className="form-field__label">End Number *</label>
                    <InputNumber
                      max={999}
                      value={multipleTableData.endNumber}
                      onChange={(value) =>
                        setMultipleTableData((prev) => ({
                          ...prev,
                          endNumber: value,
                        }))
                      }
                      style={{ width: "100%" }}
                      status={multipleValidationErrors.numbers ? "error" : ""}
                    />
                  </Col>
                  <Col span={12}>
                    <label className="form-field__label">Size *</label>
                    <Select
                      placeholder="Select size"
                      value={multipleTableData.size || undefined}
                      onChange={(value) =>
                        setMultipleTableData((prev) => ({
                          ...prev,
                          size: value,
                        }))
                      }
                      style={{ width: "100%" }}
                      status={multipleValidationErrors.size ? "error" : ""}
                    >
                      {sizeOptions.map((opt) => (
                        <Option key={opt.value} value={opt.value}>
                          {opt.label}
                        </Option>
                      ))}
                    </Select>
                    {multipleValidationErrors.size && (
                      <div className="error-text">
                        {multipleValidationErrors.size}
                      </div>
                    )}
                  </Col>
                  <Col span={12}>
                    <label className="form-field__label">Manufacture *</label>
                    <Select
                      placeholder="Select manufacture"
                      value={multipleTableData.make || undefined}
                      onChange={(value) =>
                        setMultipleTableData((prev) => ({
                          ...prev,
                          make: value,
                        }))
                      }
                      style={{ width: "100%" }}
                      status={multipleValidationErrors.make ? "error" : ""}
                    >
                      {manufactureOptions.map((opt) => (
                        <Option key={opt.value} value={opt.value}>
                          {opt.label}
                        </Option>
                      ))}
                    </Select>
                    {multipleValidationErrors.make && (
                      <div className="error-text">
                        {multipleValidationErrors.make}
                      </div>
                    )}
                  </Col>
                </Row>
              ),
            },
          ]}
        />
      </Modal>
    </div>
  );
};

export default BuilderTables;
