import React from 'react';
import { Row, Col, Button, Typography } from 'antd';
import { TrophyOutlined, PlayCircleOutlined } from '@ant-design/icons';

const { Title, Paragraph } = Typography;

const HeroSection = () => {
  return (
    <section className="hero-section">
      <div className="hero-content">
        <Row align="middle" gutter={[64, 32]}>
          <Col xs={24} lg={12}>
            <div className="hero-text">
              <Title level={1} className="hero-title">
                Organize Professional 
                <span className="highlight"> Billiards Tournaments</span>
              </Title>
              <Paragraph className="hero-description">
                Create, manage and host billiards tournaments with ease. 
                Join the ultimate platform for pool players and tournament organizers worldwide.
              </Paragraph>
              <div className="hero-actions">
                <Button 
                  type="primary" 
                  size="large" 
                  icon={<TrophyOutlined />}
                  className="cta-button"
                >
                  Create Tournament
                </Button>
                <Button 
                  type="default" 
                  size="large" 
                  icon={<PlayCircleOutlined />}
                  className="demo-button"
                >
                  Watch Demo
                </Button>
              </div>
            </div>
          </Col>
          <Col xs={24} lg={12}>
            <div className="hero-image">
              <div className="billiard-table-graphic">
                <div className="table-surface">
                  <div className="ball ball-1"></div>
                  <div className="ball ball-2"></div>
                  <div className="ball ball-3"></div>
                  <div className="cue-stick"></div>
                </div>
              </div>
            </div>
          </Col>
        </Row>
      </div>
    </section>
  );
};

export default HeroSection;