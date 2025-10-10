import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Card,
  Tag,
  Button,
  Pagination,
  Empty,
  Spin,
  Alert,
  Select,
  Input,
} from "antd";
import {
  EnvironmentOutlined,
  CalendarOutlined,
  TrophyOutlined,
  DollarOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import Masonry from "react-masonry-css";
import "../css/tournamentList.css";
import tournamentService from "../../../services/tournamentService";
import {
  formatDate,
  formatCurrency,
  getGameTypeLabel,
  getGameTypeColor,
} from "../../../utils/format/format";

const { Option } = Select;

const TournamentList = () => {
  const navigate = useNavigate();
  const [tournaments, setTournaments] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedGameType, setSelectedGameType] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState(null);
  const [selectedPageSize, setSelectedPageSize] = useState(10);
  const [searchText, setSearchText] = useState("");
  const [debouncedSearchText, setDebouncedSearchText] = useState("");

  const breakpointColumnsObj = {
    default: 4,
    1400: 4,
    1200: 3,
    992: 3,
    768: 2,
    576: 1,
  };

  const gameTypes = [
    { value: null, label: "All Games" },
    { value: "EightBall", label: "8-Ball" },
    { value: "NineBall", label: "9-Ball" },
    { value: "TenBall", label: "10-Ball" },
  ];

  const statusOptions = [
    { value: null, label: "All Statuses" },
    { value: "Upcoming", label: "Upcoming" },
    { value: "InProgress", label: "In Progress" },
    { value: "Completed", label: "Completed" },
  ];

  const pageSizeOptions = [
    { value: 5, label: "5" },
    { value: 10, label: "10" },
    { value: 20, label: "20" },
    { value: 50, label: "50" },
  ];

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchText(searchText);
    }, 500);
    return () => {
      clearTimeout(timer);
    };
  }, [searchText]);

  useEffect(() => {
    const fetchTournaments = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await tournamentService.getTournaments(
          debouncedSearchText,
          selectedStatus,
          selectedGameType,
          currentPage,
          selectedPageSize
        );
        setTournaments(data);
      } catch (error) {
        setError("Failed to load tournaments.");
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchTournaments();
  }, [
    currentPage,
    selectedGameType,
    selectedPageSize,
    selectedStatus,
    debouncedSearchText,
  ]);

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const handleGameTypeChange = (value) => {
    setSelectedGameType(value);
    setCurrentPage(1);
  };

  const handleStatusChange = (value) => {
    setSelectedStatus(value);
    setCurrentPage(1);
  };

  const handlePageSizeChange = (value) => {
    setSelectedPageSize(value);
    setCurrentPage(1);
  };

  const handleSearchChange = (e) => {
    setSearchText(e.target.value);
    setCurrentPage(1); 
  };

  const handleClearFilters = () => {
    setSearchText("");
    setDebouncedSearchText("");
    setSelectedGameType(null);
    setSelectedStatus(null);
    setCurrentPage(1);
  };

  const handleViewDetails = (tournamentId) => {
    navigate(`/tournaments/view/${tournamentId}`);
  };

  const getTournamentImage = (tournament) => {
    return (
      tournament.flyerUrl ||
      tournamentService.getDefaultImage(tournament.gameType)
    );
  };

  if (loading) {
    return (
      <div className="loading-container">
        <Spin size="large" />
      </div>
    );
  }

  if (error) {
    return <Alert message="Error" description={error} type="error" showIcon />;
  }

  return (
    <>
      <div className="tournament-banner">
        <div className="tournament-banner__content">
          <h1 className="tournament-banner__title">TOURNAMENTS</h1>
        </div>
      </div>
      <div className="tournament-list">
        {/* Search and Filters Bar */}
        <div className="tournament-list__search-bar">
          <div className="tournament-list__search-left">
            {/* Search Input */}
            <Input
              placeholder="Search tournaments"
              prefix={<SearchOutlined />}
              value={searchText}
              onChange={handleSearchChange}
              className="tournament-search-input"
              allowClear
            />

            {/* Game Type Filter */}
            <Select
              value={selectedGameType}
              onChange={handleGameTypeChange}
              className="tournament-filter-select"
              placeholder="All Games"
            >
              {gameTypes.map((type) => (
                <Option key={type.value || "all"} value={type.value}>
                  {type.label}
                </Option>
              ))}
            </Select>


            <Select
              value={selectedStatus}
              onChange={handleStatusChange}
              className="tournament-filter-select"
              placeholder="All Statuses"
            >
              {statusOptions.map((status) => (
                <Option key={status.value || "all"} value={status.value}>
                  {status.label}
                </Option>
              ))}
            </Select>

            <Button onClick={handleClearFilters} className="clear-filters-btn">
              Clear Filters
            </Button>
          </div>

          <div className="tournament-list__search-right">
            <span className="filter-label">Show:</span>
            <Select
              value={selectedPageSize}
              onChange={handlePageSizeChange}
              style={{ width: 75 }}
            >
              {pageSizeOptions.map((option) => (
                <Option key={option.value} value={option.value}>
                  {option.label}
                </Option>
              ))}
            </Select>
          </div>
        </div>

        {tournaments && (
          <div className="tournament-list__count">
            Showing tournaments {(currentPage - 1) * selectedPageSize + 1}-
            {Math.min(currentPage * selectedPageSize, tournaments.totalRecords)}{" "}
            of {tournaments.totalRecords} Found
          </div>
        )}

        {!tournaments || tournaments.items.length === 0 ? (
          <Empty description="No tournaments found" />
        ) : (
          <>
            <Masonry
              breakpointCols={breakpointColumnsObj}
              className="tournament-masonry-grid"
              columnClassName="tournament-masonry-grid_column"
            >
              {tournaments.items.map((tournament) => (
                <Card
                  key={tournament.id}
                  hoverable
                  className="tournament-card"
                  cover={
                    <img
                      alt={tournament.name}
                      src={getTournamentImage(tournament)}
                      className="tournament-card__image"
                      onError={(e) => {
                        e.target.src = tournamentService.getDefaultImage(
                          tournament.gameType
                        );
                      }}
                    />
                  }
                >
                  <div className="tournament-card__content">
                    <Tag
                      color={getGameTypeColor(tournament.gameType)}
                      className="tournament-card__tag"
                    >
                      {getGameTypeLabel(tournament.gameType)}
                    </Tag>
                    <h3 className="tournament-card__title">
                      {tournament.name}
                    </h3>
                    {tournament.description && (
                      <p className="tournament-card__description">
                        {tournament.description}
                      </p>
                    )}
                    <div className="tournament-card__info">
                      <div className="info-item">
                        <CalendarOutlined />
                        <span>{formatDate(tournament.startUtc)}</span>
                      </div>
                      <div className="info-item">
                        <EnvironmentOutlined />
                        <span>{tournament.venue?.name || "N/A"}</span>
                      </div>
                      <div className="info-item">
                        <TrophyOutlined />
                        <span>{tournament.bracketSizeEstimate} Players</span>
                      </div>
                      <div className="info-item">
                        <DollarOutlined />
                        <span>{formatCurrency(tournament.entryFee)}</span>
                      </div>
                    </div>
                    <div className="tournament-card__footer">
                      <span className="race-to">
                        Race to {tournament.winnersRaceTo}
                      </span>
                      <Button 
                        type="primary" 
                        size="small"
                        onClick={() => handleViewDetails(tournament.id)}
                      >
                        View Details
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </Masonry>

            <div className="tournament-list__pagination">
              <Pagination
                current={currentPage}
                total={tournaments.totalRecords}
                pageSize={selectedPageSize}
                onChange={handlePageChange}
                showSizeChanger={false}
              />
            </div>
          </>
        )}
      </div>
    </>
  );
};

export default TournamentList;
