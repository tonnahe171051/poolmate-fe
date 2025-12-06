import { SearchOutlined } from "@ant-design/icons";
import {
  Button,
  Checkbox,
  Modal,
  Space,
  Spin,
  Table,
  Tag,
  Typography,
} from "antd";
import { useEffect, useState } from "react";
import fargoService from "../../../services/fargoService";

const { Text } = Typography;

const FargoRatingModal = ({
  visible,
  onCancel,
  onApply,
  players,
  tournamentId,
}) => {
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isApplying, setIsApplying] = useState(false);
  const [selectedRows, setSelectedRows] = useState([]);

  const handleSearch = async () => {
    setIsSearching(true);
    try {
      const results = await fargoService.batchSearchFargoRatings(players);

      // Transform results for table
      const tableData = results.map((result) => ({
        key: result.tournamentPlayerId,
        tournamentPlayerId: result.tournamentPlayerId,
        originalName: result.originalName,
        fargoName: result.fargoResult?.fullName || "N/A",
        fargoId: result.fargoResult?.fargoId || "N/A",
        rating: result.fargoResult?.rating || null,
        isFound: result.isFound,
        apply: result.isFound,
        errorMessage: result.errorMessage,
      }));

      setSearchResults(tableData);

      // Auto-select all found players
      setSelectedRows(
        tableData.filter((row) => row.isFound).map((row) => row.key)
      );
    } catch (error) {
      console.error("Error searching Fargo ratings:", error);
      Modal.error({
        title: "Search Failed",
        content: "Failed to search Fargo ratings. Please try again.",
      });
    } finally {
      setIsSearching(false);
    }
  };

  // Auto-search when modal opens
  useEffect(() => {
    if (visible && players.length > 0) {
      handleSearch();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, players.length]);

  const handleApply = async () => {
    if (selectedRows.length === 0) {
      Modal.warning({
        title: "No Selection",
        content: "Please select at least one player to apply ratings.",
      });
      return;
    }

    if (!tournamentId) {
      Modal.error({
        title: "Error",
        content: "Tournament ID is missing. Cannot apply ratings.",
      });
      return;
    }

    setIsApplying(true);
    try {
      const applyRequests = searchResults
        .filter((row) => selectedRows.includes(row.key))
        .map((row) => ({
          tournamentPlayerId: row.tournamentPlayerId,
          rating: row.rating,
          apply: true,
        }));

      const result = await fargoService.applyFargoRatings(
        tournamentId,
        applyRequests
      );

      Modal.success({
        title: "Success",
        content: `Successfully applied Fargo ratings to ${result.updatedCount} player(s). All seeds have been recalculated.`,
      });

      if (onApply) {
        onApply(result);
      }

      onCancel();
    } catch (error) {
      console.error("Error applying Fargo ratings:", error);
      Modal.error({
        title: "Apply Failed",
        content: "Failed to apply Fargo ratings. Please try again.",
      });
    } finally {
      setIsApplying(false);
    }
  };

  const columns = [
    {
      title: "Apply",
      dataIndex: "apply",
      key: "apply",
      width: 80,
      align: "center",
      fixed: "left",
      render: (_, record) => (
        <Checkbox
          checked={selectedRows.includes(record.key)}
          disabled={!record.isFound}
          onChange={(e) => {
            if (e.target.checked) {
              setSelectedRows([...selectedRows, record.key]);
            } else {
              setSelectedRows(selectedRows.filter((key) => key !== record.key));
            }
          }}
        />
      ),
    },
    {
      title: "Player Name",
      dataIndex: "originalName",
      key: "originalName",
      width: 200,
      ellipsis: true,
      render: (name, record) => (
        <Text strong style={{ color: record.isFound ? "#000" : "#ff4d4f" }}>
          {name}
        </Text>
      ),
    },
    {
      title: "Fargo Name",
      dataIndex: "fargoName",
      key: "fargoName",
      width: 200,
      ellipsis: true,
      render: (name, record) => (
        <Text style={{ color: record.isFound ? "#000" : "#999" }}>{name}</Text>
      ),
    },
    {
      title: "Fargo ID",
      dataIndex: "fargoId",
      key: "fargoId",
      width: 150,
      align: "center",
      render: (id, record) => (
        <Text code style={{ color: record.isFound ? "#666" : "#999" }}>
          {id}
        </Text>
      ),
    },
    {
      title: "Rating",
      dataIndex: "rating",
      key: "rating",
      width: 120,
      align: "center",
      render: (rating) =>
        rating ? (
          <Tag color="blue" style={{ fontSize: "16px", fontWeight: "bold" }}>
            {rating}
          </Tag>
        ) : (
          <Text type="secondary">-</Text>
        ),
    },
  ];

  return (
    <Modal
      title={
        <Space>
          <SearchOutlined />
          <span>Fargo Rating Search Results</span>
        </Space>
      }
      open={visible}
      onCancel={onCancel}
      width={900}
      footer={[
        <Button key="cancel" onClick={onCancel}>
          Cancel
        </Button>,
        <Button
          key="search"
          icon={<SearchOutlined />}
          onClick={handleSearch}
          loading={isSearching}
        >
          Re-search
        </Button>,
        <Button
          key="apply"
          type="primary"
          onClick={handleApply}
          loading={isApplying}
          disabled={selectedRows.length === 0}
        >
          Apply Selected ({selectedRows.length})
        </Button>,
      ]}
    >
      {/* Loading */}
      {isSearching && (
        <div style={{ textAlign: "center", padding: "60px 0" }}>
          <Spin size="large" tip="Searching Fargo ratings..." />
        </div>
      )}

      {/* Results Table */}
      {!isSearching && (
        <Table
          columns={columns}
          dataSource={searchResults}
          pagination={false}
          scroll={{ y: 450 }}
          size="middle"
          rowClassName={(record) =>
            !record.isFound ? "fargo-not-found-row" : ""
          }
        />
      )}

      <style>{`
        .fargo-not-found-row {
          background-color: #fff1f0 !important;
        }
        .fargo-not-found-row:hover {
          background-color: #ffccc7 !important;
        }
      `}</style>
    </Modal>
  );
};

export default FargoRatingModal;
