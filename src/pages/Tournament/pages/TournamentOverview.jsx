import React from "react";
import ReactCountryFlag from "react-country-flag";
import "../css/tournamentOverview.css";

const TournamentOverview = ({ tournamentData }) => {
  return (
    <div className="view-tournament__body">
      {/* Left Column - Overview Details */}
      <div className="view-tournament__left">
        <div className="view-tournament__section">
          <div className="view-tournament__section-header">
            <h2>OVERVIEW</h2>
            <div className="view-tournament__section-tabs">
              <button className="active">DETAILS</button>
              <button>PLAYERS ({tournamentData.totalPlayers})</button>
            </div>
          </div>

          <div className="view-tournament__details">
            <div className="detail-row">
              <span className="detail-label">Name</span>
              <span className="detail-value">{tournamentData.name}</span>
            </div>

            <div className="detail-row">
              <span className="detail-label">Description</span>
              <span className="detail-value">{tournamentData.description}</span>
            </div>

            <div className="detail-row">
              <span className="detail-label">Start date</span>
              <span className="detail-value">{tournamentData.startDate}</span>
            </div>

            <div className="detail-row">
              <span className="detail-label">End date</span>
              <span className="detail-value">{tournamentData.endDate}</span>
            </div>

            <div className="detail-row">
              <span className="detail-label">Player type</span>
              <span className="detail-value">{tournamentData.playerType}</span>
            </div>

            <div className="detail-row">
              <span className="detail-label">Tournament type</span>
              <span className="detail-value">{tournamentData.tournamentType}</span>
            </div>

            <div className="detail-row">
              <span className="detail-label">Tournament format</span>
              <span className="detail-value">{tournamentData.tournamentFormat}</span>
            </div>

            <div className="detail-row">
              <span className="detail-label">Game type</span>
              <span className="detail-value">{tournamentData.gameType}</span>
            </div>

            <div className="detail-row">
              <span className="detail-label">Winners stage 1</span>
              <span className="detail-value">{tournamentData.winnersStage1}</span>
            </div>

            <div className="detail-row">
              <span className="detail-label">Winners stage 2</span>
              <span className="detail-value">{tournamentData.winnersStage2}</span>
            </div>

            <div className="detail-row">
              <span className="detail-label">Losers stage 1</span>
              <span className="detail-value">{tournamentData.losersStage1}</span>
            </div>

            <div className="detail-row">
              <span className="detail-label">Losers stage 2</span>
              <span className="detail-value">{tournamentData.losersStage2}</span>
            </div>

            <div className="detail-row">
              <span className="detail-label">Finals race</span>
              <span className="detail-value">{tournamentData.finalsRace}</span>
            </div>

            <div className="detail-row">
              <span className="detail-label">Bracket size</span>
              <span className="detail-value">{tournamentData.bracketSize}</span>
            </div>

            <div className="detail-row">
              <span className="detail-label">Players</span>
              <span className="detail-value">{tournamentData.players}</span>
            </div>

            <div className="detail-row">
              <span className="detail-label">Tables</span>
              <span className="detail-value">{tournamentData.tables}</span>
            </div>

            <div className="detail-row">
              <span className="detail-label">Rating system</span>
              <span className="detail-value">{tournamentData.ratingSystem}</span>
            </div>

            <div className="detail-row">
              <span className="detail-label">Break format</span>
              <span className="detail-value">{tournamentData.breakFormat}</span>
            </div>

            <div className="detail-row">
              <span className="detail-label">Rules</span>
              <span className="detail-value">{tournamentData.rules}</span>
            </div>

            <div className="detail-row">
              <span className="detail-label">Entry fee</span>
              <span className="detail-value">{tournamentData.entryFee}</span>
            </div>

            <div className="detail-row">
              <span className="detail-label">Admin fee</span>
              <span className="detail-value">{tournamentData.adminFee}</span>
            </div>

            <div className="detail-row">
              <span className="detail-label">Added money</span>
              <span className="detail-value">{tournamentData.addedMoney}</span>
            </div>

            <div className="detail-row">
              <span className="detail-label">Payout type</span>
              <span className="detail-value">{tournamentData.payoutType}</span>
            </div>

            <div className="detail-row">
              <span className="detail-label">Draw type</span>
              <span className="detail-value">{tournamentData.drawType}</span>
            </div>

            <div className="detail-row">
              <span className="detail-label">Prize</span>
              <span className="detail-value">{tournamentData.prize}</span>
            </div>
          </div>
        </div>

        <div className="view-tournament__section">
          <div className="view-tournament__section-header">
            <h2>PAYOUTS</h2>
          </div>
          <div className="payouts-table">
            <div className="payouts-row header">
              <span>Place</span>
              <span>Payout</span>
              <span>Auction</span>
            </div>
            <div className="payouts-row">
              <span>Total</span>
              <span>{tournamentData.payouts.total}</span>
              <span>{tournamentData.payouts.auction}</span>
            </div>
          </div>
        </div>

        <div className="view-tournament__section">
          <div className="view-tournament__section-header">
            <h2>VENUE</h2>
          </div>
          <div className="venue-info">
            <div className="venue-icon">📍</div>
            <div className="venue-details">
              <div className="venue-name">{tournamentData.venue.name}</div>
              <div className="venue-address">{tournamentData.venue.address}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Column - Additional Info & Results */}
      <div className="view-tournament__right">
        <div className="view-tournament__section">
          <div className="view-tournament__section-header">
            <h2>ONLINE REGISTRATION (OPEN)</h2>
          </div>
          <div className="additional-info-grid">
            <div className="info-item">
              <span className="info-label">Open spots</span>
              <span className="info-value">{tournamentData.openSpots} spots left</span>
            </div>

            <div className="info-item">
              <span className="info-label">Registration ends</span>
              <span className="info-value">{tournamentData.registrationEnds}</span>
            </div>

            <div className="info-item">
              <span className="info-label">Signup cutoff time</span>
              <span className="info-value">{tournamentData.signupCutoff}</span>
            </div>
          </div>
          <button className="join-tournament-btn">Join tournament</button>
        </div>

        <div className="view-tournament__section">
          <div className="view-tournament__section-header">
            <h2>RESULTS</h2>
          </div>

          {tournamentData.results && tournamentData.results.length > 0 ? (
            <>
              {/* Top 3 Podium */}
              <div className="results-podium">
                <div className="podium-place podium-second">
                  <div className="podium-medal">🥈</div>
                  <div className="podium-rank">2nd</div>
                  <ReactCountryFlag 
                    countryCode={tournamentData.results[1]?.country} 
                    svg
                    style={{ width: '2em', height: '2em', borderRadius: '50%' }}
                  />
                  <div className="podium-name">{tournamentData.results[1]?.name}</div>
                </div>

                <div className="podium-place podium-first">
                  <div className="podium-medal">🥇</div>
                  <div className="podium-rank">1st</div>
                  <ReactCountryFlag 
                    countryCode={tournamentData.results[0]?.country} 
                    svg
                    style={{ width: '2.5em', height: '2.5em', borderRadius: '50%' }}
                  />
                  <div className="podium-name">{tournamentData.results[0]?.name}</div>
                </div>

                <div className="podium-place podium-third">
                  <div className="podium-medal">🥉</div>
                  <div className="podium-rank">3rd</div>
                  <ReactCountryFlag 
                    countryCode={tournamentData.results[2]?.country} 
                    svg
                    style={{ width: '1.8em', height: '1.8em', borderRadius: '50%' }}
                  />
                  <div className="podium-name">{tournamentData.results[2]?.name}</div>
                </div>
              </div>

              {/* Results Table */}
              <div className="results-table">
                <div className="results-table-inner">
                  <div className="results-content">
                    <div className="results-header">
                      <span className="col-place">Place</span>
                      <span className="col-player">Player</span>
                      <span className="col-history">Match History</span>
                      <span className="col-earnings">Earnings</span>
                    </div>

                    <div className="results-body">
                      {tournamentData.results.map((result, index) => (
                    <div key={index} className="result-row">
                      <span className="col-place">
                        {result.place === 1 && '🥇 '}
                        {result.place === 2 && '🥈 '}
                        {result.place === 3 && '🥉 '}
                        {result.place}
                      </span>
                      <div className="col-player">
                        <ReactCountryFlag 
                          countryCode={result.country} 
                          svg
                          style={{ width: '1.2em', height: '1.2em', marginRight: '8px' }}
                        />
                        <span>{result.name}</span>
                      </div>
                      <div className="col-history">
                        {result.matchHistory.map((match, idx) => (
                          <span 
                            key={idx} 
                            className={`match-result ${match === 'W' ? 'win' : 'loss'}`}
                          >
                            {match}
                          </span>
                        ))}
                      </div>
                      <span className="col-earnings">{result.earnings}</span>
                    </div>
                  ))}
                </div>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="results-empty">
              <div className="empty-icon">💼</div>
              <div className="empty-text">No data</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TournamentOverview;
