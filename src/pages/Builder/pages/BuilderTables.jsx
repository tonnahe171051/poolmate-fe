import React, { useState } from "react";
import { useParams } from "react-router-dom";
import { Modal, Button, message, Popconfirm } from "antd";
import { EditOutlined, DeleteOutlined } from "@ant-design/icons";
import CountryFlag from "../../../components/common/CountryFlag";
import BuilderSidebar from "../../../components/Sidebar/BuilderSidebar";
import "../css/builderTables.css";

const BuilderTables = () => {
  const { id: tournamentId } = useParams();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingTable, setEditingTable] = useState(null);
  const [editModalVisible, setEditModalVisible] = useState(false);

  // Form state for edit modal
  const [formData, setFormData] = useState({
    label: "",
    size: "",
    manufacture: "",
    status: "OPEN",
    isLiveStreaming: false,
    isFeatured: false,
  });

  // Mock data giống LiveScores - fix cứng giao diện
  const tables = [
    {
      id: 1,
      tableId: "TTV",
      label: "TTV",
      size: "9 foot",
      manufacture: "Diamond",
      raceTo: 9,
      status: "tv",
      player1: { name: "Ruslan Chinakhov", country: "RU", score: null },
      player2: { name: "Robbie Capito", country: "HK", score: null },
      matchNumber: 1,
      elapsedMinutes: 0,
      progress: 0
    },
    {
      id: 2,
      tableId: "T1",
      label: "T1",
      size: "9 foot",
      manufacture: "Diamond",
      raceTo: 8,
      status: "pending",
      player1: { name: "Michael Baoanan", country: "PH", score: null },
      player2: { name: "Pham Van Hoang", country: "VN", score: null },
      matchNumber: 2,
      elapsedMinutes: 0,
      progress: 0
    },
    {
      id: 3,
      tableId: "T2",
      label: "T2",
      size: "9 foot",
      manufacture: "Diamond",
      raceTo: 9,
      status: "live",
      player1: { name: "Albert Januarta", country: "ID", score: 6 },
      player2: { name: "Salvador Garcia", country: "ES", score: 2 },
      matchNumber: 3,
      elapsedMinutes: 22,
      progress: 33
    },
    {
      id: 4,
      tableId: "T3",
      label: "T3",
      size: "8 foot",
      manufacture: "Diamond",
      raceTo: 9,
      status: "live",
      player1: { name: "Nguyen Quang Hai", country: "VN", score: 2 },
      player2: { name: "Nguyen Hoang Phuc", country: "VN", score: 7 },
      matchNumber: 4,
      elapsedMinutes: 45,
      progress: 67
    },
    {
      id: 5,
      tableId: "T4",
      label: "T4",
      size: "9 foot",
      manufacture: "Diamond",
      raceTo: 9,
      status: "live",
      player1: { name: "Zhu Xihe", country: "CN", score: 4 },
      player2: { name: "James Aranas", country: "PH", score: 6 },
      matchNumber: 5,
      elapsedMinutes: 38,
      progress: 55
    },
    {
      id: 6,
      tableId: "T5",
      label: "T5",
      size: "9 foot",
      manufacture: "Brunswick",
      raceTo: 9,
      status: "live",
      player1: { name: "Paul John Ortega", country: "PH", score: 5 },
      player2: { name: "Liu Chien Hung", country: "TW", score: 0 },
      matchNumber: 6,
      elapsedMinutes: 15,
      progress: 28
    },
    {
      id: 7,
      tableId: "T6",
      label: "T6",
      size: "9 foot",
      manufacture: "Diamond",
      raceTo: 9,
      status: "finished",
      player1: { name: "Nicholas Tan", country: "SG", score: 9 },
      player2: { name: "Chang Yi", country: "TW", score: 6 },
      matchNumber: 7,
      elapsedMinutes: 62,
      progress: 100
    },
    {
      id: 8,
      tableId: "T7",
      label: "T7",
      size: "9 foot",
      manufacture: "Diamond",
      raceTo: 9,
      status: "live",
      player1: { name: "Tobias Bongers", country: "DE", score: 2 },
      player2: { name: "Walter Laikre", country: "SE", score: 6 },
      matchNumber: 8,
      elapsedMinutes: 30,
      progress: 44
    }
  ];

  const handleEdit = (table) => {
    setEditingTable(table);
    setFormData({
      label: table.label || "",
      size: table.size || "",
      manufacture: table.manufacture || "",
      status: table.status === "live" || table.status === "tv" ? "IN_USE" : "OPEN",
      isLiveStreaming: table.status === "tv",
      isFeatured: false,
    });
    setEditModalVisible(true);
  };

  const handleDelete = async (tableId) => {
    try {
      // Mock delete - tạm thời chỉ show message
      message.success("Table deleted successfully (mock)");
    } catch (error) {
      console.error("Error deleting table:", error);
      message.error("Failed to delete table");
    }
  };

  const handleModalCancel = () => {
    setEditModalVisible(false);
    setEditingTable(null);
    setFormData({
      label: "",
      size: "",
      manufacture: "",
      status: "OPEN",
      isLiveStreaming: false,
      isFeatured: false,
    });
  };

  const handleModalSubmit = async () => {
    try {
      if (!formData.label || !formData.size || !formData.manufacture) {
        message.error("Please fill in all required fields");
        return;
      }

      // Mock update - tạm thời chỉ show message
      message.success("Table updated successfully (mock)");
      setEditModalVisible(false);
      setEditingTable(null);
    } catch (error) {
      console.error("Error updating table:", error);
      message.error("Failed to update table");
    }
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const formatElapsedTime = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours} hrs ${mins} min`;
  };

  return (
    <>
      <BuilderSidebar tournamentId={tournamentId} activePage="tables" />
      <div
        className="builder-tables-wrapper"
        style={{ marginLeft: "80px", paddingTop: "104px" }}
      >
        {/* Live Scores Grid giống y hệt */}
        <div className="live-scores-grid">
          {tables.map((table) => (
            <section key={table.id}>
              <p className="race-label">Race to {table.raceTo}</p>
              <article
                className={`score-card status--${table.status}`}
                aria-label={`${table.player1.name} vs ${table.player2.name}`}
              >
                {/* Table ID Pill */}
                <div className="table-pill">
                  <div className="pill-content">{table.tableId}</div>
                </div>

                {/* Players */}
                <div className="card-body">
                  {/* Player 1 */}
                  <div className="player-row">
                    <CountryFlag
                      countryCode={table.player1.country}
                      size="small"
                      showTooltip={false}
                      style={{ width: '20px', height: '20px', borderRadius: '50%' }}
                    />
                    <span
                      className={`player-name ${
                        table.player1.score !== null &&
                        table.player1.score < table.player2.score
                          ? "player-name--muted"
                          : ""
                      }`}
                    >
                      {table.player1.name}
                    </span>
                  </div>

                  {/* Player 2 */}
                  <div className="player-row">
                    <CountryFlag
                      countryCode={table.player2.country}
                      size="small"
                      showTooltip={false}
                      style={{ width: '20px', height: '20px', borderRadius: '50%' }}
                    />
                    <span
                      className={`player-name ${
                        table.player2.score !== null &&
                        table.player2.score < table.player1.score
                          ? "player-name--muted"
                          : ""
                      }`}
                    >
                      {table.player2.name}
                    </span>
                  </div>
                </div>

                {/* Scores hoặc Action Buttons */}
                <div className="score-column">
                  {table.status === "live" ||
                  table.status === "tv" ||
                  table.status === "finished" ? (
                    <>
                      <div
                        className={`score-num ${
                          table.player1.score !== null &&
                          table.player1.score > table.player2.score
                            ? "win"
                            : ""
                        }`}
                      >
                        {table.player1.score !== null ? table.player1.score : " "}
                      </div>
                      <div
                        className={`score-num ${
                          table.player2.score !== null &&
                          table.player2.score > table.player1.score
                            ? "win"
                            : ""
                        }`}
                      >
                        {table.player2.score !== null ? table.player2.score : " "}
                      </div>
                    </>
                  ) : (
                    // Pending tables - show Edit/Delete buttons
                    <div className="action-buttons">
                      <Button
                        type="text"
                        icon={<EditOutlined />}
                        onClick={() => handleEdit(table)}
                        className="action-btn action-btn--edit"
                        title="Edit Table"
                      />
                      <Popconfirm
                        title="Delete this table?"
                        description="This action cannot be undone."
                        onConfirm={() => handleDelete(table.id)}
                        okText="Delete"
                        cancelText="Cancel"
                        okButtonProps={{ danger: true }}
                      >
                        <Button
                          type="text"
                          icon={<DeleteOutlined />}
                          className="action-btn action-btn--delete"
                          title="Delete Table"
                        />
                      </Popconfirm>
                    </div>
                  )}
                </div>
              </article>

              {/* Progress Bar Section */}
              <div className="match-progress">
                <div className="progress-bar-container">
                  <div
                    className="progress-bar-fill"
                    style={{ width: `${table.progress}%` }}
                  ></div>
                  <span className="progress-percentage">{table.progress}%</span>
                </div>
                <div className="match-info">
                  <span className="match-label">Match {table.matchNumber}</span>
                  <span className="match-time">
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      style={{ marginRight: "4px", verticalAlign: "middle" }}
                    >
                      <circle cx="12" cy="12" r="10"></circle>
                      <polyline points="12 6 12 12 16 14"></polyline>
                    </svg>
                    {formatElapsedTime(table.elapsedMinutes)}
                  </span>
                </div>
              </div>
            </section>
          ))}
        </div>
      </div>

      {/* Edit Table Modal */}
      <Modal
        title="Edit Table"
        open={editModalVisible}
        onCancel={handleModalCancel}
        footer={[
          <Button key="cancel" onClick={handleModalCancel}>
            Cancel
          </Button>,
          <Button
            key="submit"
            type="primary"
            onClick={handleModalSubmit}
            style={{ backgroundColor: "#E5B300", borderColor: "#E5B300" }}
          >
            Update
          </Button>,
        ]}
        width={720}
        className="edit-table-modal"
      >
        <div className="edit-table-form">
          {/* Label */}
          <div className="form-group">
            <label className="form-label">
              Label <span className="required">*</span>
            </label>
            <input
              type="text"
              className="form-input"
              value={formData.label}
              onChange={(e) => handleInputChange("label", e.target.value)}
              placeholder="Table 1"
            />
          </div>

          {/* Size and Manufacture */}
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">
                Size <span className="required">*</span>
              </label>
              <select
                className="form-select"
                value={formData.size}
                onChange={(e) => handleInputChange("size", e.target.value)}
              >
                <option value="">Select size</option>
                <option value="6.5 foot">6.5 foot</option>
                <option value="7 foot">7 foot</option>
                <option value="8 foot">8 foot</option>
                <option value="9 foot">9 foot</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">
                Manufacture <span className="required">*</span>
              </label>
              <select
                className="form-select"
                value={formData.manufacture}
                onChange={(e) =>
                  handleInputChange("manufacture", e.target.value)
                }
              >
                <option value="">Select manufacture</option>
                <option value="Diamond">Diamond</option>
                <option value="Brunswick">Brunswick</option>
                <option value="Olhausen">Olhausen</option>
                <option value="Valley">Valley</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          {/* Status */}
          <div className="form-group">
            <label className="form-label">Status</label>
            <select
              className="form-select"
              value={formData.status}
              onChange={(e) => handleInputChange("status", e.target.value)}
            >
              <option value="OPEN">Open</option>
              <option value="IN_USE">In Use</option>
            </select>
          </div>

          {/* Checkboxes */}
          <div className="form-checkboxes">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={formData.isLiveStreaming}
                onChange={(e) =>
                  handleInputChange("isLiveStreaming", e.target.checked)
                }
              />
              <span>Live Streaming Table</span>
            </label>

            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={formData.isFeatured}
                onChange={(e) =>
                  handleInputChange("isFeatured", e.target.checked)
                }
              />
              <span>Featured Table</span>
            </label>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default BuilderTables;
