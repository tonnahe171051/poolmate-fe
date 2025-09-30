import React, { useState } from "react";
import { Button, Row, Col, Checkbox, Input, Select, Modal, message, InputNumber, Tabs } from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";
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
}) => {
  const [tables, setTables] = useState(data.tables || []);
  const [selectedTables, setSelectedTables] = useState([]);
  const [isAddModalVisible, setIsAddModalVisible] = useState(false);
  const [isManufactureModalVisible, setIsManufactureModalVisible] = useState(false);
  const [newManufactureName, setNewManufactureName] = useState("");
  const [editingTable, setEditingTable] = useState(null);
  const [addTableMode, setAddTableMode] = useState("single"); // "single" or "multiple"
  const [validationErrors, setValidationErrors] = useState({});
  const [multipleValidationErrors, setMultipleValidationErrors] = useState({});
  const [manufactureOptions, setManufactureOptions] = useState([
    { value: "diamond", label: "Diamond" },
    { value: "brunswick", label: "Brunswick" },
    { value: "olhausen", label: "Olhausen" },
    { value: "connelly", label: "Connelly" },
    { value: "imperial", label: "Imperial" },
    { value: "american_heritage", label: "American Heritage" }
  ]);
  const [newTable, setNewTable] = useState({
    label: "",
    size: "",
    make: "",
    streamingTable: false,
    streamingUrl: "",
    featuredTable: false,
    status: "OPEN"
  });
  const [multipleTableData, setMultipleTableData] = useState({
    startNumber: 1,
    endNumber: 1,
    size: "",
    make: ""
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

  const handleAddManufacture = () => {
    setIsManufactureModalVisible(true);
  };

  const handleCreateManufacture = () => {
    if (!newManufactureName.trim()) {
      message.error("Please enter manufacture name");
      return;
    }

    const manufactureName = newManufactureName.trim();
    const manufactureValue = manufactureName.toLowerCase().replace(/\s+/g, '_');
    
    // Check if already exists
    const exists = manufactureOptions.some(option => option.value === manufactureValue);
    if (exists) {
      message.warning('This manufacture already exists!');
      return;
    }

    const newOption = { 
      value: manufactureValue, 
      label: manufactureName 
    };
    setManufactureOptions(prev => [...prev, newOption]);
    setNewManufactureName("");
    setIsManufactureModalVisible(false);
    message.success(`${manufactureName} added successfully!`);
  };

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
    const errors = {};
    
    if (!newTable.label.trim()) {
      errors.label = "Please enter table label";
    }
    if (!newTable.size) {
      errors.size = "Please select table size";
    }
    if (!newTable.make) {
      errors.make = "Please select manufacture";
    }

    setValidationErrors(errors);

    if (Object.keys(errors).length > 0) {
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
      streamingUrl: "",
      featuredTable: false,
      status: "OPEN"
    });
    setValidationErrors({});
    setIsAddModalVisible(false);
    message.success("Table added successfully");
  };

  const handleCreateMultipleTables = () => {
    const { startNumber, endNumber, size, make } = multipleTableData;
    const errors = {};
    
    if (!startNumber || !endNumber) {
      errors.numbers = "Please enter start and end numbers";
    } else if (startNumber > endNumber) {
      errors.numbers = "End Number must be greater than or equal to Start Number";
    }
    
    if (!size) {
      errors.size = "Please select table size";
    }
    if (!make) {
      errors.make = "Please select manufacture";
    }

    setMultipleValidationErrors(errors);

    if (Object.keys(errors).length > 0) {
      return;
    }

    // Check for duplicate table numbers
    const existingLabels = tables.map(table => table.label.toLowerCase());
    const newTableNumbers = [];
    
    for (let i = startNumber; i <= endNumber; i++) {
      const tableLabel = `Table ${i}`;
      if (existingLabels.includes(tableLabel.toLowerCase())) {
        message.warning(`${tableLabel} already exists`);
        return;
      }
      newTableNumbers.push(i);
    }

    const newTables = [];
    newTableNumbers.forEach((num, index) => {
      const table = {
        id: Date.now() + index, // Ensure unique IDs
        label: `Table ${num}`,
        size: size,
        make: make,
        streamingTable: false,
        featuredTable: false,
        status: "OPEN"
      };
      newTables.push(table);
    });

    setTables(prev => [...prev, ...newTables]);
    setMultipleTableData({
      startNumber: 1,
      endNumber: 1,
      size: "",
      make: ""
    });
    setMultipleValidationErrors({});
    setIsAddModalVisible(false);
    message.success(`${newTables.length} tables created successfully (Table ${startNumber} - Table ${endNumber})`);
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
      streamingUrl: "",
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

  const getManufactureLabel = (value) => {
    const manufacture = manufactureOptions.find(option => option.value === value);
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
                  <td>
                    {table.make ? (
                      <span style={{ color: '#000' }}>
                        {getManufactureLabel(table.make)}
                      </span>
                    ) : (
                      '-'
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
                              color: '#1890ff', 
                              fontWeight: '500',
                              textDecoration: 'underline',
                              cursor: 'pointer'
                            }}
                          >
                            Link
                          </a>
                        ) : (
                          <span style={{ color: '#52c41a', fontWeight: '500' }}>Enabled</span>
                        )}
                      </div>
                    ) : (
                      <span style={{ color: '#999' }}>No</span>
                    )}
                  </td>
                  <td>
                    <span style={{ color: '#000' }}>
                      {table.featuredTable ? 'Yes' : 'No'}
                    </span>
                  </td>
                  <td>
                    <span style={{ color: '#000' }}>
                      {table.status}
                    </span>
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
                        onClick={() => handleDeleteTable(table.id)}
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
            status: "OPEN"
          });
          setMultipleTableData({
            startNumber: 1,
            endNumber: 1,
            size: "",
            make: ""
          });
        }}
        okText={
          editingTable 
            ? "Update" 
            : addTableMode === "single" 
              ? "Add Table" 
              : "Create Tables"
        }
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
                onChange={(e) => setNewTable(prev => ({ ...prev, label: e.target.value }))}
                status={validationErrors.label ? 'error' : ''}
                style={validationErrors.label ? { borderColor: '#ff4d4f' } : {}}
              />
              {validationErrors.label && (
                <div style={{ color: '#ff4d4f', fontSize: '12px', marginTop: '4px', fontWeight: '500' }}>
                  {validationErrors.label}
                </div>
              )}
            </Col>
            <Col span={12}>
              <label className="form-field__label">Size *</label>
              <Select
                placeholder="Select size"
                value={newTable.size}
                onChange={(value) => setNewTable(prev => ({ ...prev, size: value }))}
                style={{ width: '100%', ...(validationErrors.size ? { borderColor: '#ff4d4f' } : {}) }}
                status={validationErrors.size ? 'error' : ''}
              >
                {sizeOptions.map(option => (
                  <Option key={option.value} value={option.value}>
                    {option.label}
                  </Option>
                ))}
              </Select>
              {validationErrors.size && (
                <div style={{ color: '#ff4d4f', fontSize: '12px', marginTop: '4px', fontWeight: '500' }}>
                  {validationErrors.size}
                </div>
              )}
            </Col>
            <Col span={12}>
              <label className="form-field__label">Manufacture *</label>
              <div style={{ display: 'flex', gap: '8px' }}>
                <Select
                  placeholder="Select manufacture"
                  value={newTable.make}
                  onChange={(value) => setNewTable(prev => ({ ...prev, make: value }))}
                  style={{ flex: 1 }}
                  status={validationErrors.make ? 'error' : ''}
                >
                  {manufactureOptions.map(option => (
                    <Option key={option.value} value={option.value}>
                      <div style={{ display: 'flex', alignItems: 'center' }}>
                        <span style={{ color: '#000' }}>{option.label}</span>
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
                <div style={{ color: '#ff4d4f', fontSize: '12px', marginTop: '4px', fontWeight: '500' }}>
                  {validationErrors.make}
                </div>
              )}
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
            {newTable.streamingTable && (
              <Col span={24}>
                <label className="form-field__label">Streaming URL</label>
                <Input
                  placeholder="Enter streaming URL (e.g., https://youtube.com/watch?v=...)"
                  value={newTable.streamingUrl}
                  onChange={(e) => setNewTable(prev => ({ ...prev, streamingUrl: e.target.value }))}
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
                key: 'single',
                label: 'Single Table',
                children: (
                  <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
                    <Col span={24}>
                      <label className="form-field__label">Label *</label>
                      <Input
                        placeholder="Enter table label"
                        value={newTable.label}
                        onChange={(e) => setNewTable(prev => ({ ...prev, label: e.target.value }))}
                        status={validationErrors.label ? 'error' : ''}
                        style={validationErrors.label ? { borderColor: '#ff4d4f' } : {}}
                      />
                      {validationErrors.label && (
                        <div style={{ color: '#ff4d4f', fontSize: '12px', marginTop: '4px', fontWeight: '500' }}>
                          {validationErrors.label}
                        </div>
                      )}
                    </Col>
                    <Col span={12}>
                      <label className="form-field__label">Size *</label>
                      <Select
                        placeholder="Select size"
                        value={newTable.size}
                        onChange={(value) => setNewTable(prev => ({ ...prev, size: value }))}
                        style={{ width: '100%' }}
                        status={validationErrors.size ? 'error' : ''}
                      >
                        {sizeOptions.map(option => (
                          <Option key={option.value} value={option.value}>
                            {option.label}
                          </Option>
                        ))}
                      </Select>
                      {validationErrors.size && (
                        <div style={{ color: '#ff4d4f', fontSize: '12px', marginTop: '4px', fontWeight: '500' }}>
                          {validationErrors.size}
                        </div>
                      )}
                    </Col>
                    <Col span={12}>
                      <label className="form-field__label">Manufacture *</label>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <Select
                          placeholder="Select manufacture"
                          value={newTable.make}
                          onChange={(value) => setNewTable(prev => ({ ...prev, make: value }))}
                          style={{ flex: 1, ...(validationErrors.make ? { borderColor: '#ff4d4f' } : {}) }}
                          status={validationErrors.make ? 'error' : ''}
                        >
                          {manufactureOptions.map(option => (
                            <Option key={option.value} value={option.value}>
                              <div style={{ display: 'flex', alignItems: 'center' }}>
                                <span style={{ color: '#000' }}>{option.label}</span>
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
                        <div style={{ color: '#ff4d4f', fontSize: '12px', marginTop: '4px', fontWeight: '500' }}>
                          {validationErrors.make}
                        </div>
                      )}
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
                    {newTable.streamingTable && (
                      <Col span={24}>
                        <label className="form-field__label">Streaming URL</label>
                        <Input
                          placeholder="Enter streaming URL (e.g., https://youtube.com/watch?v=...)"
                          value={newTable.streamingUrl}
                          onChange={(e) => setNewTable(prev => ({ ...prev, streamingUrl: e.target.value }))}
                        />
                      </Col>
                    )}
                  </Row>
                )
              },
              {
                key: 'multiple',
                label: 'Multiple Tables',
                children: (
                  <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
                    <Col span={12}>
                      <label className="form-field__label">Start Number *</label>
                      <InputNumber
                        min={1}
                        max={999}
                        value={multipleTableData.startNumber}
                        onChange={(value) => setMultipleTableData(prev => ({ ...prev, startNumber: value }))}
                        style={{ width: '100%', ...(multipleValidationErrors.numbers ? { borderColor: '#ff4d4f' } : {}) }}
                        placeholder="Start from table number"
                        status={multipleValidationErrors.numbers ? 'error' : ''}
                      />
                      {multipleValidationErrors.numbers && (
                        <div style={{ color: '#ff4d4f', fontSize: '12px', marginTop: '4px', fontWeight: '500' }}>
                          {multipleValidationErrors.numbers}
                        </div>
                      )}
                    </Col>
                    <Col span={12}>
                      <label className="form-field__label">End Number *</label>
                      <InputNumber
                        min={multipleTableData.startNumber || 1}
                        max={999}
                        value={multipleTableData.endNumber}
                        onChange={(value) => setMultipleTableData(prev => ({ ...prev, endNumber: value }))}
                        style={{ width: '100%', ...(multipleValidationErrors.numbers ? { borderColor: '#ff4d4f' } : {}) }}
                        placeholder="End at table number"
                        status={multipleValidationErrors.numbers ? 'error' : ''}
                      />
                    </Col>
                    <Col span={12}>
                      <label className="form-field__label">Size *</label>
                      <Select
                        placeholder="Select size"
                        value={multipleTableData.size}
                        onChange={(value) => setMultipleTableData(prev => ({ ...prev, size: value }))}
                        style={{ width: '100%', ...(multipleValidationErrors.size ? { borderColor: '#ff4d4f' } : {}) }}
                        status={multipleValidationErrors.size ? 'error' : ''}
                      >
                        {sizeOptions.map(option => (
                          <Option key={option.value} value={option.value}>
                            {option.label}
                          </Option>
                        ))}
                      </Select>
                      {multipleValidationErrors.size && (
                        <div style={{ color: '#ff4d4f', fontSize: '12px', marginTop: '4px', fontWeight: '500' }}>
                          {multipleValidationErrors.size}
                        </div>
                      )}
                    </Col>
                    <Col span={12}>
                      <label className="form-field__label">Manufacture *</label>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <Select
                          placeholder="Select manufacture"
                          value={multipleTableData.make}
                          onChange={(value) => setMultipleTableData(prev => ({ ...prev, make: value }))}
                          style={{ flex: 1, ...(multipleValidationErrors.make ? { borderColor: '#ff4d4f' } : {}) }}
                          status={multipleValidationErrors.make ? 'error' : ''}
                        >
                          {manufactureOptions.map(option => (
                            <Option key={option.value} value={option.value}>
                              <div style={{ display: 'flex', alignItems: 'center' }}>
                                <span style={{ color: '#000' }}>{option.label}</span>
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
                        <div style={{ color: '#ff4d4f', fontSize: '12px', marginTop: '4px', fontWeight: '500' }}>
                          {multipleValidationErrors.make}
                        </div>
                      )}
                    </Col>
                  </Row>
                )
              }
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
        <div style={{ padding: '16px 0' }}>
          <label className="form-field__label" style={{ display: 'block', marginBottom: '8px' }}>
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