import React from "react";
import CountryFlag from "../../../components/common/CountryFlag";
import "../css/liveScores.css";

const LiveScores = ({ tournament }) => {
  // Mock data - sẽ thay bằng API thực tế
  const matches = tournament?.matches || [
    {
      id: 1,
      tableId: "TTV",
      raceTo: 9,
      status: "tv", // "tv" | "pending" | "live" | "finished"
      player1: { name: "Ruslan Chinakhov", country: "RU", score: null },
      player2: { name: "Robbie Capito", country: "HK", score: null },
      matchNumber: 1,
      elapsedMinutes: 0,
      progress: 0
    },
    {
      id: 2,
      tableId: "T1",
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
      raceTo: 9,
      status: "live",
      player1: { name: "Tobias Bongers", country: "DE", score: 2 },
      player2: { name: "Walter Laikre", country: "SE", score: 6 },
      matchNumber: 8,
      elapsedMinutes: 30,
      progress: 44
    }
  ];

  // Format time display
  const formatElapsedTime = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours} hrs ${mins} min`;
  };

  return (
    <div className="live-scores-wrapper">
      <div className="live-scores-grid">
        {matches.map((match) => (
          <section key={match.id}>
            <p className="race-label">Race to {match.raceTo}</p>
            <article 
              className={`score-card status--${match.status}`}
              aria-label={`${match.player1.name} vs ${match.player2.name}`}
            >
              {/* Table ID Pill */}
              <div className="table-pill">
                <div className="pill-content">{match.tableId}</div>
              </div>

              {/* Players */}
              <div className="card-body">
                {/* Player 1 */}
                <div className="player-row">
                  <CountryFlag 
                    countryCode={match.player1.country}
                    size="small"
                    showTooltip={false}
                    style={{ width: '20px', height: '20px', borderRadius: '50%' }}
                  />
                  <span className={`player-name ${match.player1.score !== null && match.player1.score < match.player2.score ? 'player-name--muted' : ''}`}>
                    {match.player1.name}
                  </span>
                </div>

                {/* Player 2 */}
                <div className="player-row">
                  <CountryFlag 
                    countryCode={match.player2.country}
                    size="small"
                    showTooltip={false}
                    style={{ width: '20px', height: '20px', borderRadius: '50%' }}
                  />
                  <span className={`player-name ${match.player2.score !== null && match.player2.score < match.player1.score ? 'player-name--muted' : ''}`}>
                    {match.player2.name}
                  </span>
                </div>
              </div>

              {/* Scores */}
              <div className="score-column">
                <div className={`score-num ${match.player1.score !== null && match.player1.score > match.player2.score ? 'win' : ''}`}>
                  {match.player1.score !== null ? match.player1.score : ' '}
                </div>
                <div className={`score-num ${match.player2.score !== null && match.player2.score > match.player1.score ? 'win' : ''}`}>
                  {match.player2.score !== null ? match.player2.score : ' '}
                </div>
              </div>
            </article>

            {/* Progress Bar Section */}
            <div className="match-progress">
              <div className="progress-bar-container">
                <div 
                  className="progress-bar-fill" 
                  style={{ width: `${match.progress}%` }}
                ></div>
                <span className="progress-percentage">{match.progress}%</span>
              </div>
              <div className="match-info">
                <span className="match-label">Match {match.matchNumber}</span>
                <span className="match-time">
                  <svg 
                    width="14" 
                    height="14" 
                    viewBox="0 0 24 24" 
                    fill="none" 
                    stroke="currentColor" 
                    strokeWidth="2"
                    style={{ marginRight: '4px', verticalAlign: 'middle' }}
                  >
                    <circle cx="12" cy="12" r="10"></circle>
                    <polyline points="12 6 12 12 16 14"></polyline>
                  </svg>
                  {formatElapsedTime(match.elapsedMinutes)}
                </span>
              </div>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
};

export default LiveScores;
