import React, { useState, useEffect } from "react";
import { message, Spin, Empty, Tabs } from "antd";
import LiveScoreControl from "./LiveScoreControl";
import tableService from "../../../services/tableService";
import "./viewerTables.css";

const ViewerTables = ({ tournament }) => {
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTableId, setActiveTableId] = useState(null);

  // Fetch tournament tables
  useEffect(() => {
    const fetchTables = async () => {
      if (!tournament?.id) return;

      try {
        setLoading(true);
        const data = await tableService.getTables(tournament.id);
        setTables(data || []);

        // Set first table as active by default
        if (data && data.length > 0) {
          setActiveTableId(data[0].id);
        }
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

  const tabItems = tables.map((table) => ({
    key: table.id.toString(),
    label: table.label || `Table ${table.id}`,
    children: <LiveScoreControl tournamentId={tournament?.id} table={table} />,
  }));

  return (
    <div className="viewer-tables">
      <div className="viewer-tables__header">
        <h2>Tables ({tables.length})</h2>
      </div>
      <div className="viewer-tables__content">
        <Tabs
          activeKey={activeTableId?.toString()}
          onChange={(key) => setActiveTableId(parseInt(key))}
          items={tabItems}
          tabPosition="top"
          size="small"
        />
      </div>
    </div>
  );
};

export default ViewerTables;
