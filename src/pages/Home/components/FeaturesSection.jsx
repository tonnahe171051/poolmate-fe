import React from 'react';
import { Row, Col, Card, Typography } from 'antd';
import { 
  TrophyOutlined, 
  UsergroupAddOutlined, 
  BarChartOutlined, 
  CalendarOutlined,
  ThunderboltOutlined,
  SafetyCertificateOutlined 
} from '@ant-design/icons';

const { Title, Paragraph } = Typography;

const featuresData = [
  {
    icon: <TrophyOutlined />,
    title: 'Tournament Builder',
    description: 'Create professional tournaments with customizable brackets, scoring systems, and player management tools.',
    highlight: true
  },
  {
    icon: <UsergroupAddOutlined />,
    title: 'Player Management',
    description: 'Easily register players, track rankings, and manage participant information in one centralized system.'
  },
  {
    icon: <BarChartOutlined />,
    title: 'Live Scoring',
    description: 'Real-time score tracking and live updates for spectators and participants during matches.'
  },
  {
    icon: <CalendarOutlined />,
    title: 'Event Scheduling',
    description: 'Smart scheduling system that automatically manages match times and venue assignments.'
  },
  {
    icon: <ThunderboltOutlined />,
    title: 'Instant Brackets',
    description: 'Generate tournament brackets instantly with multiple format options: single/double elimination, round robin.'
  },
  {
    icon: <SafetyCertificateOutlined />,
    title: 'Secure Platform',
    description: 'Enterprise-grade security ensuring your tournament data and player information are always protected.'
  }
];

const FeaturesSection = () => {
  return (
    <section className="features-section">
      <div className="container">
        <div className="section-header">
          <Title level={2} className="section-title">
            Powerful Features for Tournament Organizers
          </Title>
          <Paragraph className="section-description">
            Everything you need to run professional billiards tournaments, from local competitions to international championships.
          </Paragraph>
        </div>

        <Row gutter={[24, 24]}>
          {featuresData.map((feature, index) => (
            <Col xs={24} md={12} lg={8} key={index}>
              <Card 
                className={`feature-card ${feature.highlight ? 'featured' : ''}`}
                hoverable
                bordered={false}
              >
                <div className="feature-icon">
                  {feature.icon}
                </div>
                <Title level={4} className="feature-title">
                  {feature.title}
                </Title>
                <Paragraph className="feature-description">
                  {feature.description}
                </Paragraph>
              </Card>
            </Col>
          ))}
        </Row>
      </div>
    </section>
  );
};

export default FeaturesSection;