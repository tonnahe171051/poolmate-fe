import React, { useState, useEffect } from 'react';
import { Row, Col } from 'antd';
import NotificationPanel from './components/NotificationPanel';
import UpcomingEvents from './components/UpcomingEvents';
import MyTournaments from './components/MyTournaments';
import SubscriptionCard from './components/SubscriptionCard';
import './organizerDashboard.css';

const OrganizerDashboard = () => {
  // eslint-disable-next-line no-unused-vars
  const [dashboardData, setDashboardData] = useState({
    stats: {
      totalTournaments: 24,
      totalPlayers: 1580,
      totalMatches: 356,
      totalVenues: 12
    },
    notifications: [
      {
        id: 1,
        type: 'tournament',
        title: 'Tournament Registration Deadline',
        message: 'Summer Championship registration ends in 2 days',
        time: '2 hours ago',
        urgent: true
      },
      {
        id: 2,
        type: 'match',
        title: 'Match Result Pending',
        message: 'Quarterfinal match result needs approval',
        time: '4 hours ago',
        urgent: false
      },
      {
        id: 3,
        type: 'player',
        title: 'New Player Registration',
        message: '15 new players joined your tournament',
        time: '1 day ago',
        urgent: false
      }
    ],
    upcomingEvents: [
      {
        id: 1,
        title: 'Summer Championship',
        date: '2025-10-15',
        time: '09:00',
        venue: 'Central Pool Hall',
        participants: 64,
        status: 'upcoming'
      },
      {
        id: 2,
        title: 'Monthly League Round 3',
        date: '2025-10-18',
        time: '14:00',
        venue: 'Elite Billiards',
        participants: 32,
        status: 'upcoming'
      },
      {
        id: 3,
        title: 'Weekend Tournament',
        date: '2025-10-20',
        time: '10:00',
        venue: 'Pro Pool Center',
        participants: 48,
        status: 'planning'
      }
    ],
    tournaments: [
      {
        id: 1,
        name: 'Summer Championship 2025',
        status: 'active',
        participants: 64,
        matches: 31,
        startDate: '2025-09-15',
        endDate: '2025-10-15',
        progress: 75,
        type: 'elimination'
      },
      {
        id: 2,
        name: 'Monthly League',
        status: 'active',
        participants: 32,
        matches: 16,
        startDate: '2025-09-01',
        endDate: '2025-12-30',
        progress: 40,
        type: 'league'
      },
      {
        id: 3,
        name: 'Beginner Cup',
        status: 'planning',
        participants: 0,
        matches: 0,
        startDate: '2025-11-01',
        endDate: '2025-11-15',
        progress: 0,
        type: 'elimination'
      }
    ],
    subscription: {
      plan: 'Professional',
      status: 'active',
      features: ['Unlimited Tournaments', 'Advanced Analytics', 'Priority Support'],
      renewalDate: '2025-12-28',
      maxTournaments: 'Unlimited',
      maxPlayers: 'Unlimited'
    },
    leagueProgress: {
      current: 850,
      target: 1000,
      rank: 3,
      totalParticipants: 156
    }
  });

  const [loading, setLoading] = useState(false);

  // Simulated data fetch
  useEffect(() => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setLoading(false);
    }, 1000);
  }, []);

  return (
    <div className="organizer-dashboard">
      {/* Main Dashboard Content */}
      <div className="dashboard-content">

        {/* Main Content Grid */}
        <Row gutter={[24, 24]} className="main-content-row">
          {/* Left Column - Notifications & Events */}
          <Col xs={24} lg={6}>
            <div className="left-column">
              <NotificationPanel 
                notifications={dashboardData.notifications}
                loading={loading}
              />
              <UpcomingEvents 
                events={dashboardData.upcomingEvents}
                loading={loading}
              />
            </div>
          </Col>

          {/* Center Column - My Tournaments */}
          <Col xs={24} lg={12}>
            <MyTournaments 
              tournaments={dashboardData.tournaments}
              loading={loading}
            />
          </Col>

          {/* Right Column - Subscription */}
          <Col xs={24} lg={6}>
            <div className="right-column">
              <SubscriptionCard 
                subscription={dashboardData.subscription}
                loading={loading}
              />
            </div>
          </Col>
        </Row>
      </div>
    </div>
  );
};

export default OrganizerDashboard;