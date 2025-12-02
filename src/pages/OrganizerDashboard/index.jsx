import React, { useState, useEffect } from 'react';
import { Row, Col, message } from 'antd';
import NotificationPanel from './components/NotificationPanel';
import UpcomingEvents from './components/UpcomingEvents';
import MyTournaments from './components/MyTournaments';
import SubscriptionCard from './components/SubscriptionCard';
import PayoutTemplates from './components/PayoutTemplates';
import { organizerService } from '../../services';
import './organizerDashboard.css';

const OrganizerDashboard = () => {
  const [dashboardData, setDashboardData] = useState({
    stats: {
      totalTournaments: 0,
      totalPlayers: 0,
      totalMatches: 0,
      totalVenues: 0
    },
    notifications: [],
    upcomingEvents: [],
    tournaments: [],
    subscription: null,
  });

  const [loading, setLoading] = useState(true);

  // Fetch all dashboard data
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);

        // Fetch all data in parallel
        const [overview, tournaments, notifications, upcomingEvents, subscription] = await Promise.all([
          organizerService.getDashboardOverview().catch(err => {
            console.error('Failed to fetch overview:', err);
            return { stats: dashboardData.stats };
          }),
          organizerService.getMyTournaments({ pageIndex: 1, pageSize: 10 }).catch(err => {
            console.error('Failed to fetch tournaments:', err);
            return { items: [] };
          }),
          organizerService.getNotifications({ pageSize: 10 }).catch(err => {
            console.error('Failed to fetch notifications:', err);
            return { items: [] };
          }),
          organizerService.getUpcomingEvents({ days: 30, limit: 5 }).catch(err => {
            console.error('Failed to fetch upcoming events:', err);
            return { items: [] };
          }),
          organizerService.getSubscription().catch(err => {
            console.error('Failed to fetch subscription:', err);
            return null;
          }),
        ]);

        setDashboardData({
          stats: overview.stats || overview,
          tournaments: tournaments.items || tournaments,
          notifications: notifications.items || notifications,
          upcomingEvents: upcomingEvents.items || upcomingEvents,
          subscription: subscription,
        });
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
        message.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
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

        {/* Payout Templates Section */}
        <Row>
          <Col xs={24}>
            <PayoutTemplates />
          </Col>
        </Row>
      </div>
    </div>
  );
};

export default OrganizerDashboard;