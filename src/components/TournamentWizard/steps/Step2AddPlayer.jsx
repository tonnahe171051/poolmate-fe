import React, { useState } from "react";
import { Button, Table, Input, Select, Tag, Space, Popconfirm } from "antd";
import { PlusOutlined, DeleteOutlined, EditOutlined } from "@ant-design/icons";
import AddPlayer from "../modals/AddPlayer";
import "../stepWizard.css";

const { Option } = Select;

const Step2AddPlayer = ({
  data,
  onNext,
  onBack,
  onClear,
  isFirstStep,
  isLastStep,
}) => {
  const [players, setPlayers] = useState([
    {
      key: 1,
      name: "Test Cell",
      country: "Test Cell",
      email: "Test Cell",
      phone: "Test Cell",
      seed: "Test Cell",
      skillLevel: "Test Cell",
      raceTo: "Test Cell",
    },
    {
      key: 2,
      name: "Test Cell",
      country: "Test Cell",
      email: "Test Cell",
      phone: "Test Cell",
      seed: "Test Cell",
      skillLevel: "Test Cell",
      raceTo: "Test Cell",
    },
    {
      key: 3,
      name: "Test Cell",
      country: "Test Cell",
      email: "Test Cell",
      phone: "Test Cell",
      seed: "Test Cell",
      skillLevel: "Test Cell",
      raceTo: "Test Cell",
    },
    {
      key: 4,
      name: "Test Cell",
      country: "Test Cell",
      email: "Test Cell",
      phone: "Test Cell",
      seed: "Test Cell",
      skillLevel: "Test Cell",
      raceTo: "Test Cell",
    },
    {
      key: 5,
      name: "Test Cell",
      country: "Test Cell",
      email: "Test Cell",
      phone: "Test Cell",
      seed: "Test Cell",
      skillLevel: "Test Cell",
      raceTo: "Test Cell",
    },
    {
      key: 6,
      name: "Test Cell",
      country: "Test Cell",
      email: "Test Cell",
      phone: "Test Cell",
      seed: "Test Cell",
      skillLevel: "Test Cell",
      raceTo: "Test Cell",
    },
  ]);

  const [editingKey, setEditingKey] = useState("");
  const [searchValue, setSearchValue] = useState("");
  const [isAddPlayerVisible, setIsAddPlayerVisible] = useState(false);
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);

  const isEditing = (record) => record.key === editingKey;

  const edit = (record) => {
    setEditingKey(record.key);
  };

  const cancel = () => {
    setEditingKey("");
  };

  const save = async (key) => {
    setEditingKey("");
  };

  const handleDelete = (key) => {
    setPlayers(players.filter((player) => player.key !== key));
  };

  const handleDeleteSelected = () => {
    setPlayers(
      players.filter((player) => !selectedRowKeys.includes(player.key))
    );
    setSelectedRowKeys([]);
  };

  const handleAddPlayer = () => {
    setIsAddPlayerVisible(true);
  };

  const handleAddPlayerSubmit = (playerData) => {
    const newPlayer = {
      key: Date.now(),
      ...playerData,
    };
    setPlayers([...players, newPlayer]);
    setIsAddPlayerVisible(false);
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
    onSelectAll: (selected, selectedRows, changeRows) => {
      const filteredPlayers = players.filter(
        (player) =>
          player.name.toLowerCase().includes(searchValue.toLowerCase()) ||
          player.email.toLowerCase().includes(searchValue.toLowerCase())
      );
      if (selected) {
        setSelectedRowKeys(filteredPlayers.map((player) => player.key));
      } else {
        setSelectedRowKeys([]);
      }
    },
  };

  const columns = [
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
      width: 150,
      render: (text, record) => {
        const editing = isEditing(record);
        return editing ? (
          <Input defaultValue={text} style={{ margin: 0 }} />
        ) : (
          <span style={{ color: "#1890ff", cursor: "pointer" }}>{text}</span>
        );
      },
    },
    {
      title: "Country",
      dataIndex: "country",
      key: "country",
      width: 120,
      render: (text, record) => {
        const editing = isEditing(record);
        return editing ? (
          <Input defaultValue={text} style={{ margin: 0 }} />
        ) : (
          text
        );
      },
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
      width: 150,
      render: (text, record) => {
        const editing = isEditing(record);
        return editing ? (
          <Input defaultValue={text} style={{ margin: 0 }} />
        ) : (
          text
        );
      },
    },
    {
      title: "Phone",
      dataIndex: "phone",
      key: "phone",
      width: 120,
      render: (text, record) => {
        const editing = isEditing(record);
        return editing ? (
          <Input defaultValue={text} style={{ margin: 0 }} />
        ) : (
          text
        );
      },
    },
    {
      title: "Seed",
      dataIndex: "seed",
      key: "seed",
      width: 80,
      render: (text, record) => {
        const editing = isEditing(record);
        return editing ? (
          <Input defaultValue={text} style={{ margin: 0 }} />
        ) : (
          text
        );
      },
    },
    {
      title: "Skill Level",
      dataIndex: "skillLevel",
      key: "skillLevel",
      width: 120,
      render: (text, record) => {
        const editing = isEditing(record);
        return editing ? (
          <Select defaultValue={text} style={{ width: "100%" }}>
            <Option value="Beginner">Beginner</Option>
            <Option value="Intermediate">Intermediate</Option>
            <Option value="Advanced">Advanced</Option>
            <Option value="Expert">Expert</Option>
          </Select>
        ) : (
          text
        );
      },
    },
    {
      title: "Race to",
      dataIndex: "raceTo",
      key: "raceTo",
      width: 100,
      render: (text, record) => {
        const editing = isEditing(record);
        return editing ? (
          <Select defaultValue={text} style={{ width: "100%" }}>
            <Option value="3">3</Option>
            <Option value="5">5</Option>
            <Option value="7">7</Option>
            <Option value="9">9</Option>
          </Select>
        ) : (
          text
        );
      },
    },
    {
      title: "Action",
      key: "action",
      width: 120,
      render: (_, record) => {
        const editing = isEditing(record);
        return editing ? (
          <Space>
            <Button
              type="link"
              onClick={() => save(record.key)}
              style={{ padding: 0 }}
            >
              Save
            </Button>
            <Button type="link" onClick={cancel} style={{ padding: 0 }}>
              Cancel
            </Button>
          </Space>
        ) : (
          <Space>
            <Button
              type="link"
              icon={<EditOutlined />}
              onClick={() => edit(record)}
              style={{ padding: 0, color: "#1890ff" }}
            />
            <Popconfirm
              title="Are you sure to delete this player?"
              onConfirm={() => handleDelete(record.key)}
              okText="Yes"
              cancelText="No"
            >
              <Button
                type="link"
                icon={<DeleteOutlined />}
                style={{ padding: 0, color: "#ff4d4f" }}
              />
            </Popconfirm>
          </Space>
        );
      },
    },
  ];

  return (
    <div className="step-form">
      <h2 className="step-form__title">STEP 2</h2>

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
            All Player ({players.length})
          </Tag>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAddPlayer}
            style={{
              backgroundColor: "#E5B300",
              borderColor: "#E5B300",
              borderRadius: "6px",
              fontWeight: "500",
            }}
          >
            Add Player
          </Button>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <Input
            placeholder="Search players..."
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            style={{ width: "300px" }}
          />
          <Button
            onClick={handleDeleteSelected}
            disabled={selectedRowKeys.length === 0}
            style={{
              backgroundColor:
                selectedRowKeys.length > 0 ? "#ff4d4f" : "#f5f5f5",
              borderColor: selectedRowKeys.length > 0 ? "#ff4d4f" : "#d9d9d9",
              color: selectedRowKeys.length > 0 ? "white" : "#00000040",
              borderRadius: "6px",
              cursor: selectedRowKeys.length > 0 ? "pointer" : "not-allowed",
            }}
          >
            Remove
          </Button>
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
          dataSource={players.filter(
            (player) =>
              player.name.toLowerCase().includes(searchValue.toLowerCase()) ||
              player.email.toLowerCase().includes(searchValue.toLowerCase())
          )}
          rowSelection={rowSelection}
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
            {isLastStep ? "Create Tournament" : "Go to Step 3"}
          </Button>
        </div>
      </div>

      <AddPlayer
        visible={isAddPlayerVisible}
        onCancel={() => setIsAddPlayerVisible(false)}
        onSubmit={handleAddPlayerSubmit}
      />
    </div>
  );
};

export default Step2AddPlayer;
