import React, { useState } from "react";
import { Button, Row, Col, Checkbox, Input, Select, Tag, Modal, message } from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";

const { Option } = Select;

const Step3General = ({
  title = "Step 3",
  data = {},
  onNext,
  onBack,
  onClear,
  isFirstStep,
  isLastStep,
}) => {
  const [tables, setTables] = useState(data.tables || []);
  const [selectedTables, setSelectedTables] = useState([]);
  const [isAddModalVisible, setIsAddModalVisible] = useState(false);
  const [editingTable, setEditingTable] = useState(null);
  const [newTable, setNewTable] = useState({
    label: "",
    size: "",
    make: "",
    streamingTable: false,
    featuredTable: false,
    status: "OPEN"
  });

  const sizeOptions = [
    { value: "6.5", label: "6.5 foot" },
    { value: "7", label: "7 foot" },
    { value: "8", label: "8 foot" },
    { value: "9", label: "9 foot" },
    { value: "10", label: "10 foot" },
    { value: "12", label: "12 foot" }
  ];

  const statusOptions = [
    { value: "OPEN", label: "Open" },
    { value: "CLOSE", label: "Close" },
    { value: "IN_USE", label: "In Use" }
  ];

  const handleSelectTable = (tableId) => {
    setSelectedTables(prev => 
      prev.includes(tableId) 
        ? prev.filter(id => id !== tableId)
        : [...prev, tableId]
    );
  };

  const handleSelectAll = (checked) => {
    setSelectedTables(checked ? tables.map(table => table.id) : []);
  };

  const handleAddTable = () => {
    if (!newTable.label.trim()) {
      message.error("Please enter table label");
      return;
    }

    const table = {
      id: Date.now(),
      ...newTable,
      label: newTable.label.trim()
    };

    setTables(prev => [...prev, table]);
    setNewTable({
      label: "",
      size: "",
      make: "",
      streamingTable: false,
      featuredTable: false,
      status: "OPEN"
    });
    setIsAddModalVisible(false);
    message.success("Table added successfully");
  };

  const handleEditTable = (table) => {
    setEditingTable(table);
    setNewTable({ ...table });
    setIsAddModalVisible(true);
  };

  const handleUpdateTable = () => {
    if (!newTable.label.trim()) {
      message.error("Please enter table label");
      return;
    }

    setTables(prev => prev.map(table => 
      table.id === editingTable.id ? { ...newTable } : table
    ));
    setNewTable({
      label: "",
      size: "",
      make: "",
      streamingTable: false,
      featuredTable: false,
      status: "OPEN"
    });
    setEditingTable(null);
    setIsAddModalVisible(false);
    message.success("Table updated successfully");
  };

  const handleDeleteTable = (tableId) => {
    setTables(prev => prev.filter(table => table.id !== tableId));
    setSelectedTables(prev => prev.filter(id => id !== tableId));
    message.success("Table deleted successfully");
  };

  const handleRemoveSelected = () => {
    if (selectedTables.length === 0) {
      message.warning("Please select tables to remove");
      return;
    }

    setTables(prev => prev.filter(table => !selectedTables.includes(table.id)));
    setSelectedTables([]);
    message.success(`${selectedTables.length} table(s) removed successfully`);
  };

  const handleNext = () => {
    onNext({ tables });
  };

  const handleClear = () => {
    setTables([]);
    setSelectedTables([]);
    onClear();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "OPEN": return "#52c41a";
      case "CLOSE": return "#ff4d4f";
      case "IN_USE": return "#faad14";
      default: return "#d9d9d9";
    }
  };

  return (
    <div className="step-form step3-general">
      <div className="step-form__header">
        <h2 className="step-form__title">Add Tables</h2>
      </div>

      <div className="step3-general__controls">
        <div className="step3-general__title-section">
          <h3>All Tables ({tables.length})</h3>
          <div className="step3-general__actions">
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => setIsAddModalVisible(true)}
              className="step-form__next-btn"
            >
              Add Table
            </Button>
            <Button
              danger
              onClick={handleRemoveSelected}
              disabled={selectedTables.length === 0}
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
                    checked={selectedTables.length === tables.length && tables.length > 0}
                    indeterminate={selectedTables.length > 0 && selectedTables.length < tables.length}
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
                <tr key={table.id} className={selectedTables.includes(table.id) ? 'selected' : ''}>
                  <td>
                    <Checkbox
                      checked={selectedTables.includes(table.id)}
                      onChange={() => handleSelectTable(table.id)}
                    />
                  </td>
                  <td className="label-cell">{table.label}</td>
                  <td>{table.size ? `${table.size} foot` : '-'}</td>
                  <td>{table.make}</td>
                  <td>
                    <span className={`boolean-indicator ${table.streamingTable ? 'yes' : 'no'}`}>
                      {table.streamingTable ? 'Yes' : 'No'}
                    </span>
                  </td>
                  <td>
                    <span className={`boolean-indicator ${table.featuredTable ? 'yes' : 'no'}`}>
                      {table.featuredTable ? 'Yes' : 'No'}
                    </span>
                  </td>
                  <td>
                    <Tag color={getStatusColor(table.status)} className="status-tag">
                      {table.status}
                    </Tag>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <Button
                        type="primary" 
                        size="small"
                        icon={<EditOutlined />}
                        onClick={() => handleEditTable(table)}
                        className="edit-btn-new"
                        style={{ marginRight: 8 }}
                      />
                      <Button
                        size="small"
                        icon={<DeleteOutlined />}
                        onClick={() => handleDeleteTable(table.id)}
                        className="delete-btn-new"
                        danger
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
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
        title={editingTable ? "Edit Table" : "Add New Table"}
        open={isAddModalVisible}
        onOk={editingTable ? handleUpdateTable : handleAddTable}
        onCancel={() => {
          setIsAddModalVisible(false);
          setEditingTable(null);
          setNewTable({
            label: "",
            size: "",
            make: "",
            streamingTable: false,
            featuredTable: false,
            status: "OPEN"
          });
        }}
        okText={editingTable ? "Update" : "Add"}
        className="step-form__modal"
      >
        <Row gutter={[16, 16]}>
          <Col span={24}>
            <label className="form-field__label">Label *</label>
            <Input
              placeholder="Enter table label"
              value={newTable.label}
              onChange={(e) => setNewTable(prev => ({ ...prev, label: e.target.value }))}
            />
          </Col>
          <Col span={12}>
            <label className="form-field__label">Size</label>
            <Select
              placeholder="Select size"
              value={newTable.size}
              onChange={(value) => setNewTable(prev => ({ ...prev, size: value }))}
              style={{ width: '100%' }}
            >
              {sizeOptions.map(option => (
                <Option key={option.value} value={option.value}>
                  {option.label}
                </Option>
              ))}
            </Select>
          </Col>
          <Col span={12}>
            <label className="form-field__label">Manufacture</label>
            <Input
              placeholder="Enter manufacture name"
              value={newTable.make}
              onChange={(e) => setNewTable(prev => ({ ...prev, make: e.target.value }))}
              style={{ width: '100%' }}
            />
          </Col>
          <Col span={12}>
            <label className="form-field__label">Status</label>
            <Select
              value={newTable.status}
              onChange={(value) => setNewTable(prev => ({ ...prev, status: value }))}
              style={{ width: '100%' }}
            >
              {statusOptions.map(option => (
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
                onChange={(e) => setNewTable(prev => ({ ...prev, streamingTable: e.target.checked }))}
              >
                Live Streaming Table
              </Checkbox>
              <Checkbox
                checked={newTable.featuredTable}
                onChange={(e) => setNewTable(prev => ({ ...prev, featuredTable: e.target.checked }))}
                style={{ marginLeft: 16 }}
              >
                Featured Table
              </Checkbox>
            </div>
          </Col>
        </Row>
      </Modal>
    </div>
  );
};

export default Step3General;