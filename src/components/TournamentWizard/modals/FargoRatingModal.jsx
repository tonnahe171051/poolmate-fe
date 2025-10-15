import React, { useState, useEffect } from "react";
import {
  Modal,
  Table,
  Button,
  Checkbox,
  Alert,
  Spin,
  Tag,
  Space,
  Typography,
} from "antd";
import {
  SearchOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
} from "@ant-design/icons";
import fargoService from "../../../services/fargoService";

const { Text } = Typography;

const FargoRatingModal = ({ visible, onCancel, onApply, players }) => {
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isApplying, setIsApplying] = useState(false);
  const [selectedRows, setSelectedRows] = useState([]);

  // Auto-search when modal opens
  useEffect(() => {
    if (visible && players.length > 0) {
      handleSearch();
    }
  }, [visible, players]);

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
        location: result.fargoResult?.location || "N/A",
        rating: result.fargoResult?.rating || null,
        robustness: result.fargoResult?.robustness || "N/A",
        effectiveRating: result.fargoResult?.effectiveRating || "N/A",
        isFound: result.isFound,
        apply: result.isFound, // Auto-select found players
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

  const handleApply = async () => {
    if (selectedRows.length === 0) {
      Modal.warning({
        title: "No Selection",
        content: "Please select at least one player to apply ratings.",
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

      const result = await fargoService.applyFargoRatings(applyRequests);

      Modal.success({
        title: "Success",
        content: `Successfully applied Fargo ratings to ${result.updatedCount} player(s).`,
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
      width: 60,
      align: "center",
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
      title: "Original Name",
      dataIndex: "originalName",
      key: "originalName",
      width: 150,
    },
    {
      title: "Status",
      dataIndex: "isFound",
      key: "isFound",
      width: 100,
      align: "center",
      render: (isFound) =>
        isFound ? (
          <Tag color="success" icon={<CheckCircleOutlined />}>
            Found
          </Tag>
        ) : (
          <Tag color="error" icon={<CloseCircleOutlined />}>
            Not Found
          </Tag>
        ),
    },
    {
      title: "Fargo Name",
      dataIndex: "fargoName",
      key: "fargoName",
      width: 150,
    },
    {
      title: "Location",
      dataIndex: "location",
      key: "location",
      width: 120,
    },
    {
      title: "Rating",
      dataIndex: "rating",
      key: "rating",
      width: 80,
      align: "center",
      render: (rating) =>
        rating ? (
          <Text strong style={{ color: "#1890ff" }}>
            {rating}
          </Text>
        ) : (
          "-"
        ),
    },
    {
      title: "Robustness",
      dataIndex: "robustness",
      key: "robustness",
      width: 100,
      align: "center",
    },
    {
      title: "Effective Rating",
      dataIndex: "effectiveRating",
      key: "effectiveRating",
      width: 120,
      align: "center",
    },
  ];

  const foundCount = searchResults.filter((r) => r.isFound).length;
  const notFoundCount = searchResults.length - foundCount;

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
      width={1200}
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
      {/* Summary */}
      {!isSearching && searchResults.length > 0 && (
        <Alert
          message={
            <Space size="large">
              <span>
                <Text strong>Total:</Text> {searchResults.length}
              </span>
              <span>
                <Text strong style={{ color: "#52c41a" }}>
                  Found:
                </Text>{" "}
                {foundCount}
              </span>
              <span>
                <Text strong style={{ color: "#ff4d4f" }}>
                  Not Found:
                </Text>{" "}
                {notFoundCount}
              </span>
              <span>
                <Text strong style={{ color: "#1890ff" }}>
                  Selected:
                </Text>{" "}
                {selectedRows.length}
              </span>
            </Space>
          }
          type="info"
          style={{ marginBottom: 16 }}
        />
      )}

      {/* Loading */}
      {isSearching && (
        <div style={{ textAlign: "center", padding: "40px 0" }}>
          <Spin size="large" tip="Searching Fargo ratings..." />
        </div>
      )}

      {/* Results Table */}
      {!isSearching && (
        <Table
          columns={columns}
          dataSource={searchResults}
          pagination={false}
          scroll={{ y: 400 }}
          size="small"
          rowClassName={(record) =>
            !record.isFound ? "fargo-not-found-row" : ""
          }
        />
      )}

      {/* Instructions */}
      <Alert
        message="Instructions"
        description={
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            <li>
              Green "Found" tags indicate successful matches from Fargo database
            </li>
            <li>Red "Not Found" tags indicate no match found</li>
            <li>Select players by checking the boxes to apply their ratings</li>
            <li>Click "Apply Selected" to update skill levels and seeding</li>
          </ul>
        }
        type="warning"
        style={{ marginTop: 16 }}
      />

      <style jsx>{`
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
