import React, { useState, useEffect } from "react";
import {
  Button,
  Row,
  Col,
  Checkbox,
  Input,
  Select,
  Modal,
  message,
  InputNumber,
  Tabs,
} from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";
import { tableService } from "../../../services";
import "../stepWizard.css";

const { Option } = Select;

const Step3General = ({
  title = "Step 3",
  data = {},
  onNext,
  onBack,
  onClear,
  isFirstStep,
  isLastStep,
  tournamentId,
}) => {
  const [tables, setTables] = useState(data.tables || []);
  const [selectedTables, setSelectedTables] = useState([]);
  const [isAddModalVisible, setIsAddModalVisible] = useState(false);
  const [isManufactureModalVisible, setIsManufactureModalVisible] =
    useState(false);
  const [newManufactureName, setNewManufactureName] = useState("");
  const [editingTable, setEditingTable] = useState(null);
  const [addTableMode, setAddTableMode] = useState("single"); // "single" or "multiple"
  const [validationErrors, setValidationErrors] = useState({});
  const [multipleValidationErrors, setMultipleValidationErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [manufactureOptions, setManufactureOptions] = useState([
    { value: "diamond", label: "Diamond" },
    { value: "brunswick", label: "Brunswick" },
    { value: "olhausen", label: "Olhausen" },
    { value: "connelly", label: "Connelly" },
    { value: "imperial", label: "Imperial" },
    { value: "american_heritage", label: "American Heritage" },
  ]);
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

  // Load tables from backend when tournament exists
  useEffect(() => {
    const fetchTables = async () => {
      // Only fetch if tournamentId exists (edit mode)
      if (!tournamentId) {
        // Creating new tournament - start with empty tables
        setTables([]);
        return;
      }

      try {
        setLoading(true);
        const response = await tableService.getTables(tournamentId);
        // response is already data (not response.data) from service
        const tablesData = response || [];
        const mappedTables = tablesData.map((table) => ({
          id: table.id,
          label: table.label,
          size: table.sizeFoot?.toString() || "",
          make: table.manufacturer || "",
          streamingTable: !!table.liveStreamUrl,
          streamingUrl: table.liveStreamUrl || "",
          featuredTable: false, // Not in backend model yet
          status: mapBackendStatus(table.status),
        }));
        setTables(mappedTables);
      } catch (error) {
        console.error("Error loading tables:", error);
        // Only show error if it's not a 404 (no tables found)
        if (error.response?.status !== 404) {
          message.error("Failed to load tables");
        }
        // Set empty tables on error
        setTables([]);
      } finally {
        setLoading(false);
      }
    };

    fetchTables();
  }, [tournamentId]);

  // Map backend status (0=Open, 1=InUse, 2=Closed) to frontend
  const mapBackendStatus = (status) => {
    const statusMap = {
      0: "OPEN",
      1: "IN_USE",
      2: "CLOSE",
    };
    return statusMap[status] || "OPEN";
  };

  // Map frontend status to backend (OPEN=0, IN_USE=1, CLOSE=2)
  const mapFrontendStatus = (status) => {
    const statusMap = {
      OPEN: 0,
      IN_USE: 1,
      CLOSE: 2,
    };
    return statusMap[status] || 0;
  };

  const sizeOptions = [
    { value: "6.5", label: "6.5 foot" },
    { value: "7", label: "7 foot" },
    { value: "8", label: "8 foot" },
    { value: "9", label: "9 foot" },
    { value: "10", label: "10 foot" },
    { value: "12", label: "12 foot" },
  ];

  const statusOptions = [
    { value: "OPEN", label: "Open" },
    { value: "CLOSE", label: "Close" },
    { value: "IN_USE", label: "In Use" },
  ];

  const handleAddManufacture = () => {
    setIsManufactureModalVisible(true);
  };

  const handleCreateManufacture = () => {
    if (!newManufactureName.trim()) {
      message.error("Please enter manufacture name");
      return;
    }

    const manufactureName = newManufactureName.trim();

    // Validate manufacture name max 50 characters
    if (manufactureName.length > 50) {
      message.error("Manufacture name cannot exceed 50 characters");
      return;
    }

    const manufactureValue = manufactureName.toLowerCase().replace(/\s+/g, "_");

    // Check if already exists
    const exists = manufactureOptions.some(
      (option) => option.value === manufactureValue
    );
    if (exists) {
      message.error("This manufacture already exists!");
      return;
    }

    const newOption = {
      value: manufactureValue,
      label: manufactureName,
    };
    setManufactureOptions((prev) => [...prev, newOption]);
    setNewManufactureName("");
    setIsManufactureModalVisible(false);
    message.success(`${manufactureName} added successfully!`);
  };

  const handleSelectTable = (tableId) => {
    setSelectedTables((prev) =>
      prev.includes(tableId)
        ? prev.filter((id) => id !== tableId)
        : [...prev, tableId]
    );
  };

  const handleSelectAll = (checked) => {
    setSelectedTables(checked ? tables.map((table) => table.id) : []);
  };

  const handleAddTable = async () => {
    const errors = {};

    if (!newTable.label.trim()) {
      errors.label = "Please enter table label";
    } else if (newTable.label.trim().length > 100) {
      errors.label = "Table label cannot exceed 100 characters";
    }
    if (!newTable.size) {
      errors.size = "Please select table size";
    }
    if (!newTable.make) {
      errors.make = "Please select manufacture";
    }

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

    if (Object.keys(errors).length > 0) {
      return;
    }

    if (!tournamentId) {
      // If no tournamentId, just add to local state (creating tournament)
      const table = {
        id: Date.now(),
        ...newTable,
        label: newTable.label.trim(),
      };
      setTables((prev) => [...prev, table]);
      setNewTable({
        label: "",
        size: "",
        make: "",
        streamingTable: false,
        streamingUrl: "",
        featuredTable: false,
        status: "OPEN",
      });
      setValidationErrors({});
      setIsAddModalVisible(false);
      message.success("Table added successfully");
      return;
    }

    // Call backend API if tournament exists
    try {
      setLoading(true);
      const tableData = {
        label: newTable.label.trim(),
        manufacturer: newTable.make,
        sizeFoot: parseFloat(newTable.size),
        liveStreamUrl: newTable.streamingUrl || null,
        status: mapFrontendStatus(newTable.status),
      };

      const response = await tableService.addSingleTable(
        tournamentId,
        tableData
      );

      // response is already the table object (not response.data) from service
      const table = {
        id: response.id || Date.now(),
        label: response.label || newTable.label.trim(),
        size: response.sizeFoot?.toString() || newTable.size,
        make: response.manufacturer || newTable.make,
        streamingTable: !!response.liveStreamUrl || newTable.streamingTable,
        streamingUrl: response.liveStreamUrl || newTable.streamingUrl,
        featuredTable: false,
        status:
          response.status !== undefined
            ? mapBackendStatus(response.status)
            : newTable.status,
      };

      setTables((prev) => [...prev, table]);
      setNewTable({
        label: "",
        size: "",
        make: "",
        streamingTable: false,
        streamingUrl: "",
        featuredTable: false,
        status: "OPEN",
      });
      setValidationErrors({});
      setIsAddModalVisible(false);
      message.success("Table added successfully");
    } catch (error) {
      console.error("Error adding table:", error);
      
      // Parse error from backend
      let errorMessage = 'Failed to add table';
      
      if (error.response?.data) {
        const errorData = error.response.data;
        
        if (errorData.message) {
          errorMessage = errorData.message;
        } else if (typeof errorData === 'object' && !Array.isArray(errorData)) {
          const errors = [];
          Object.keys(errorData).forEach(key => {
            const fieldErrors = errorData[key];
            if (Array.isArray(fieldErrors)) {
              errors.push(...fieldErrors);
            } else if (typeof fieldErrors === 'string') {
              errors.push(fieldErrors);
            }
          });
          
          if (errors.length > 0) {
            errorMessage = errors.join('. ');
          }
        }
      }
      
      message.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateMultipleTables = async () => {
    const { startNumber, endNumber, size, make } = multipleTableData;
    const errors = {};

    // Validate numbers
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

    if (!size) {
      errors.size = "Please select table size";
    }
    if (!make) {
      errors.make = "Please select manufacture";
    }

    setMultipleValidationErrors(errors);

    if (Object.keys(errors).length > 0) {
      message.error(Object.values(errors)[0]);
      return;
    }

    // Check for duplicate table numbers
    const existingLabels = tables.map((table) => table.label.toLowerCase());
    const newTableNumbers = [];

    for (let i = startNumber; i <= endNumber; i++) {
      const tableLabel = `Table ${i}`;
      if (existingLabels.includes(tableLabel.toLowerCase())) {
        message.warning(`${tableLabel} already exists`);
        return;
      }
      newTableNumbers.push(i);
    }

    if (!tournamentId) {
      // If no tournamentId, just add to local state (creating tournament)
      const newTables = [];
      newTableNumbers.forEach((num, index) => {
        const table = {
          id: Date.now() + index,
          label: `Table ${num}`,
          size: size,
          make: make,
          streamingTable: false,
          featuredTable: false,
          status: "OPEN",
        };
        newTables.push(table);
      });

      setTables((prev) => [...prev, ...newTables]);
      setMultipleTableData({
        startNumber: 1,
        endNumber: 1,
        size: "",
        make: "",
      });
      setMultipleValidationErrors({});
      setIsAddModalVisible(false);
      message.success(
        `${newTables.length} tables created successfully (Table ${startNumber} - Table ${endNumber})`
      );
      return;
    }

    // Call backend API if tournament exists
    try {
      setLoading(true);
      const bulkData = {
        startNumber,
        endNumber,
        manufacturer: make,
        sizeFoot: parseFloat(size),
        status: 0, // Open by default
      };

      const response = await tableService.addMultipleTables(
        tournamentId,
        bulkData
      );

      // Backend returns object with {addedCount, tables, message}
      // Extract the tables array from response
      let tablesData = [];
      if (Array.isArray(response)) {
        tablesData = response;
      } else if (response && Array.isArray(response.tables)) {
        tablesData = response.tables;
      } else if (response && typeof response === "object") {
        const arrayProp = Object.values(response).find((val) =>
          Array.isArray(val)
        );
        if (arrayProp) {
          tablesData = arrayProp;
        }
      }

      if (tablesData.length === 0) {
        message.warning(
          "Tables may have been created. Please refresh to see them."
        );
        setIsAddModalVisible(false);
        setLoading(false);
        return;
      }

      const newTables = tablesData.map((table) => ({
        id: table.id || Date.now() + Math.random(),
        label: table.label,
        size: table.sizeFoot?.toString() || size,
        make: table.manufacturer || make,
        streamingTable: !!table.liveStreamUrl,
        streamingUrl: table.liveStreamUrl || "",
        featuredTable: false,
        status:
          table.status !== undefined ? mapBackendStatus(table.status) : "OPEN",
      }));

      setTables((prev) => [...prev, ...newTables]);
      setMultipleTableData({
        startNumber: 1,
        endNumber: 1,
        size: "",
        make: "",
      });
      setMultipleValidationErrors({});
      setIsAddModalVisible(false);

      // Use backend message if available, otherwise use custom message
      const successMessage =
        response?.message ||
        `${newTables.length} tables created successfully (Table ${startNumber} - Table ${endNumber})`;
      message.success(successMessage);
    } catch (error) {
      console.error("Error creating tables:", error);
      console.error("Error details:", error.response?.data);
      
      // Parse error from backend
      let errorMessage = 'Failed to create tables';
      
      if (error.response?.data) {
        const errorData = error.response.data;
        
        if (errorData.message) {
          errorMessage = errorData.message;
        } else if (typeof errorData === 'object' && !Array.isArray(errorData)) {
          const errors = [];
          Object.keys(errorData).forEach(key => {
            const fieldErrors = errorData[key];
            if (Array.isArray(fieldErrors)) {
              errors.push(...fieldErrors);
            } else if (typeof fieldErrors === 'string') {
              errors.push(fieldErrors);
            }
          });
          
          if (errors.length > 0) {
            errorMessage = errors.join('. ');
          }
        }
      }
      
      message.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleEditTable = (table) => {
    setEditingTable(table);
    setNewTable({ ...table });
    setIsAddModalVisible(true);
  };

  const handleUpdateTable = async () => {
    if (!newTable.label.trim()) {
      message.error("Please enter table label");
      return;
    }

    // Validate streaming URL if provided
    if (newTable.streamingTable && newTable.streamingUrl) {
      const urlPattern =
        /^(https?:\/\/)?(www\.)?[-a-zA-Z0-9@:%._+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_+.~#?&//=]*)$/;
      if (!urlPattern.test(newTable.streamingUrl.trim())) {
        message.error("Please enter a valid streaming URL");
        return;
      }
    }

    if (!tournamentId) {
      setTables((prev) =>
        prev.map((table) =>
          table.id === editingTable.id ? { ...newTable } : table
        )
      );
      setNewTable({
        label: "",
        size: "",
        make: "",
        streamingTable: false,
        streamingUrl: "",
        featuredTable: false,
        status: "OPEN",
      });
      setEditingTable(null);
      setIsAddModalVisible(false);
      message.success("Table updated successfully");
      return;
    }

    // Call backend API if tournament exists
    try {
      setLoading(true);
      const tableData = {
        label: newTable.label.trim(),
        model: newTable.make?.trim() || null,
        sizeFoot: parseFloat(newTable.size),
        liveStreamUrl: newTable.streamingUrl?.trim() || null,
      };

      await tableService.updateTable(tournamentId, editingTable.id, tableData);

      const updatedTable = {
        id: editingTable.id,
        label: newTable.label,
        size: newTable.size,
        make: newTable.make,
        streamingTable: newTable.streamingTable,
        streamingUrl: newTable.streamingUrl,
        featuredTable: newTable.featuredTable,
        status: newTable.status,
      };

      setTables((prev) =>
        prev.map((table) =>
          table.id === editingTable.id ? updatedTable : table
        )
      );
      setNewTable({
        label: "",
        size: "",
        make: "",
        streamingTable: false,
        streamingUrl: "",
        featuredTable: false,
        status: "OPEN",
      });
      setEditingTable(null);
      setIsAddModalVisible(false);
      message.success("Table updated successfully");
    } catch (error) {
      console.error("Error updating table:", error);
      console.error("Error response:", error.response?.data);

      setIsAddModalVisible(false);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTable = async (table) => {
    const tableLabel = table.label || `Table ${table.id}`;

    Modal.confirm({
      title: `Are you sure you want to remove ${tableLabel} from this tournament?`,
      icon: null,
      okText: "OK",
      cancelText: "Cancel",
      okButtonProps: {
        style: {
          backgroundColor: "#E5B300",
          borderColor: "#E5B300",
          color: "#000",
        },
      },
      cancelButtonProps: {
        style: {
          borderColor: "#d9d9d9",
        },
      },
      onOk: async () => {
        if (!tournamentId) {
          // If no tournamentId, just delete from local state
          setTables((prev) => prev.filter((t) => t.id !== table.id));
          setSelectedTables((prev) => prev.filter((id) => id !== table.id));
          message.success("Table deleted successfully");
          return;
        }

        // Call backend API if tournament exists
        try {
          setLoading(true);
          await tableService.deleteTables(tournamentId, [table.id]);
          setTables((prev) => prev.filter((t) => t.id !== table.id));
          setSelectedTables((prev) => prev.filter((id) => id !== table.id));
          message.success("Table deleted successfully");
        } catch (error) {
          console.error("Error deleting table:", error);
          message.error(
            error.response?.data?.message || "Failed to delete table"
          );
        } finally {
          setLoading(false);
        }
      },
    });
  };

  const handleRemoveSelected = async () => {
    if (selectedTables.length === 0) {
      message.warning("Please select tables to remove");
      return;
    }

    const tableCount = selectedTables.length;

    Modal.confirm({
      title: `Are you sure you want to remove ${tableCount} table${
        tableCount > 1 ? "s" : ""
      } from this tournament?`,
      content: "Note: This action cannot be undone.",
      icon: null,
      okText: "OK",
      cancelText: "Cancel",
      okButtonProps: {
        style: {
          backgroundColor: "#E5B300",
          borderColor: "#E5B300",
          color: "#000",
        },
      },
      cancelButtonProps: {
        style: {
          borderColor: "#d9d9d9",
        },
      },
      onOk: async () => {
        if (!tournamentId) {
          // If no tournamentId, just delete from local state
          setTables((prev) =>
            prev.filter((table) => !selectedTables.includes(table.id))
          );
          setSelectedTables([]);
          message.success(`${tableCount} table(s) removed successfully`);
          return;
        }

        // Call backend API if tournament exists
        try {
          setLoading(true);
          await tableService.deleteTables(tournamentId, selectedTables);
          setTables((prev) =>
            prev.filter((table) => !selectedTables.includes(table.id))
          );
          const count = selectedTables.length;
          setSelectedTables([]);
          message.success(`${count} table(s) removed successfully`);
        } catch (error) {
          console.error("Error deleting tables:", error);
          message.error(
            error.response?.data?.message || "Failed to delete tables"
          );
        } finally {
          setLoading(false);
        }
      },
    });
  };

  const handleNext = () => {
    onNext({ tables });
  };

  const handleClear = () => {
    setTables([]);
    setSelectedTables([]);
    onClear();
  };

  const getManufactureLabel = (value) => {
    const manufacture = manufactureOptions.find(
      (option) => option.value === value
    );
    return manufacture ? manufacture.label : value;
  };

  return (
    <div className="step-form step3-general">
      <div className="step-form__header">
        <h2 className="step-form__title">Add Tables</h2>
      </div>

      <div className="step3-general__content">
        <div className="step3-general__controls">
          <div className="step3-general__title-section">
            <h3>All Tables ({tables.length})</h3>
            <div className="step3-general__actions">
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => {
                  setAddTableMode("single");
                  setIsAddModalVisible(true);
                }}
                className="step-form__next-btn"
                loading={loading}
              >
                Add Table
              </Button>
              <Button
                danger
                onClick={handleRemoveSelected}
                disabled={selectedTables.length === 0 || loading}
                loading={loading}
              >
                Remove
              </Button>
            </div>
          </div>

          <div className="step3-general__sort-info">
            <span></span>
          </div>
        </div>

        <div className="step3-general__table-container">
          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th className="checkbox-col">
                    <Checkbox
                      checked={
                        selectedTables.length === tables.length &&
                        tables.length > 0
                      }
                      indeterminate={
                        selectedTables.length > 0 &&
                        selectedTables.length < tables.length
                      }
                      onChange={(e) => handleSelectAll(e.target.checked)}
                    />
                  </th>
                  <th className="sortable">Label</th>
                  <th className="sortable">Size</th>
                  <th className="sortable">Manufacture</th>
                  <th className="sortable">Live Streaming</th>
                  <th className="sortable">Featured Table</th>
                  <th className="sortable">Status</th>
                  <th className="action-col">Action</th>
                </tr>
              </thead>
              <tbody>
                {tables.map((table) => (
                  <tr
                    key={table.id}
                    className={
                      selectedTables.includes(table.id) ? "selected" : ""
                    }
                  >
                    <td>
                      <Checkbox
                        checked={selectedTables.includes(table.id)}
                        onChange={() => handleSelectTable(table.id)}
                      />
                    </td>
                    <td className="label-cell">{table.label}</td>
                    <td>{table.size ? `${table.size} foot` : "-"}</td>
                    <td>
                      {table.make ? (
                        <span style={{ color: "#000" }}>
                          {getManufactureLabel(table.make)}
                        </span>
                      ) : (
                        "-"
                      )}
                    </td>
                    <td>
                      {table.streamingTable ? (
                        <div>
                          {table.streamingUrl ? (
                            <a
                              href={table.streamingUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{
                                color: "#1890ff",
                                fontWeight: "500",
                                textDecoration: "underline",
                                cursor: "pointer",
                              }}
                            >
                              Link
                            </a>
                          ) : (
                            <span
                              style={{ color: "#52c41a", fontWeight: "500" }}
                            >
                              Enabled
                            </span>
                          )}
                        </div>
                      ) : (
                        <span style={{ color: "#999" }}>No</span>
                      )}
                    </td>
                    <td>
                      <span style={{ color: "#000" }}>
                        {table.featuredTable ? "Yes" : "No"}
                      </span>
                    </td>
                    <td>
                      <span style={{ color: "#000" }}>{table.status}</span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button
                          className="action-btn edit-btn"
                          onClick={() => handleEditTable(table)}
                          title="Edit table"
                        >
                          <EditOutlined />
                        </button>
                        <button
                          className="action-btn delete-btn"
                          onClick={() => handleDeleteTable(table)}
                          title="Delete table"
                        >
                          <DeleteOutlined />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="step-form__actions">
        <div className="step-form__actions-left">
          {!isFirstStep && (
            <Button onClick={onBack} size="large">
              Go back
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
            {isLastStep ? "Create Tournament" : "Save and go to step 4"}
          </Button>
        </div>
      </div>

      {/* Add/Edit Table Modal */}
      <Modal
        title={editingTable ? "Edit Table" : "Add Table"}
        open={isAddModalVisible}
        onOk={
          editingTable
            ? handleUpdateTable
            : addTableMode === "single"
            ? handleAddTable
            : handleCreateMultipleTables
        }
        onCancel={() => {
          setIsAddModalVisible(false);
          setEditingTable(null);
          setAddTableMode("single");
          setValidationErrors({});
          setMultipleValidationErrors({});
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
        }}
        okText={
          editingTable
            ? "Update"
            : addTableMode === "single"
            ? "Add Table"
            : "Create Tables"
        }
        confirmLoading={loading}
        className="step-form__modal"
        width={600}
      >
        {editingTable ? (
          // Edit Table Form (always single)
          <Row gutter={[16, 16]}>
            <Col span={24}>
              <label className="form-field__label">Label *</label>
              <Input
                placeholder="Enter table label"
                value={newTable.label}
                onChange={(e) =>
                  setNewTable((prev) => ({ ...prev, label: e.target.value }))
                }
                status={validationErrors.label ? "error" : ""}
                style={validationErrors.label ? { borderColor: "#ff4d4f" } : {}}
                maxLength={100}
              />
              {validationErrors.label && (
                <div
                  style={{
                    color: "#ff4d4f",
                    fontSize: "12px",
                    marginTop: "4px",
                    fontWeight: "500",
                  }}
                >
                  {validationErrors.label}
                </div>
              )}
            </Col>
            <Col span={12}>
              <label className="form-field__label">Size *</label>
              <Select
                placeholder="Select size"
                value={newTable.size}
                onChange={(value) =>
                  setNewTable((prev) => ({ ...prev, size: value }))
                }
                style={{
                  width: "100%",
                  ...(validationErrors.size ? { borderColor: "#ff4d4f" } : {}),
                }}
                status={validationErrors.size ? "error" : ""}
              >
                {sizeOptions.map((option) => (
                  <Option key={option.value} value={option.value}>
                    {option.label}
                  </Option>
                ))}
              </Select>
              {validationErrors.size && (
                <div
                  style={{
                    color: "#ff4d4f",
                    fontSize: "12px",
                    marginTop: "4px",
                    fontWeight: "500",
                  }}
                >
                  {validationErrors.size}
                </div>
              )}
            </Col>
            <Col span={12}>
              <label className="form-field__label">Manufacture *</label>
              <div style={{ display: "flex", gap: "8px" }}>
                <Select
                  placeholder="Select manufacture"
                  value={newTable.make}
                  onChange={(value) =>
                    setNewTable((prev) => ({ ...prev, make: value }))
                  }
                  style={{ flex: 1 }}
                  status={validationErrors.make ? "error" : ""}
                >
                  {manufactureOptions.map((option) => (
                    <Option key={option.value} value={option.value}>
                      <div style={{ display: "flex", alignItems: "center" }}>
                        <span style={{ color: "#000" }}>{option.label}</span>
                      </div>
                    </Option>
                  ))}
                </Select>
                <Button
                  type="dashed"
                  onClick={handleAddManufacture}
                  title="Add new manufacture"
                >
                  Add
                </Button>
              </div>
              {validationErrors.make && (
                <div
                  style={{
                    color: "#ff4d4f",
                    fontSize: "12px",
                    marginTop: "4px",
                    fontWeight: "500",
                  }}
                >
                  {validationErrors.make}
                </div>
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
                {statusOptions.map((option) => (
                  <Option key={option.value} value={option.value}>
                    {option.label}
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
                  placeholder="Enter streaming URL (e.g., https://youtube.com/watch?v=...)"
                  value={newTable.streamingUrl}
                  onChange={(e) =>
                    setNewTable((prev) => ({
                      ...prev,
                      streamingUrl: e.target.value,
                    }))
                  }
                />
              </Col>
            )}
          </Row>
        ) : (
          // Add Table with Tabs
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
                        status={validationErrors.label ? "error" : ""}
                        style={
                          validationErrors.label
                            ? { borderColor: "#ff4d4f" }
                            : {}
                        }
                        maxLength={100}
                      />
                      {validationErrors.label && (
                        <div
                          style={{
                            color: "#ff4d4f",
                            fontSize: "12px",
                            marginTop: "4px",
                            fontWeight: "500",
                          }}
                        >
                          {validationErrors.label}
                        </div>
                      )}
                    </Col>
                    <Col span={12}>
                      <label className="form-field__label">Size *</label>
                      <Select
                        placeholder="Select size"
                        value={newTable.size}
                        onChange={(value) =>
                          setNewTable((prev) => ({ ...prev, size: value }))
                        }
                        style={{ width: "100%" }}
                        status={validationErrors.size ? "error" : ""}
                      >
                        {sizeOptions.map((option) => (
                          <Option key={option.value} value={option.value}>
                            {option.label}
                          </Option>
                        ))}
                      </Select>
                      {validationErrors.size && (
                        <div
                          style={{
                            color: "#ff4d4f",
                            fontSize: "12px",
                            marginTop: "4px",
                            fontWeight: "500",
                          }}
                        >
                          {validationErrors.size}
                        </div>
                      )}
                    </Col>
                    <Col span={12}>
                      <label className="form-field__label">Manufacture *</label>
                      <div style={{ display: "flex", gap: "8px" }}>
                        <Select
                          placeholder="Select manufacture"
                          value={newTable.make}
                          onChange={(value) =>
                            setNewTable((prev) => ({ ...prev, make: value }))
                          }
                          style={{
                            flex: 1,
                            ...(validationErrors.make
                              ? { borderColor: "#ff4d4f" }
                              : {}),
                          }}
                          status={validationErrors.make ? "error" : ""}
                        >
                          {manufactureOptions.map((option) => (
                            <Option key={option.value} value={option.value}>
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                }}
                              >
                                <span style={{ color: "#000" }}>
                                  {option.label}
                                </span>
                              </div>
                            </Option>
                          ))}
                        </Select>
                        <Button
                          type="dashed"
                          onClick={handleAddManufacture}
                          title="Add new manufacture"
                        >
                          Add
                        </Button>
                      </div>
                      {validationErrors.make && (
                        <div
                          style={{
                            color: "#ff4d4f",
                            fontSize: "12px",
                            marginTop: "4px",
                            fontWeight: "500",
                          }}
                        >
                          {validationErrors.make}
                        </div>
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
                        {statusOptions.map((option) => (
                          <Option key={option.value} value={option.value}>
                            {option.label}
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
                        <label className="form-field__label">
                          Streaming URL
                        </label>
                        <Input
                          placeholder="Enter streaming URL (e.g., https://youtube.com/watch?v=...)"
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
                          <div
                            style={{
                              color: "#ff4d4f",
                              fontSize: "12px",
                              marginTop: "4px",
                              fontWeight: "500",
                            }}
                          >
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
                      <label className="form-field__label">
                        Start Number *
                      </label>
                      <InputNumber
                        max={999}
                        value={multipleTableData.startNumber}
                        onChange={(value) =>
                          setMultipleTableData((prev) => ({
                            ...prev,
                            startNumber: value,
                          }))
                        }
                        style={{
                          width: "100%",
                          ...(multipleValidationErrors.numbers
                            ? { borderColor: "#ff4d4f" }
                            : {}),
                        }}
                        placeholder="Start from table number"
                        status={multipleValidationErrors.numbers ? "error" : ""}
                      />
                      {multipleValidationErrors.numbers && (
                        <div
                          style={{
                            color: "#ff4d4f",
                            fontSize: "12px",
                            marginTop: "4px",
                            fontWeight: "500",
                          }}
                        >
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
                        style={{
                          width: "100%",
                          ...(multipleValidationErrors.numbers
                            ? { borderColor: "#ff4d4f" }
                            : {}),
                        }}
                        placeholder="End at table number"
                        status={multipleValidationErrors.numbers ? "error" : ""}
                      />
                    </Col>
                    <Col span={12}>
                      <label className="form-field__label">Size *</label>
                      <Select
                        placeholder="Select size"
                        value={multipleTableData.size}
                        onChange={(value) =>
                          setMultipleTableData((prev) => ({
                            ...prev,
                            size: value,
                          }))
                        }
                        style={{
                          width: "100%",
                          ...(multipleValidationErrors.size
                            ? { borderColor: "#ff4d4f" }
                            : {}),
                        }}
                        status={multipleValidationErrors.size ? "error" : ""}
                      >
                        {sizeOptions.map((option) => (
                          <Option key={option.value} value={option.value}>
                            {option.label}
                          </Option>
                        ))}
                      </Select>
                      {multipleValidationErrors.size && (
                        <div
                          style={{
                            color: "#ff4d4f",
                            fontSize: "12px",
                            marginTop: "4px",
                            fontWeight: "500",
                          }}
                        >
                          {multipleValidationErrors.size}
                        </div>
                      )}
                    </Col>
                    <Col span={12}>
                      <label className="form-field__label">Manufacture *</label>
                      <div style={{ display: "flex", gap: "8px" }}>
                        <Select
                          placeholder="Select manufacture"
                          value={multipleTableData.make}
                          onChange={(value) =>
                            setMultipleTableData((prev) => ({
                              ...prev,
                              make: value,
                            }))
                          }
                          style={{
                            flex: 1,
                            ...(multipleValidationErrors.make
                              ? { borderColor: "#ff4d4f" }
                              : {}),
                          }}
                          status={multipleValidationErrors.make ? "error" : ""}
                        >
                          {manufactureOptions.map((option) => (
                            <Option key={option.value} value={option.value}>
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                }}
                              >
                                <span style={{ color: "#000" }}>
                                  {option.label}
                                </span>
                              </div>
                            </Option>
                          ))}
                        </Select>
                        <Button
                          type="dashed"
                          onClick={handleAddManufacture}
                          title="Add new manufacture"
                        >
                          Add
                        </Button>
                      </div>
                      {multipleValidationErrors.make && (
                        <div
                          style={{
                            color: "#ff4d4f",
                            fontSize: "12px",
                            marginTop: "4px",
                            fontWeight: "500",
                          }}
                        >
                          {multipleValidationErrors.make}
                        </div>
                      )}
                    </Col>
                  </Row>
                ),
              },
            ]}
          />
        )}
      </Modal>

      {/* Add Manufacture Modal */}
      <Modal
        title="Add New Manufacture"
        open={isManufactureModalVisible}
        onOk={handleCreateManufacture}
        onCancel={() => {
          setIsManufactureModalVisible(false);
          setNewManufactureName("");
        }}
        okText="Add Manufacture"
        className="step-form__modal"
        width={400}
      >
        <div style={{ padding: "16px 0" }}>
          <label
            className="form-field__label"
            style={{ display: "block", marginBottom: "8px" }}
          >
            Manufacture Name *
          </label>
          <Input
            placeholder="Enter manufacture name"
            value={newManufactureName}
            onChange={(e) => setNewManufactureName(e.target.value)}
            onPressEnter={handleCreateManufacture}
            autoFocus
          />
        </div>
      </Modal>
    </div>
  );
};

export default Step3General;
