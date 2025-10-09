import React from "react";
import ReactCountryFlag from "react-country-flag";
import "../css/liveScores.css";

const LiveScores = () => {
  // Mock data - sẽ thay bằng API thực tế
  const matches = [
    {
      id: 1,
      tableId: "TTV",
      raceTo: 9,
      status: "pending", // "pending" | "live" | "finished"
      player1: { name: "Ruslan Chinakhov", country: "RU", score: null },
      player2: { name: "Robbie Capito", country: "HK", score: null }
    },
    {
      id: 2,
      tableId: "T1",
      raceTo: 8,
      status: "pending",
      player1: { name: "Michael Baoanan", country: "PH", score: null },
      player2: { name: "Pham Van Hoang", country: "VN", score: null }
    },
    {
      id: 3,
      tableId: "T2",
      raceTo: 9,
      status: "live",
      player1: { name: "Albert Januarta", country: "ID", score: 6 },
      player2: { name: "Salvador Garcia", country: "ES", score: 2 }
    },
    {
      id: 4,
      tableId: "T3",
      raceTo: 9,
      status: "live",
      player1: { name: "Nguyen Quang Hai", country: "VN", score: 2 },
      player2: { name: "Nguyen Hoang Phuc", country: "VN", score: 7 }
    },
    {
      id: 5,
      tableId: "T4",
      raceTo: 9,
      status: "live",
      player1: { name: "Zhu Xihe", country: "CN", score: 4 },
      player2: { name: "James Aranas", country: "PH", score: 6 }
    },
    {
      id: 6,
      tableId: "T5",
      raceTo: 9,
      status: "live",
      player1: { name: "Paul John Ortega", country: "PH", score: 5 },
      player2: { name: "Liu Chien Hung", country: "TW", score: 0 }
    },
    {
      id: 7,
      tableId: "T6",
      raceTo: 9,
      status: "live",
      player1: { name: "Nicholas Tan", country: "SG", score: 7 },
      player2: { name: "Chang Yi", country: "TW", score: 6 }
    },
    {
      id: 8,
      tableId: "T7",
      raceTo: 9,
      status: "live",
      player1: { name: "Tobias Bongers", country: "DE", score: 2 },
      player2: { name: "Walter Laikre", country: "SE", score: 6 }
    }
  ];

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
                  <ReactCountryFlag 
                    countryCode={match.player1.country}
                    svg
                    className="player-flag"
                  />
                  <span className={`player-name ${match.player1.score !== null && match.player1.score < match.player2.score ? 'player-name--muted' : ''}`}>
                    {match.player1.name}
                  </span>
                </div>

                {/* Player 2 */}
                <div className="player-row">
                  <ReactCountryFlag 
                    countryCode={match.player2.country}
                    svg
                    className="player-flag"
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
          </section>
        ))}
      </div>
    </div>
  );
};

export default LiveScores;
