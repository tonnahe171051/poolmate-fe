import React from 'react';
import { Card, Button, Tag, Spin } from 'antd';
import { 
  CrownOutlined, 
  CheckCircleOutlined,
  ArrowUpOutlined,
  ClockCircleOutlined
} from '@ant-design/icons';

const SubscriptionCard = ({ subscription, loading }) => {
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'long', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getPlanColor = (plan) => {
    switch (plan.toLowerCase()) {
      case 'professional':
        return '#E5B300';
      case 'premium':
        return '#722ed1';
      case 'basic':
        return '#52c41a';
      default:
        return '#1890ff';
    }
  };

  const handleUpgrade = () => {
    console.log('Upgrade subscription');
    // Navigate to subscription page
  };

  const handleManageSubscription = () => {
    console.log('Manage subscription');
    // Navigate to subscription management
  };

  return (
    <Card
      className="dashboard-card"
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <CrownOutlined />
          Subscription
        </div>
      }
      size="small"
    >
      <Spin spinning={loading}>
        {subscription ? (
          <div>
            <div className="subscription-plan">
              <Tag 
                color={getPlanColor(subscription.plan)}
                style={{ 
                  fontSize: '14px', 
                  padding: '4px 12px',
                  borderRadius: '12px',
                  marginBottom: '8px'
                }}
              >
                {subscription.plan}
              </Tag>
              <Tag 
                color={subscription.status === 'active' ? 'success' : 'warning'}
                style={{ marginLeft: '8px' }}
              >
                {subscription.status}
              </Tag>
            </div>

            <div className="subscription-features">
              {subscription.features.map((feature, index) => (
                <div key={index} className="subscription-feature">
                  <CheckCircleOutlined />
                  {feature}
                </div>
              ))}
            </div>

            <div style={{ 
              background: '#fafafa', 
              padding: '12px', 
              borderRadius: '8px',
              marginBottom: '16px'
            }}>
              <div style={{ fontSize: '12px', color: '#8c8c8c', marginBottom: '4px' }}>
                Plan Limits
              </div>
              <div style={{ fontSize: '13px', color: '#595959' }}>
                <div>Tournaments: {subscription.maxTournaments}</div>
                <div>Players: {subscription.maxPlayers}</div>
              </div>
            </div>

            <div className="subscription-renewal">
              <ClockCircleOutlined style={{ marginRight: '4px', color: '#8c8c8c' }} />
              Renews on {formatDate(subscription.renewalDate)}
            </div>

            <div style={{ 
              display: 'flex', 
              gap: '8px', 
              marginTop: '16px',
              justifyContent: 'space-between'
            }}>
              <Button 
                size="small"
                style={{ flex: 1 }}
                onClick={handleManageSubscription}
              >
                Manage
              </Button>
              <Button 
                type="primary"
                size="small"
                icon={<ArrowUpOutlined />}
                style={{ 
                  flex: 1,
                  background: '#E5B300', 
                  borderColor: '#E5B300' 
                }}
                onClick={handleUpgrade}
              >
                Upgrade
              </Button>
            </div>
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <CrownOutlined style={{ fontSize: '32px', color: '#d9d9d9', marginBottom: '12px' }} />
            <div style={{ color: '#8c8c8c', marginBottom: '16px' }}>
              No active subscription
            </div>
            <Button 
              type="primary"
              style={{ 
                background: '#E5B300', 
                borderColor: '#E5B300' 
              }}
              onClick={handleUpgrade}
            >
              Choose Plan
            </Button>
          </div>
        )}
      </Spin>
    </Card>
  );
};

export default SubscriptionCard;