import { useEffect, useState, useCallback } from 'react';
import { Card, Col, Row, Typography, Spin, message, Tooltip } from 'antd';
import { 
  ArrowUpOutlined, 
  ArrowDownOutlined, 
  UserOutlined, 
  TrophyOutlined, 
  ThunderboltOutlined,
  EnvironmentOutlined,
  ReloadOutlined
} from '@ant-design/icons';
import { 
  XAxis, 
  YAxis, 
  Tooltip as RechartsTooltip, 
  ResponsiveContainer, 
  Area, 
  AreaChart 
} from 'recharts';
import { adminService } from '../../../services';
import AdminLayout from '../components/AdminLayout';
import '../css/Dashboard.css';

const { Title, Text } = Typography;

// Summary Card Component
const SummaryCard = ({ title, value, icon, color, loading }) => (
  <Card className="summary-card" hoverable>
    <div className="summary-card-content">
      <div className="summary-card-icon" style={{ backgroundColor: `${color}15`, color }}>
        {icon}
      </div>
      <div className="summary-card-info">
        <Text className="summary-card-title">{title}</Text>
        {loading ? (
          <Spin size="small" />
        ) : (
          <Title level={2} className="summary-card-value">
            {typeof value === 'number' ? value.toLocaleString() : value}
          </Title>
        )}
      </div>
    </div>
  </Card>
);

