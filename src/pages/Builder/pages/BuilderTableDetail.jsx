import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button, Spin, Card, message, Tag, Empty, Space, Typography } from "antd";
import { ArrowLeftOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";
import BuilderSidebar from "../../../components/Sidebar/BuilderSidebar";
import CountryFlag from "../../../components/common/CountryFlag";
import { tableService, tournamentService } from "../../../services";
import liveScoreService from "../../../services/liveScoreService";
import { useTournamentHub } from "../../../hooks/useTournamentHub";
import "../css/builderTableDetail.css";

const { Text } = Typography;

const BuilderTableDetail = () => {
  const { id: tournamentId, tableId } = useParams();
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [table, setTable] = useState(null);
  const [activeMatch, setActiveMatch] = useState(null);
  const [loading, setLoading] = useState(true);

  // Handle match updates from SignalR
  const handleMatchUpdated = useCallback(
    (updatedMatch) => {
      if (activeMatch && updatedMatch.id === activeMatch.id) {
        setActiveMatch((prev) => ({
          ...prev,
          scoreP1: updatedMatch.scoreP1 ?? prev?.scoreP1,
          scoreP2: updatedMatch.scoreP2 ?? prev?.scoreP2,
          status: updatedMatch.status || prev?.status,
        }));
      }
    },
    [activeMatch]
  );

  // Connect to SignalR
  useTournamentHub(tournamentId, token, {
    autoConnect: !!tournamentId,
    onMatchUpdated: handleMatchUpdated,
    onBracketUpdated: () => fetchTableData(),
  });

  // Fetch table data and active match
  const fetchTableData = useCallback(async () => {
    if (!tournamentId || !tableId) return;

    try {
      setLoading(true);

      // Fetch table info
      const tablesData = await tableService.getTables(tournamentId);
      const currentTable = tablesData.find((t) => t.id === parseInt(tableId));

      if (currentTable) {
        setTable(currentTable);
      }

      // Fetch active match for this table
      try {
        const matchData = await liveScoreService.getActiveMatchForTable(
          tournamentId,
          tableId
        );
        setActiveMatch(matchData);
      } catch (error) {
        // No active match - try to find from bracket
        try {
          const bracketData = await tournamentService.getBracket(tournamentId);
          let foundMatch = null;

          if (bracketData?.stages) {
            outerLoop: for (const stage of bracketData.stages) {
              for (const bracket of stage.brackets || []) {
                for (const round of bracket.rounds || []) {
                  for (const match of round.matches || []) {
                    if (
                      match.tableId === parseInt(tableId) &&
                      match.status === "InProgress"
                    ) {
                      foundMatch = match;
                      break outerLoop;
                    }
                  }
                }
              }
            }
          }

          setActiveMatch(foundMatch);
        } catch (err) {
          setActiveMatch(null);
        }
      }
    } catch (error) {
      console.error("Error fetching table:", error);
      message.error("Failed to load table data");
    } finally {
      setLoading(false);
    }
  }, [tournamentId, tableId]);

  // Initial fetch
  useEffect(() => {
    fetchTableData();
  }, [fetchTableData]);

  // Navigate to scoring page
  const handleOpenScoring = () => {
    navigate(`/table-control/${tournamentId}-${tableId}`);
  };

  if (loading) {
    return (
      <div className="builder-table-detail-page">
        <BuilderSidebar tournamentId={tournamentId} activePage="tables" />
        <div className="builder-table-detail-main">
          <div className="loading-container">
            <Spin size="large" />
          </div>
        </div>
      </div>
    );
  }

  if (!table) {
    return (
      <div className="builder-table-detail-page">
        <BuilderSidebar tournamentId={tournamentId} activePage="tables" />
        <div className="builder-table-detail-main">
          <Empty description="Table not found" />
          <Button onClick={() => navigate(`/builder/${tournamentId}/tables`)}>
            Back to Tables
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="builder-table-detail-page">
      <BuilderSidebar tournamentId={tournamentId} activePage="tables" />
      <div className="builder-table-detail-main">
        {/* Header */}
        <div className="table-detail-header">
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate(`/builder/${tournamentId}/tables`)}
            className="back-btn"
          >
            Back
          </Button>
          <h1>{table.label || `Table ${table.id}`}</h1>
        </div>

        {/* Main Content */}
        <div className="table-detail-content">
          {/* Left: Table Summary - WHITE theme */}
          <Card className="table-summary-card">
            <div className="card-header">
              <h2>TABLE SUMMARY</h2>
              <div className="header-actions">
                <Button type="text" icon={<EditOutlined />} />
                <Button type="text" icon={<DeleteOutlined />} danger />
              </div>
            </div>

            <div className="table-icon">
              <div className="pool-ball">
                <span>8</span>
              </div>
            </div>

            <div className="table-info-list">
              <div className="info-row">
                <span className="info-label">Name</span>
                <span className="info-value">{table.label || "-"}</span>
              </div>
              <div className="info-row">
                <span className="info-label">Table ID</span>
                <span className="info-value">(ID: {table.id})</span>
              </div>
              <div className="info-row">
                <span className="info-label">Live stream link</span>
                <span className="info-value">
                  {table.liveStreamUrl ? (
                    <a
                      href={table.liveStreamUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Link
                    </a>
                  ) : (
                    "-"
                  )}
                </span>
              </div>
              <div className="info-row">
                <span className="info-label">Type</span>
                <span className="info-value">{table.manufacturer || "-"}</span>
              </div>
              <div className="info-row">
                <span className="info-label">Table Size</span>
                <span className="info-value">
                  {table.sizeFoot ? `${table.sizeFoot} foot` : "-"}
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="scoring-buttons">
              <Button
                block
                size="large"
                className="scoring-btn primary"
                onClick={handleOpenScoring}
                disabled={!activeMatch}
              >
                Mobile Scoring
              </Button>
              <Button
                block
                size="large"
                className="scoring-btn primary"
                onClick={handleOpenScoring}
                disabled={!activeMatch}
              >
                Tablet Scoring
              </Button>
              <Button block size="large" className="scoring-btn" disabled>
                Shot Clock Admin
              </Button>
            </div>
          </Card>

          {/* Right: Live Scores - Card style like BuilderTables */}
          <div className="live-scores-section">
            <h2>LIVE SCORES</h2>

            {activeMatch ? (
              <Card
                className="live-score-card"
                hoverable
                onClick={handleOpenScoring}
                title={
                  <Space>
                    <span className="detail-table-label">{table.label}</span>
                    <Tag color="blue">IN_PROGRESS</Tag>
                  </Space>
                }
              >
                <div className="detail-table-match-info">
                  <div className="detail-match-players">
                    <div className="detail-player-row">
                      <Space>
                        <CountryFlag
                          countryCode={activeMatch.player1?.country}
                          size="small"
                          showTooltip={false}
                        />
                        <Text strong>
                          {activeMatch.player1?.name || "TBD"} (
                          {activeMatch.player1?.fargoRating || 0})
                        </Text>
                      </Space>
                      <Text className="detail-player-score">
                        {activeMatch.scoreP1 || 0}
                      </Text>
                    </div>
                    <div className="detail-player-row">
                      <Space>
                        <CountryFlag
                          countryCode={activeMatch.player2?.country}
                          size="small"
                          showTooltip={false}
                        />
                        <Text strong>
                          {activeMatch.player2?.name || "TBD"} (
                          {activeMatch.player2?.fargoRating || 0})
                        </Text>
                      </Space>
                      <Text className="detail-player-score">
                        {activeMatch.scoreP2 || 0}
                      </Text>
                    </div>
                  </div>
                </div>
              </Card>
            ) : (
              <Card className="detail-no-match-card">
                <div className="detail-table-empty-state">
                  <Text type="secondary">No active match on this table</Text>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BuilderTableDetail;
