import React from 'react';
import { Row, Col, Typography, Button, Statistic } from 'antd';
import { ArrowRightOutlined } from '@ant-design/icons';
import { antdTheme } from '../../../theme/antdTheme';

const { Title, Paragraph } = Typography;

const AboutSection = () => {
  return (
    <section className="about-section">
      <div className="container">
        <Row align="middle" gutter={[64, 32]}>
          <Col xs={24} lg={12}>
            <div className="about-content">
              <Title level={2} className="about-title">
                The Ultimate Platform for 
                <span className="highlight"> Billiards Competitions</span>
              </Title>
              <Paragraph className="about-description">
                Poolmate revolutionizes how billiards tournaments are organized and managed. 
                Whether you're hosting a local pub tournament or an international championship, 
                our platform provides all the tools you need for success.
              </Paragraph>
              <Paragraph className="about-description">
                Join thousands of tournament organizers and players who trust Poolmate 
                to deliver seamless, professional tournament experiences.
              </Paragraph>
              <Button 
                type="primary" 
                size="large" 
                icon={<ArrowRightOutlined />}
                className="learn-more-btn"
              >
                Learn More About Us
              </Button>
            </div>
          </Col>
          <Col xs={24} lg={12}>
            <div className="stats-container">
              <Row gutter={[32, 32]}>
                <Col xs={12} sm={12}>
                  <div className="stat-card">
                    <Statistic 
                      title="Tournaments Created" 
                      value={2500} 
                      suffix="+" 
                      valueStyle={{ color: antdTheme.token.colorPrimary, fontSize: '2.5rem', fontWeight: 'bold' }}
                    />
                  </div>
                </Col>
                <Col xs={12} sm={12}>
                  <div className="stat-card">
                    <Statistic 
                      title="Active Players" 
                      value={15000} 
                      suffix="+" 
                      valueStyle={{ color: antdTheme.token.colorPrimary, fontSize: '2.5rem', fontWeight: 'bold' }}
                    />
                  </div>
                </Col>
                <Col xs={12} sm={12}>
                  <div className="stat-card">
                    <Statistic 
                      title="Countries" 
                      value={45} 
                      suffix="+" 
                      valueStyle={{ color: antdTheme.token.colorPrimary, fontSize: '2.5rem', fontWeight: 'bold' }}
                    />
                  </div>
                </Col>
                <Col xs={12} sm={12}>
                  <div className="stat-card">
                    <Statistic 
                      title="Matches Played" 
                      value={50000} 
                      suffix="+" 
                      valueStyle={{ color: antdTheme.token.colorPrimary, fontSize: '2.5rem', fontWeight: 'bold' }}
                    />
                  </div>
                </Col>
              </Row>
            </div>
          </Col>
        </Row>
      </div>
    </section>
  );
};

export default AboutSection;