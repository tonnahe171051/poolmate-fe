import React, { useEffect, useState } from "react";
import {
  Card,
  Tag,
  Button,
  Pagination,
  Empty,
  Spin,
  Alert,
  Select,
} from "antd";
import {
  EnvironmentOutlined,
  CalendarOutlined,
  TrophyOutlined,
  DollarOutlined,
  FilterOutlined,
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
  const [tournaments, setTournaments] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedGameType, setSelectedGameType] = useState(null);
  const [selectedPageSize, setSelectedPageSize] = useState(10);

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

  const pageSizeOptions = [
    { value: 5, label: "5" },
    { value: 10, label: "10" },
    { value: 20, label: "20" },
    { value: 50, label: "50" },
  ];

  useEffect(() => {
    const fetchTournaments = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await tournamentService.getTournaments(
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
  }, [currentPage, selectedGameType, selectedPageSize]);

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const handleGameTypeChange = (value) => {
    setSelectedGameType(value);
    setCurrentPage(1);
  };

  const handlePageSizeChange = (value) => {
    setSelectedPageSize(value);
    setCurrentPage(1);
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
    <div className="tournament-list">
      <div className="tournament-list__header">
        <div className="tournament-list__header-left">
          <h2>All Tournaments</h2>
          {tournaments && (
            <p className="tournament-list__count">
              Showing {tournaments.items.length} of {tournaments.totalRecords}{" "}
              tournaments
            </p>
          )}
        </div>

        <div className="tournament-list__filters">
          <div className="tournament-list__filter-item">
            <FilterOutlined style={{ marginRight: 8, color: "#6b7280" }} />
            <Select
              value={selectedGameType}
              onChange={handleGameTypeChange}
              style={{ width: 180 }}
              placeholder="Filter by game type"
            >
              {gameTypes.map((type) => (
                <Option key={type.value || "all"} value={type.value}>
                  {type.label}
                </Option>
              ))}
            </Select>
          </div>

          <div className="tournament-list__filter-item">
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
      </div>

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
                  <h3 className="tournament-card__title">{tournament.name}</h3>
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
                    <Button type="primary" size="small">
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
  );
};

export default TournamentList;
