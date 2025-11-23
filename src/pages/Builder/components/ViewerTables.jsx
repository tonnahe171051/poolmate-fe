import React, { useState, useEffect } from "react";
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
} from "antd";
import {
  LinkOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  PlayCircleOutlined,
} from "@ant-design/icons";
import tableService from "../../../services/tableService";
import CountryFlag from "../../../components/common/CountryFlag";
import "./viewerTables.css";

const { Text } = Typography;

const ViewerTables = ({ tournament }) => {
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(false);

  // Copy table control link to clipboard
  const handleCopyLink = (tableId) => {
    const link = `${window.location.origin}/table-control/${tournament?.id}-${tableId}`;
    navigator.clipboard.writeText(link).then(
      () => {
        message.success("Link copied to clipboard!");
      },
      (err) => {
        message.error("Failed to copy link");
        console.error("Could not copy text: ", err);
      }
    );
  };

  // Get status display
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
    } else {
      return (
        <Tag icon={<ClockCircleOutlined />} color="warning">
          Pending
        </Tag>
      );
    }
  };

  // Fetch tournament tables
  useEffect(() => {
    const fetchTables = async () => {
      if (!tournament?.id) return;

      try {
        setLoading(true);
        const data = await tableService.getTables(tournament.id);
        setTables(data || []);
      } catch (error) {
        console.error("Error fetching tables:", error);
        message.error("Failed to load tables");
      } finally {
        setLoading(false);
      }
    };

    fetchTables();
  }, [tournament?.id]);

  if (loading) {
    return (
      <div className="viewer-tables">
        <div className="viewer-tables__header">
          <h2>Tables</h2>
        </div>
        <div
          className="viewer-tables__content"
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            padding: 40,
          }}
        >
          <Spin size="large" />
        </div>
      </div>
    );
  }

  if (!tables || tables.length === 0) {
    return (
      <div className="viewer-tables">
        <div className="viewer-tables__header">
          <h2>Tables (0)</h2>
        </div>
        <div className="viewer-tables__content">
          <Empty description="No tables available" />
        </div>
      </div>
    );
  }

  return (
    <div className="viewer-tables">
      <div className="viewer-tables__header">
        <h2>Tables ({tables.length})</h2>
      </div>
      <div className="viewer-tables__content">
        <div className="tables-grid">
          {tables.map((table) => (
            <Card
              key={table.id}
              className="table-card"
              hoverable
              title={
                <Space>
                  <span className="table-label">
                    {table.label || `Table ${table.id}`}
                  </span>
                  {getStatusTag(table)}
                </Space>
              }
              extra={
                <Tooltip title="Copy control link">
                  <Button
                    type="text"
                    icon={<LinkOutlined />}
                    onClick={() => handleCopyLink(table.id)}
                  />
                </Tooltip>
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
                  <div className="match-meta">
                    <Text type="secondary">
                      Match #{table.activeMatch.matchNumber}
                    </Text>
                    <Text type="secondary">
                      Race to {table.activeMatch.raceTo || 9}
                    </Text>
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
      </div>
    </div>
  );
};

export default ViewerTables;
