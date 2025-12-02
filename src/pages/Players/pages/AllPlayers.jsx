import React, { useState, useEffect, useCallback } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Input, Table, Spin, Empty, Button, Pagination } from "antd";
import { SearchOutlined, ReloadOutlined, UnorderedListOutlined, AppstoreOutlined } from "@ant-design/icons";
import CountryFlag from "../../../components/common/CountryFlag";
import { playerService } from "../../../services";
import "../css/allPlayers.css";

const AllPlayers = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  
  // States
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [pageIndex, setPageIndex] = useState(parseInt(searchParams.get("page")) || 1);
  const [pageSize] = useState(20);
  const [searchTerm, setSearchTerm] = useState(searchParams.get("search") || "");
  const [searchInput, setSearchInput] = useState(searchParams.get("search") || "");
  const [viewMode, setViewMode] = useState("list"); // 'list' or 'grid'

  // Fetch players - this runs whenever pageIndex or searchTerm changes
  const fetchPlayers = useCallback(async () => {
    try {
      setLoading(true);
      console.log("📍 Fetching players:", { pageIndex, pageSize, searchTerm });
      const response = await playerService.getPlayers({
        pageIndex,
        pageSize,
        searchTerm: searchTerm || undefined,
      });
      
      // Response structure: { items: [...], totalRecords: 467, totalPages: 24, pageIndex: 1, pageSize: 20 }
      const playerList = response.items || [];
      const total = response.totalRecords || response.totalCount || 0;
      
      console.log("✅ Players fetched:", { count: playerList.length, total, response });
      setPlayers(playerList);
      setTotalCount(total);
    } catch (error) {
      console.error("❌ Failed to fetch players:", error);
      setPlayers([]);
      setTotalCount(0);
    } finally {
      setLoading(false);
    }
  }, [pageIndex, pageSize, searchTerm]);

  // Auto-fetch when pageIndex or searchTerm changes
  useEffect(() => {
    fetchPlayers();
  }, [fetchPlayers]);

  // Update URL params
  useEffect(() => {
    const params = new URLSearchParams();
    if (pageIndex > 1) params.set("page", pageIndex);
    if (searchTerm) params.set("search", searchTerm);
    setSearchParams(params);
  }, [pageIndex, searchTerm, setSearchParams]);

  // Handle search - set both searchTerm AND reset pageIndex
  const handleSearch = useCallback(() => {
    setSearchTerm(searchInput);
    setPageIndex(1);
  }, [searchInput]);

  const handleSearchKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  // Handle reset filters
  const handleResetFilters = useCallback(() => {
    setSearchInput("");
    setSearchTerm("");
    setPageIndex(1);
  }, []);

  // Handle player click
  const handlePlayerClick = (player) => {
    navigate(`/players/${player.slug}`);
  };

  // Handle pagination
  const handlePageChange = useCallback((page) => {
    console.log("📄 Page changed to:", page);
    setPageIndex(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Table columns
  const columns = [
    {
      title: "Name",
      key: "name",
      render: (_, record) => (
        <div className="player-name-cell">
          {record.country && (
            <CountryFlag 
              countryCode={record.country} 
              size="small"
              showTooltip={true}
            />
          )}
          <span 
            className="player-name-link"
            onClick={() => handlePlayerClick(record)}
          >
            {record.fullName}
          </span>
        </div>
      ),
      width: "30%",
    },
    {
      title: "Nickname",
      dataIndex: "nickname",
      key: "nickname",
      render: (text) => text || "-",
      width: "20%",
    },
    {
      title: "Country",
      dataIndex: "country",
      key: "country",
      render: (text) => text || "-",
      width: "15%",
    },
    {
      title: "City",
      dataIndex: "city",
      key: "city",
      render: (text) => text || "-",
      width: "20%",
    },
    {
      title: "Skill Level",
      dataIndex: "skillLevel",
      key: "skillLevel",
      render: (text) => text || "-",
      width: "15%",
      align: "center",
    },
  ];

  return (
    <div className="all-players-page">
      <div className="all-players-main">
        {/* Header */}
        <div className="all-players-header">
          <div className="all-players-header-content">
            <h1 className="all-players-title">PLAYERS</h1>
          </div>
        </div>

        {/* Content */}
        <div className="all-players-content">
          {/* Search and Filter Bar */}
          <div className="all-players-toolbar">
            <div className="all-players-search-section">
              <Input
                placeholder="Search players"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyPress={handleSearchKeyPress}
                prefix={<SearchOutlined />}
                className="all-players-search-input"
                allowClear
              />
              <Button 
                type="primary" 
                icon={<SearchOutlined />}
                onClick={handleSearch}
                className="all-players-search-btn"
              />
            </div>
            
            <div className="all-players-filter-section">
              {searchTerm && (
                <Button 
                  icon={<ReloadOutlined />}
                  onClick={handleResetFilters}
                  className="all-players-reset-btn"
                >
                  Reset
                </Button>
              )}
            </div>

            <div className="all-players-view-toggle">
              <Button 
                icon={<UnorderedListOutlined />}
                type={viewMode === "list" ? "primary" : "default"}
                onClick={() => setViewMode("list")}
              />
              <Button 
                icon={<AppstoreOutlined />}
                type={viewMode === "grid" ? "primary" : "default"}
                onClick={() => setViewMode("grid")}
              />
            </div>
          </div>

          {/* Players Table/Grid */}
          {loading ? (
            <div className="all-players-loading">
              <Spin size="large" />
              <p>Loading players...</p>
            </div>
          ) : players.length === 0 ? (
            <div className="all-players-empty">
              <Empty 
                description="No players found"
                image={Empty.PRESENTED_IMAGE_SIMPLE}
              />
            </div>
          ) : viewMode === "list" ? (
            <Table
              dataSource={players}
              columns={columns}
              rowKey="id"
              pagination={{
                current: pageIndex,
                pageSize: pageSize,
                total: totalCount,
                onChange: handlePageChange,
                showSizeChanger: false,
                showTotal: (total, range) => `${range[0]}-${range[1]} of ${total}`,
              }}
              className="all-players-table"
              onRow={(record) => ({
                onClick: () => handlePlayerClick(record),
                style: { cursor: 'pointer' }
              })}
            />
          ) : (
            <>
              <div className="all-players-grid">
                {players.map((player) => (
                  <div 
                    key={player.id} 
                    className="all-players-card"
                    onClick={() => handlePlayerClick(player)}
                  >
                    <div className="all-players-card-avatar">
                      {player.fullName?.charAt(0).toUpperCase() || 'P'}
                    </div>
                    <div className="all-players-card-info">
                      <div className="all-players-card-name-row">
                        {player.country && (
                          <CountryFlag 
                            countryCode={player.country} 
                            size="small"
                            showTooltip={false}
                          />
                        )}
                        <span className="all-players-card-name">{player.fullName}</span>
                      </div>
                      {player.nickname && (
                        <div className="all-players-card-nickname">"{player.nickname}"</div>
                      )}
                      <div className="all-players-card-location">
                        {player.city && player.country ? `${player.city}, ${player.country}` : player.country || "-"}
                      </div>
                      {player.skillLevel && (
                        <div className="all-players-card-skill">
                          Skill Level: <strong>{player.skillLevel}</strong>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              {/* Grid Pagination */}
              <div className="all-players-grid-pagination">
                <Pagination
                  current={pageIndex}
                  pageSize={pageSize}
                  total={totalCount}
                  onChange={handlePageChange}
                  showSizeChanger={false}
                  showTotal={(total, range) => `${range[0]}-${range[1]} of ${total}`}
                />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default AllPlayers;
