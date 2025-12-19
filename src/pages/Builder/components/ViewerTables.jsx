import React, { useState, useEffect, useCallback, useRef } from "react";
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
import tournamentService from "../../../services/tournamentService";
import CountryFlag from "../../../components/common/CountryFlag";
import tournamentHubService from "../../../services/tournamentHubService";
import "./viewerTables.css";

const { Text } = Typography;

const ViewerTables = ({ tournament }) => {
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(false);
  const unsubscribers = useRef([]);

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

  // Fetch tournament tables with active match info
  const fetchTables = useCallback(async () => {
    if (!tournament?.id) return;

    try {
      setLoading(true);

      // Fetch tables
      const tablesData = await tableService.getTables(tournament.id);

      // Fetch bracket to get active matches
      const bracketData = await tournamentService.getBracket(tournament.id);

      // Map active matches to tables
      const tablesWithMatches = tablesData.map((table) => {
        let activeMatch = null;

        // Find InProgress match for this table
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

        return {
          ...table,
          activeMatch,
        };
      });

      console.log("Tables with active matches:", tablesWithMatches);
      setTables(tablesWithMatches || []);
    } catch (error) {
      console.error("Error fetching tables:", error);
      message.error("Failed to load tables");
    } finally {
      setLoading(false);
    }
  }, [tournament?.id]);

  // Initial fetch on mount
  useEffect(() => {
    fetchTables();
  }, [tournament?.id, fetchTables]);

  // Subscribe to SignalR events WITHOUT managing connection lifecycle
  // Connection is managed by parent component (BuilderViewer)
  useEffect(() => {
    if (!tournament?.id) return;

    // Handle match updates from SignalR
    const handleMatchUpdated = (updatedMatch) => {
      console.log("Match updated in ViewerTables:", updatedMatch);
      fetchTables();
    };

    // Handle bracket updates from SignalR
    const handleBracketUpdated = () => {
      console.log("Bracket updated in ViewerTables");
      fetchTables();
    };

    // Subscribe to events only (don't start/stop connection)
    const unsubMatch = tournamentHubService.onMatchUpdated(handleMatchUpdated);
    const unsubBracket =
      tournamentHubService.onBracketUpdated(handleBracketUpdated);

    unsubscribers.current = [unsubMatch, unsubBracket];

    // Cleanup: Only unsubscribe from events, DON'T disconnect
    return () => {
      unsubscribers.current.forEach((unsub) => unsub?.());
      unsubscribers.current = [];
    };
  }, [tournament?.id, fetchTables]);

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
