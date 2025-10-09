import React, { useState } from "react";
import ReactCountryFlag from "react-country-flag";
import { LeftOutlined } from "@ant-design/icons";
import ViewBracket from "../../../components/Bracket/ViewBracket";
import "../css/tournamentBracket.css";

const TournamentBracket = ({ tournamentData }) => {
  const [showBracket, setShowBracket] = useState(false);

  return (
    <>
      {showBracket ? (
        /* Full Screen Bracket View */
        <div className="bracket-fullscreen">
          <div className="bracket-fullscreen-header">
            <button 
              className="bracket-back-btn"
              onClick={() => setShowBracket(false)}
            >
              <LeftOutlined /> Back to Matches
            </button>
          </div>
          <div className="bracket-fullscreen-content">
            <ViewBracket
              mode="double"
              players={tournamentData.results.map((r, idx) => ({
                id: idx + 1,
                name: r.name
              }))}
              bracketSize={tournamentData.bracketSize ? parseInt(tournamentData.bracketSize) : 16}
              empty={false}
            />
          </div>
        </div>
      ) : (
        /* Matches View with Floating Bracket Button */
        <div className="bracket-view-wrapper">
          {/* Floating Bracket Button */}
          <button 
            className="floating-bracket-btn"
            onClick={() => setShowBracket(true)}
            title="View Bracket"
          >
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M3 6h4v4H3V6zm0 8h4v4H3v-4zM21 6h-4v4h4V6zm0 8h-4v4h4v-4z"/>
              <path d="M7 8h4m6 0h4M7 16h4m6 0h4"/>
            </svg>
          </button>

          {/* Matches View */}
          <div className="matches-view-container">
            {/* Round Ribbon */}
            <div className="round-ribbon">
              <span>Round 1</span>
              <small>Race to 9</small>
            </div>

            {/* Matches List */}
            <div className="matches-list">
              {tournamentData.matches.map((match, index) => (
                <article key={match.id} className="match-item">
                  {/* Table ID */}
                  <div className="match-table-id">{match.id}</div>

                  {/* Match Card */}
                  <div className="match-card-new">
                    {/* Player 1 */}
                    <div className="match-player left">
                      <ReactCountryFlag 
                        countryCode={match.player1.country} 
                        svg
                        className="player-flag"
                      />
                      <div className={`player-name ${match.player1.score < match.player2.score ? 'muted' : ''}`}>
                        {match.player1.name}
                      </div>
                    </div>

                    {/* Score */}
                    <div className="match-score">
                      <div className={`score-num ${match.player1.score > match.player2.score ? 'win' : ''}`}>
                        {match.player1.score}
                      </div>
                      <div className="score-vs">VS</div>
                      <div className={`score-num ${match.player2.score > match.player1.score ? 'win' : ''}`}>
                        {match.player2.score}
                      </div>
                    </div>

                    {/* Player 2 */}
                    <div className="match-player right">
                      <ReactCountryFlag 
                        countryCode={match.player2.country} 
                        svg
                        className="player-flag"
                      />
                      <div className={`player-name ${match.player2.score < match.player1.score ? 'muted' : ''}`}>
                        {match.player2.name}
                      </div>
                    </div>
                  </div>

                  {/* Match Meta */}
                  <div className="match-meta">
                    <div className="meta-time">{match.time || 'Oct 8, 11:00h'}</div>
                    <div className="meta-tags">{match.tags || `#${index + 1} / W#129 / L#256`}</div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default TournamentBracket;
