import React, { useEffect, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import {
  Select,
  Spin,
  Empty,
  Input,
} from "antd";
import {
  SearchOutlined,
} from "@ant-design/icons";
import CountryFlag from "../../../components/common/CountryFlag";
import { tournamentService } from "../../../services";
import tournamentHubService from "../../../services/tournamentHubService";
import { useAuth } from "../../../contexts/AuthContext";
import "../css/matchResults.css";

const { Option } = Select;

const MatchResults = ({ tournament }) => {
  const { token } = useAuth();
  const { id: urlTournamentId } = useParams();
  
  // Get tournamentId from props first, fallback to URL params
  const tournamentId = tournament?.id || (urlTournamentId ? parseInt(urlTournamentId) : null);
  
  // State
  const [allMatches, setAllMatches] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // Filters
  const [filters, setFilters] = useState({
    status: null,
    bracketSide: null,
    roundNo: null,
    search: "",
  });
  
  // Available rounds for filter
  const [availableRounds, setAvailableRounds] = useState([]);

  // Extract all matches from bracket data
  const extractMatchesFromBracket = useCallback((data) => {
    if (!data || !data.stages) return [];
    
    const matches = [];
    const rounds = new Set();
    
    for (const stage of data.stages) {
      for (const bracket of stage.brackets || []) {
        for (const round of bracket.rounds || []) {
          rounds.add(round.roundNo);
          for (const match of round.matches || []) {
            matches.push({
              ...match,
              bracketSide: bracket.bracketSide,
              stageNo: stage.stageNo,
              raceTo: match.raceTo || stage.raceTo,
            });
          }
        }
      }
    }
    
    setAvailableRounds([...rounds].sort((a, b) => a - b));
    return matches;
  }, []);

  // Load bracket data
  const loadBracket = useCallback(async () => {
    if (!tournamentId) return;
    
    try {
      setLoading(true);
      
      const response = await tournamentService.getBracket(tournamentId);
      console.log("Bracket response:", response);
      
      if (response) {
        const extractedMatches = extractMatchesFromBracket(response);
        console.log("Extracted matches:", extractedMatches);
        setAllMatches(extractedMatches);
      } else {
        console.warn("No bracket data received");
        setAllMatches([]);
      }
    } catch (error) {
      console.error("Error loading bracket:", error);
      setAllMatches([]);
    } finally {
      setLoading(false);
    }
  }, [tournamentId, extractMatchesFromBracket]);

  useEffect(() => {
    loadBracket();
  }, [loadBracket]);

  // Setup SignalR connection and listeners
  // IMPORTANT: Setup listeners BEFORE connection starts
  useEffect(() => {
    if (!tournamentId || !token) {
      return;
    }

    let cleanup;

    const setupSignalR = async () => {
      try {
        // Step 1: Start connection
        await tournamentHubService.startConnection(token);

        // Step 2: Join tournament group (AFTER connection starts!)
        const joined = await tournamentHubService.joinTournament(tournamentId);
        if (!joined) {
          return;
        }

        // Step 3: Setup event listeners
        const handleMatchUpdate = (match) => {
          loadBracket();
        };

        const handleTableUpdate = (table) => {
          loadBracket();
        };

        const handleBracketUpdate = (data) => {
          loadBracket();
        };

        // Register listeners
        tournamentHubService.onMatchUpdated(handleMatchUpdate);
        tournamentHubService.onTableUpdated(handleTableUpdate);
        tournamentHubService.onBracketUpdated(handleBracketUpdate);

        // Set cleanup function
        cleanup = () => {
          tournamentHubService.offMatchUpdated(handleMatchUpdate);
          tournamentHubService.offTableUpdated(handleTableUpdate);
          tournamentHubService.offBracketUpdated(handleBracketUpdate);
        };
      } catch (err) {
        console.error("Error setting up SignalR:", err);
      }
    };

    setupSignalR();

    return () => {
      if (cleanup && typeof cleanup === 'function') {
        cleanup();
      }
    }
  }, [tournamentId, token, loadBracket]);

  // Filter handlers
  const handleStatusChange = (value) => {
    setFilters(prev => ({ ...prev, status: value }));
  };

  const handleBracketSideChange = (value) => {
    setFilters(prev => ({ ...prev, bracketSide: value }));
  };

  const handleRoundChange = (value) => {
    setFilters(prev => ({ ...prev, roundNo: value }));
  };

  const handleSearchChange = (e) => {
    setFilters(prev => ({ ...prev, search: e.target.value }));
  };

  // Apply filters to matches
  const getFilteredMatches = useCallback(() => {
    let filtered = [...allMatches];
    
    // Filter by status
    if (filters.status) {
      filtered = filtered.filter(m => m.status === filters.status);
    }
    
    // Filter by bracket side
    if (filters.bracketSide) {
      filtered = filtered.filter(m => m.bracketSide === filters.bracketSide);
    }
    
    // Filter by round
    if (filters.roundNo) {
      filtered = filtered.filter(m => m.roundNo === filters.roundNo);
    }
    
    // Filter by search
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(m => 
        m.player1?.name?.toLowerCase().includes(searchLower) ||
        m.player2?.name?.toLowerCase().includes(searchLower) ||
        m.tableLabel?.toLowerCase().includes(searchLower)
      );
    }
    
    return filtered;
  }, [allMatches, filters]);

  // Group matches by round
  const groupMatchesByRound = useCallback((matches) => {
    const grouped = {};
    
    for (const match of matches) {
      const roundKey = match.roundNo || 0;
      if (!grouped[roundKey]) {
        grouped[roundKey] = {
          roundNo: roundKey,
          raceTo: match.raceTo,
          matches: [],
        };
      }
      grouped[roundKey].matches.push(match);
    }
    
    // Sort by round number
    return Object.values(grouped).sort((a, b) => a.roundNo - b.roundNo);
  }, []);

  const filteredMatches = getFilteredMatches();
  const groupedMatches = groupMatchesByRound(filteredMatches);

  // Render match row
  const renderMatchRow = (match) => {
    const isCompleted = match.status === "Completed";
    const isInProgress = match.status === "InProgress";
    const winner = match.winner;
    const p1IsWinner = winner && winner.tpId === match.player1?.tpId;
    const p2IsWinner = winner && winner.tpId === match.player2?.tpId;

    // Format next match info
    const getNextMatchInfo = () => {
      const parts = [];
      if (match.nextWinnerMatchId) {
        parts.push(`W#${match.nextWinnerMatchId}`);
      }
      if (match.nextLoserMatchId) {
        parts.push(`L#${match.nextLoserMatchId}`);
      }
      return parts.join(" / ");
    };

    return (
      <div 
        key={match.id} 
        className={`match-result-row ${isInProgress ? "match-result-row--live" : ""} ${isCompleted ? "match-result-row--completed" : ""}`}
      >
        {/* Table Number */}
        <div className="match-result-row__table">
          <span className="table-label">{match.tableLabel || "TBD"}</span>
        </div>

        {/* Player 1 */}
        <div className={`match-result-row__player match-result-row__player--left ${p1IsWinner ? "winner" : ""}`}>
          <span className="player-name">{match.player1?.name || "TBD"}</span>
          {match.player1?.country && (
            <CountryFlag countryCode={match.player1.country} size="small" />
          )}
        </div>

        {/* Score Player 1 */}
        <div className={`match-result-row__score ${p1IsWinner ? "score--winner" : ""}`}>
          <span>{match.scoreP1 ?? "-"}</span>
        </div>

        {/* VS */}
        <div className="match-result-row__vs">
          <span>vs</span>
        </div>

        {/* Score Player 2 */}
        <div className={`match-result-row__score ${p2IsWinner ? "score--winner" : ""}`}>
          <span>{match.scoreP2 ?? "-"}</span>
        </div>

        {/* Player 2 */}
        <div className={`match-result-row__player match-result-row__player--right ${p2IsWinner ? "winner" : ""}`}>
          {match.player2?.country && (
            <CountryFlag countryCode={match.player2.country} size="small" />
          )}
          <span className="player-name">{match.player2?.name || "TBD"}</span>
        </div>

        {/* Match Info */}
        <div className="match-result-row__info">
          <div className="match-time">
            {match.scheduledDisplay || ""}
          </div>
          <div className="match-next">
            #{match.positionInRound} / {getNextMatchInfo()}
          </div>
        </div>
      </div>
    );
  };

  // Render round section
  const renderRoundSection = (roundGroup) => {
    return (
      <div key={roundGroup.roundNo} className="round-section">
        <div className="round-header">
          <span className="round-title">ROUND {roundGroup.roundNo} - RACE TO {roundGroup.raceTo || "?"}</span>
        </div>
        <div className="round-matches">
          {roundGroup.matches.map(renderMatchRow)}
        </div>
      </div>
    );
  };

  return (
    <div className="match-results">
      {/* Filters */}
      <div className="match-results__filters">
        <Input
          placeholder="Search player or table..."
          prefix={<SearchOutlined />}
          value={filters.search}
          onChange={handleSearchChange}
          className="search-input"
          allowClear
        />
        
        <Select
          placeholder="Status"
          value={filters.status}
          onChange={handleStatusChange}
          allowClear
          className="filter-select"
        >
          <Option value="NotStarted">Not Started</Option>
          <Option value="InProgress">In Progress</Option>
          <Option value="Completed">Completed</Option>
        </Select>

        <Select
          placeholder="Bracket Side"
          value={filters.bracketSide}
          onChange={handleBracketSideChange}
          allowClear
          className="filter-select"
        >
          <Option value="Winners">Winners Side</Option>
          <Option value="Losers">Losers Side</Option>
          <Option value="Finals">Finals</Option>
        </Select>

        <Select
          placeholder="Round"
          value={filters.roundNo}
          onChange={handleRoundChange}
          allowClear
          className="filter-select"
        >
          {availableRounds.map(r => (
            <Option key={r} value={r}>Round {r}</Option>
          ))}
        </Select>
      </div>

      {/* Statistics Bar */}
      <div className="match-results__stats">
        <div className="stat-item">
          <span className="stat-label">Total</span>
          <span className="stat-value">{allMatches.length}</span>
        </div>
        <div className="stat-item stat-item--live">
          <span className="stat-label">In Progress</span>
          <span className="stat-value">{allMatches.filter(m => m.status === "InProgress").length}</span>
        </div>
        <div className="stat-item stat-item--completed">
          <span className="stat-label">Completed</span>
          <span className="stat-value">{allMatches.filter(m => m.status === "Completed").length}</span>
        </div>
        <div className="stat-item stat-item--pending">
          <span className="stat-label">Not Started</span>
          <span className="stat-value">{allMatches.filter(m => m.status === "NotStarted").length}</span>
        </div>
      </div>

      {/* Match List */}
      <div className="match-results__content">
        {loading ? (
          <div className="matches-loading">
            <Spin size="large" />
            <p>Loading matches...</p>
          </div>
        ) : groupedMatches.length === 0 ? (
          <Empty 
            description="No matches found" 
            className="matches-empty"
          />
        ) : (
          <div className="matches-list">
            {groupedMatches.map(renderRoundSection)}
          </div>
        )}
      </div>
    </div>
  );
};

export default MatchResults;
