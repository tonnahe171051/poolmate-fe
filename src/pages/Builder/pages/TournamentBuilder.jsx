import React, { useState } from "react";
import {
  Button,
  Table,
  Tag,
  Space,
  Input,
  Select,
  Modal,
  Spin,
  Empty,
} from "antd";
import {
  EditOutlined,
  EyeOutlined,
  PlusOutlined,
  DeleteOutlined,
  ExclamationCircleOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { useTournamentList } from "../../../hooks/useTournamentList";
import { formatDate } from "../../../utils/format/format";
import "../css/tournamentBuilder.css";

const { Search } = Input;
const { Option } = Select;
const { confirm } = Modal;

// Status mapping
const STATUS_CONFIG = {
  Upcoming: { color: "blue", label: "Upcoming" },
  InProgress: { color: "green", label: "In Progress" },
  Completed: { color: "default", label: "Completed" },
  Cancelled: { color: "red", label: "Cancelled" },
};

// Game type mapping
const GAME_TYPE_CONFIG = {
  EightBall: { label: "8-Ball", color: "blue" },
  NineBall: { label: "9-Ball", color: "green" },
  TenBall: { label: "10-Ball", color: "orange" },
};

// Bracket type mapping
const BRACKET_TYPE_CONFIG = {
  SingleElimination: "Single Elimination",
  DoubleElimination: "Double Elimination",
};

const TournamentBuilder = () => {
  const navigate = useNavigate();
  const {
    tournaments,
    totalRecords,
    currentPage,
    pageSize,
    isLoading,
    handleSearch,
    handleStatusFilter,
    handlePageChange,
    handleDelete,
    isDeleting,
  } = useTournamentList();

  const [selectedStatus, setSelectedStatus] = useState(null);

  // Handlers
  const handleCreateTournament = () => {
    navigate("/builder/create");
  };

  const handleEditTournament = (id) => {
    navigate(`/builder/edit/${id}`);
  };

  const handleViewTournament = (id) => {
    navigate(`/builder/${id}/dashboard`);
  };

  const showDeleteConfirm = (record) => {
    confirm({
      title: "Are you sure you want to delete this tournament?",
      icon: <ExclamationCircleOutlined />,
      content: `Tournament: ${record.name}`,
      okText: "Yes, Delete",
      okType: "danger",
      cancelText: "Cancel",
      onOk() {
        handleDelete(record.id);
      },
    });
  };

  const onSearch = (value) => {
    handleSearch(value.trim() || null);
  };

  const onStatusChange = (value) => {
    setSelectedStatus(value);
    handleStatusFilter(value || null);
  };

  // Table columns
  const columns = [
    {
      title: "Created",
      dataIndex: "createdAt",
      key: "createdAt",
      width: 120,
      render: (date) => formatDate(date),
    },
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
      width: 200,
      ellipsis: true,
    },
    {
      title: "Players",
      dataIndex: "totalPlayers",
      key: "totalPlayers",
      width: 80,
      align: "center",
    },
    {
      title: "Type",
      dataIndex: "bracketType",
      key: "bracketType",
      width: 180,
      render: (type) => (
        <Tag color="blue" style={{ borderRadius: "4px" }}>
          {BRACKET_TYPE_CONFIG[type] || type}
        </Tag>
      ),
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      width: 120,
      render: (status) => {
        const config = STATUS_CONFIG[status] || {
          color: "default",
          label: status,
        };
        return (
          <Tag color={config.color} style={{ borderRadius: "4px" }}>
            {config.label}
          </Tag>
        );
      },
    },
    {
      title: "Game Type",
      dataIndex: "gameType",
      key: "gameType",
      width: 100,
      render: (gameType) => {
        const config = GAME_TYPE_CONFIG[gameType] || {
          label: gameType,
          color: "default",
        };
        return (
          <Tag color={config.color} style={{ borderRadius: "4px" }}>
            {config.label}
          </Tag>
        );
      },
    },
    {
      title: "Venue",
      dataIndex: "venue",
      key: "venue",
      width: 180,
      ellipsis: true,
      render: (venue) => venue?.name || "N/A",
    },
    {
      title: "City",
      dataIndex: "venue",
      key: "city",
      width: 120,
      render: (venue) => venue?.city || "N/A",
    },
    {
      title: "Actions",
      key: "actions",
      width: 230,
      fixed: "right",
      render: (_, record) => (
        <Space>
          <Button
            type="primary"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEditTournament(record.id)}
          >
            Edit
          </Button>
          <Button
            size="small"
            icon={<EyeOutlined />}
            onClick={() => {
              handleViewTournament(record.id);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            View
          </Button>
          <Button
            danger
            size="small"
            icon={<DeleteOutlined />}
            onClick={() => showDeleteConfirm(record)}
            loading={isDeleting}
          >
            Delete
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div className="tournament-builder">
      {/* Hero Section */}
      <div className="tournament-hero">
        <div className="tournament-hero__content">
          <h1 className="tournament-hero__title">
            This is the time to create your ultimate tournament.
          </h1>
          <Button
            type="primary"
            size="large"
            icon={<PlusOutlined />}
            className="tournament-hero__button"
            onClick={handleCreateTournament}
          >
            CREATE TOURNAMENT
          </Button>
        </div>
      </div>

      {/* Tournaments Table Section */}
      <div className="tournament-table-section">
        <div className="tournament-table__header">
          <h2 className="tournament-table__title">My Tournaments</h2>

          {/* Filters */}
          <div className="tournament-table__filters">
            <Search
              placeholder="Search tournaments..."
              allowClear
              onSearch={onSearch}
              style={{ width: 300 }}
              prefix={<SearchOutlined />}
            />

            <Select
              placeholder="Filter by status"
              allowClear
              style={{ width: 180 }}
              onChange={onStatusChange}
              value={selectedStatus}
            >
              <Option value="Upcoming">Upcoming</Option>
              <Option value="InProgress">In Progress</Option>
              <Option value="Completed">Completed</Option>
              <Option value="Cancelled">Cancelled</Option>
            </Select>
          </div>
        </div>

        {/* Table */}
        <Spin spinning={isLoading}>
          <Table
            columns={columns}
            dataSource={tournaments}
            rowKey="id"
            pagination={{
              current: currentPage,
              pageSize: pageSize,
              total: totalRecords,
              showTotal: (total) => `Total ${total} tournaments`,
              showSizeChanger: true,
              pageSizeOptions: ["10", "20", "50", "100"],
              onChange: handlePageChange,
            }}
            locale={{
              emptyText: (
                <Empty
                  description="No tournaments found"
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                >
                  <Button type="primary" onClick={handleCreateTournament}>
                    Create Your First Tournament
                  </Button>
                </Empty>
              ),
            }}
            className="tournament-table"
            size="middle"
            scroll={{ x: 1400 }}
          />
        </Spin>
      </div>
    </div>
  );
};

export default TournamentBuilder;
