import React, { useState, useEffect } from 'react';
import { Row, Col, Button, Typography, Space, Tooltip } from 'antd';
import { TrophyOutlined, TeamOutlined, CheckCircleOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../../../contexts/AuthContext';
import { organizerService } from '../../../services';
import BecomeOrganizerModal from './BecomeOrganizerModal';

const { Title, Paragraph } = Typography;

const HeroSection = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [showOrganizerModal, setShowOrganizerModal] = useState(false);
  const [isOrganizer, setIsOrganizer] = useState(false);
  const [checkingOrganizer, setCheckingOrganizer] = useState(false);

  // Check if current user is already an organizer
  useEffect(() => {
    const checkOrganizerStatus = async () => {
      if (!isAuthenticated) {
        setIsOrganizer(false);
        return;
      }

      setCheckingOrganizer(true);
      try {
        const profile = await organizerService.getOrganizerProfile();
        setIsOrganizer(!!profile);
      } catch (error) {
        setIsOrganizer(false);
      } finally {
        setCheckingOrganizer(false);
      }
    };

    checkOrganizerStatus();
  }, [isAuthenticated]);

  const handleBecomeOrganizerClick = () => {
    if (!isAuthenticated) {
      // Redirect to login with return URL
      navigate('/login', { state: { from: '/', action: 'become-organizer' } });
      return;
    }

    setShowOrganizerModal(true);
  };

  const handleOrganizerSuccess = async () => {
    setIsOrganizer(true);
    // Force logout and re-login to get new token with ORGANIZER role
    toast.success('Please log in again to access organizer features', {
      autoClose: 3000
    });
    
    // Clear auth data and redirect to login after short delay
    setTimeout(() => {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      navigate('/login');
    }, 2000);
  };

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
                <Space size="middle" wrap>
                  <Button 
                    type="primary" 
                    size="large" 
                    icon={<TrophyOutlined />}
                    className="cta-button"
                    onClick={() => navigate(isAuthenticated ? '/tournaments' : '/register')}
                  >
                    {isAuthenticated ? 'Browse Tournaments' : 'Create Free Account'}
                  </Button>

                  {isOrganizer ? (
                    <Tooltip title="You are already an organizer">
                      <Button 
                        size="large" 
                        icon={<CheckCircleOutlined />}
                        className="organizer-button organizer-active"
                        onClick={() => navigate('/dashboard')}
                      >
                        Organizer Dashboard
                      </Button>
                    </Tooltip>
                  ) : (
                    <Button 
                      size="large" 
                      icon={<TeamOutlined />}
                      className="organizer-button"
                      onClick={handleBecomeOrganizerClick}
                      loading={checkingOrganizer}
                    >
                      Become Organizer
                    </Button>
                  )}
                </Space>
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

      {/* Become Organizer Modal */}
      <BecomeOrganizerModal
        visible={showOrganizerModal}
        onCancel={() => setShowOrganizerModal(false)}
        onSuccess={handleOrganizerSuccess}
      />
    </section>
  );
};

export default HeroSection;