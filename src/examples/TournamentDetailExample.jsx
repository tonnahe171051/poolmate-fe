// Example usage of useTournamentDetail hook and TournamentOverview component

import React from 'react';
import { useParams } from 'react-router-dom';
import { Spin, Alert } from 'antd';
import useTournamentDetail from '../hooks/queries/useTournamentDetail';
import TournamentOverview from '../pages/Tournament/pages/TournamentOverview';

/**
 * Example component showing how to use the tournament overview integration
 */
const TournamentDetailExample = () => {
  const { id } = useParams(); // Get tournament ID from URL
  const tournamentId = parseInt(id);
  
  // Fetch tournament data using custom hook
  const { tournament, loading, error, refetch } = useTournamentDetail(tournamentId);

  // Loading state
  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px' }}>
        <Spin size="large" tip="Loading tournament details..." />
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div style={{ padding: '40px 20px', maxWidth: '600px', margin: '0 auto' }}>
        <Alert
          message="Error Loading Tournament"
          description={error}
          type="error"
          showIcon
          action={
            <button onClick={refetch} style={{ marginTop: '10px' }}>
              Retry
            </button>
          }
        />
      </div>
    );
  }

  // Success state - render tournament overview
  return (
    <div>
      {/* 
        Tournament Overview component will handle:
        - Different UI for 3 tournament phases (Upcoming/InProgress/Completed)
        - Display all tournament details from API
        - Status badges with appropriate colors
        - Responsive layout
      */}
      <TournamentOverview tournament={tournament} />
    </div>
  );
};

export default TournamentDetailExample;

/* 
 * TOURNAMENT STATUS PHASES:
 * 
 * 1. UPCOMING (status = 0)
 *    - Blue badge "Upcoming"
 *    - Shows registration section if onlineRegistrationEnabled = true
 *    - Displays: total players, spots left, entry fee
 *    - "Join Tournament" button
 * 
 * 2. IN PROGRESS (status = 1)
 *    - Green badge "In Progress"
 *    - Shows tournament is currently ongoing
 *    - Displays: player count, table count
 *    - Active tournament indicator
 * 
 * 3. COMPLETED (status = 2)
 *    - Gray badge "Completed"
 *    - Shows tournament has ended
 *    - Displays: end date, total players
 *    - Results section (placeholder for future)
 * 
 * API ENDPOINT: GET /api/tournaments/{id}
 * 
 * RESPONSE INCLUDES:
 * - Basic info: id, name, description, dates
 * - Status: Upcoming/InProgress/Completed
 * - Settings: playerType, bracketType, gameType
 * - Game rules: race-to numbers, break format, rules
 * - Financial: entry fee, prize pool
 * - Related data: venue, creator, flyer
 * - Statistics: total players, total tables
 */