// Chart Card Component with Year Comparison
const ChartCard = ({ 
  title, 
  currentYearData, 
  previousYearData, 
  currentYearLabel,
  previousYearLabel,
  currentYearTotal,
  previousYearTotal,
  percentageChange,
  loading 
}) => {
  // Transform data for Recharts
  const chartData = currentYearData?.labels?.map((label, index) => ({
    name: label,
    [currentYearLabel]: currentYearData.data?.[index] || 0,
    [previousYearLabel]: previousYearData?.data?.[index] || 0,
  })) || [];

  const isPositive = percentageChange >= 0;

  return (
    <Card className="chart-card">
      <div className="chart-header">
        <div className="chart-title-section">
          <Title level={5} style={{ margin: 0 }}>{title}</Title>
          <div className="chart-stats">
            <div className="chart-stat">
              <Text type="secondary">This Year:</Text>
              <Text strong>{currentYearTotal?.toLocaleString() || 0}</Text>
            </div>
            <div className="chart-stat">
              <Text type="secondary">Last Year:</Text>
              <Text>{previousYearTotal?.toLocaleString() || 0}</Text>
            </div>
            <div className={`chart-percentage ${isPositive ? 'positive' : 'negative'}`}>
              {isPositive ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
              <span>{Math.abs(percentageChange || 0).toFixed(1)}%</span>
            </div>
          </div>
        </div>
        <div className="chart-legend">
          <span className="legend-item">
            <span className="legend-dot current-year"></span>
            {currentYearLabel || 'This Year'}
          </span>
          <span className="legend-item">
            <span className="legend-dot previous-year"></span>
            {previousYearLabel || 'Last Year'}
          </span>
        </div>
      </div>
      
      {loading ? (
        <div className="chart-loading">
          <Spin size="large" />
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorCurrentYear" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#1890ff" stopOpacity={0.2}/>
                <stop offset="95%" stopColor="#1890ff" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorPreviousYear" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8c8c8c" stopOpacity={0.1}/>
                <stop offset="95%" stopColor="#8c8c8c" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <XAxis 
              dataKey="name" 
              axisLine={false} 
              tickLine={false}
              tick={{ fontSize: 12, fill: '#8c8c8c' }}
            />
            <YAxis 
              axisLine={false} 
              tickLine={false}
              tick={{ fontSize: 12, fill: '#8c8c8c' }}
              width={40}
            />
            <RechartsTooltip 
              contentStyle={{ 
                backgroundColor: '#fff', 
                border: '1px solid #f0f0f0',
                borderRadius: 8,
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
              }}
            />
            <Area 
              type="monotone" 
              dataKey={currentYearLabel || 'This Year'} 
              stroke="#1890ff" 
              strokeWidth={2} 
              fill="url(#colorCurrentYear)" 
              dot={{ r: 3, fill: '#1890ff' }}
              activeDot={{ r: 5 }}
            />
            <Area 
              type="monotone" 
              dataKey={previousYearLabel || 'Last Year'} 
              stroke="#8c8c8c" 
              strokeWidth={2} 
              strokeDasharray="5 5" 
              fill="url(#colorPreviousYear)"
              dot={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </Card>
  );
};

const Dashboard = () => {
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [summary, setSummary] = useState({
    totalUsers: 0,
    totalTournaments: 0,
    activeTournaments: 0,
    totalVenues: 0
  });
  const [stats, setStats] = useState(null);

  // Fetch Summary (lightweight, can be polled)
  const fetchSummary = useCallback(async () => {
    try {
      const response = await adminService.getQuickSummary();
      console.log('[Dashboard] Summary response:', response);
      
      // Handle wrapped response
      const data = response?.data || response;
      setSummary({
        totalUsers: data.totalUsers || 0,
        totalTournaments: data.totalTournaments || 0,
        activeTournaments: data.activeTournaments || 0,
        totalVenues: data.totalVenues || 0
      });
    } catch (error) {
      console.error('Failed to fetch summary:', error);
      message.error('Failed to load dashboard summary');
    } finally {
      setSummaryLoading(false);
    }
  }, []);

  // Fetch Stats (detailed charts)
  const fetchStats = useCallback(async () => {
    try {
      const response = await adminService.getDashboardStats();
      console.log('[Dashboard] Stats response:', response);
      
      // Handle wrapped response
      const data = response?.data || response;
      setStats(data);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
      message.error('Failed to load dashboard statistics');
    } finally {
      setStatsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSummary();
    fetchStats();

    // Polling summary every 30 seconds
    const summaryInterval = setInterval(fetchSummary, 30000);
    
    return () => {
      clearInterval(summaryInterval);
    };
  }, [fetchSummary, fetchStats]);

  const handleRefresh = () => {
    setSummaryLoading(true);
    setStatsLoading(true);
    fetchSummary();
    fetchStats();
    message.info('Refreshing dashboard...');
  };

  return (
    <AdminLayout>
      <div className="admin-dashboard">
        {/* Header */}
        <div className="dashboard-header">
          <div>
            <Title level={3} style={{ margin: 0 }}>Dashboard Overview</Title>
            <Text type="secondary">
              Welcome back! Here's what's happening with your platform.
            </Text>
          </div>
          <Tooltip title="Refresh Data">
            <button className="refresh-btn" onClick={handleRefresh}>
              <ReloadOutlined spin={summaryLoading || statsLoading} />
            </button>
          </Tooltip>
        </div>

        {/* Summary Cards */}
        <Row gutter={[24, 24]} className="summary-row">
          <Col xs={24} sm={12} lg={6}>
            <SummaryCard
              title="Total Users"
              value={summary.totalUsers}
              icon={<UserOutlined style={{ fontSize: 24 }} />}
              color="#1890ff"
              loading={summaryLoading}
            />
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <SummaryCard
              title="Total Tournaments"
              value={summary.totalTournaments}
              icon={<TrophyOutlined style={{ fontSize: 24 }} />}
              color="#52c41a"
              loading={summaryLoading}
            />
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <SummaryCard
              title="Active Tournaments"
              value={summary.activeTournaments}
              icon={<ThunderboltOutlined style={{ fontSize: 24 }} />}
              color="#faad14"
              loading={summaryLoading}
            />
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <SummaryCard
              title="Total Venues"
              value={summary.totalVenues}
              icon={<EnvironmentOutlined style={{ fontSize: 24 }} />}
              color="#722ed1"
              loading={summaryLoading}
            />
          </Col>
        </Row>

        {/* Charts Section */}
        <Row gutter={[24, 24]} className="charts-row">
          <Col xs={24} xl={12}>
            <ChartCard
              title="User Registrations"
              currentYearData={stats?.userRegistrations?.currentYear}
              previousYearData={stats?.userRegistrations?.previousYear}
              currentYearLabel={stats?.userRegistrations?.currentYear?.label || `Users ${stats?.currentYear || new Date().getFullYear()}`}
              previousYearLabel={stats?.userRegistrations?.previousYear?.label || `Users ${stats?.previousYear || new Date().getFullYear() - 1}`}
              currentYearTotal={stats?.userRegistrations?.currentYearTotal}
              previousYearTotal={stats?.userRegistrations?.previousYearTotal}
              percentageChange={stats?.userRegistrations?.percentageChange}
              loading={statsLoading}
            />
          </Col>
          <Col xs={24} xl={12}>
            <ChartCard
              title="Tournament Creations"
              currentYearData={stats?.tournamentCreations?.currentYear}
              previousYearData={stats?.tournamentCreations?.previousYear}
              currentYearLabel={stats?.tournamentCreations?.currentYear?.label || `Tournaments ${stats?.currentYear || new Date().getFullYear()}`}
              previousYearLabel={stats?.tournamentCreations?.previousYear?.label || `Tournaments ${stats?.previousYear || new Date().getFullYear() - 1}`}
              currentYearTotal={stats?.tournamentCreations?.currentYearTotal}
              previousYearTotal={stats?.tournamentCreations?.previousYearTotal}
              percentageChange={stats?.tournamentCreations?.percentageChange}
              loading={statsLoading}
            />
          </Col>
        </Row>

        {/* Generated At Info */}
        {stats?.generatedAt && (
          <div className="generated-info">
            <Text type="secondary">
              Statistics generated at: {new Date(stats.generatedAt).toLocaleString()}
            </Text>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default Dashboard;