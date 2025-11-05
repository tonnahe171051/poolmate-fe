import { useEffect, useState } from 'react';
import { Card, Col, Row, Typography, Select, Spin, message } from 'antd';
import { ArrowUpOutlined, ArrowDownOutlined } from '@ant-design/icons';
import { XAxis, YAxis, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { adminService } from '../../../services';
import AdminLayout from '../components/AdminLayout';
import '../css/Dashboard.css';

const { Title, Text } = Typography;
const { Option } = Select;

// Dữ liệu giả cho biểu đồ
const userRegisterData = [
  { name: 'Jan', 'This year': 12000, 'Last year': 14000 },
  { name: 'Feb', 'This year': 8000, 'Last year': 11000 },
  { name: 'Mar', 'This year': 15000, 'Last year': 16000 },
  { name: 'Apr', 'This year': 13000, 'Last year': 10000 },
  { name: 'May', 'This year': 29000, 'Last year': 18000 },
  { name: 'Jun', 'This year': 24000, 'Last year': 22000 },
  { name: 'Jul', 'This year': 28000, 'Last year': 24000 },
];

const tournamentsData = [
    { name: 'Jan', 'This year': 13000, 'Last year': 11000 },
    { name: 'Feb', 'This year': 15000, 'Last year': 18000 },
    { name: 'Mar', 'This year': 10000, 'Last year': 12000 },
    { name: 'Apr', 'This year': 17000, 'Last year': 19000 },
    { name: 'May', 'This year': 22000, 'Last year': 16000 },
    { name: 'Jun', 'This year': 19000, 'Last year': 23000 },
    { name: 'Jul', 'This year': 25000, 'Last year': 21000 },
];


const StatCard = ({ title, value, percentage, isPositive, subtitle }) => (
  <Card className="stat-card">
    <Text className="stat-title">{title}</Text>
    <div className="stat-body">
      <Title level={2} className="stat-value">{value}</Title>
      <div className="stat-footer">
        <span className={`stat-percentage ${isPositive ? 'positive' : 'negative'}`}>
          {isPositive ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
          {Math.abs(percentage)}%
        </span>
        {subtitle && (
          <Text type="secondary" style={{ fontSize: '12px' }}>
            {subtitle}
          </Text>
        )}
      </div>
    </div>
  </Card>
);


const ChartCard = ({ title, data }) => (
    <Card className="chart-card">
        <div className="chart-header">
            <Title level={5}>{title}</Title>
            <div className="chart-legend">
                <span><span className="legend-dot this-year"></span> This year</span>
                <span><span className="legend-dot last-year"></span> Last year</span>
            </div>
        </div>
        <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                    <linearGradient id="colorThisYear" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8884d8" stopOpacity={0.1}/>
                        <stop offset="95%" stopColor="#8884d8" stopOpacity={0}/>
                    </linearGradient>
                </defs>
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis 
                    tickFormatter={(value) => `${value / 1000}K`} 
                    axisLine={false} 
                    tickLine={false}
                />
                <Tooltip />
                <Area type="monotone" dataKey="This year" stroke="#333" strokeWidth={2} fill="url(#colorThisYear)" />
                <Area type="monotone" dataKey="Last year" stroke="#a0a0a0" strokeWidth={2} strokeDasharray="5 5" fill="transparent" />
            </AreaChart>
        </ResponsiveContainer>
    </Card>
);


const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalUsers: 0,
    lastMonthUsers: 0,
    usersChange: 0,
    totalTournaments: 0,
    lastMonthTournaments: 0,
    tournamentsChange: 0,
    totalVenues: 0,
    lastMonthVenues: 0,
    venuesChange: 0
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      // Gọi API summary thực tế (requires Admin role)
      const data = await adminService.getQuickSummary();
      
      console.log('[Dashboard] Backend response:', data);
      
      setStats({
        totalUsers: data.totalUsers || 0,
        lastMonthUsers: 0,
        usersChange: 0,
        totalTournaments: data.totalTournaments || 0,
        lastMonthTournaments: 0,
        tournamentsChange: 0,
        totalVenues: data.totalVenues || 0,
        lastMonthVenues: 0,
        venuesChange: 0
      });
      
      message.success('Dashboard loaded successfully');
    } catch (error) {
      console.error("Failed to load dashboard:", error);
      message.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout>
      <div className="admin-dashboard">
        <div className="dashboard-header">
          <Title level={4}>Overview</Title>
          <Select defaultValue="today">
            <Option value="today">Today</Option>
            <Option value="week">This Week</Option>
            <Option value="month">This Month</Option>
          </Select>
        </div>

      {/* Main Stats Cards */}
      <Row gutter={[24, 24]}>
        <Col xs={24} sm={12} lg={8}>
          <StatCard 
            title="Total Users" 
            value={loading ? <Spin size="small" /> : stats.totalUsers.toLocaleString()} 
            percentage={stats.usersChange} 
            isPositive={stats.usersChange >= 0} 
            loading={loading}
            subtitle={`${stats.lastMonthUsers} last month`}
          />
        </Col>
        <Col xs={24} sm={12} lg={8}>
          <StatCard 
            title="Total Tournaments" 
            value={loading ? <Spin size="small" /> : stats.totalTournaments.toLocaleString()} 
            percentage={stats.tournamentsChange} 
            isPositive={stats.tournamentsChange >= 0} 
            loading={loading}
            subtitle={`${stats.lastMonthTournaments} last month`}
          />
        </Col>
        <Col xs={24} sm={12} lg={8}>
          <StatCard 
            title="Total Venues" 
            value={loading ? <Spin size="small" /> : stats.totalVenues.toLocaleString()} 
            percentage={stats.venuesChange} 
            isPositive={stats.venuesChange >= 0} 
            loading={loading}
            subtitle={`${stats.lastMonthVenues} last month`}
          />
        </Col>
      </Row>

      <Row gutter={[24, 24]} style={{ marginTop: 24 }}>
        <Col span={24}>
            <ChartCard title="User Register" data={userRegisterData} />
        </Col>
      </Row>

      <Row gutter={[24, 24]} style={{ marginTop: 24 }}>
        <Col span={24}>
            <ChartCard title="Tournaments" data={tournamentsData} />
        </Col>
      </Row>
      </div>
    </AdminLayout>
  );
};

export default Dashboard;