import React from "react";
import { Row, Col, Card, Button } from "antd";
import {
  RobotOutlined,
  MessageOutlined,
  ThunderboltOutlined,
  SafetyOutlined,
  ClockCircleOutlined,
  SendOutlined,
} from "@ant-design/icons";
import "./ChatBotSection.css";

const ChatBotSection = ({ onOpenChat }) => {
  const features = [
    {
      icon: <ThunderboltOutlined />,
      title: "Instant Response",
      description: "Get immediate answers to all your questions",
    },
    {
      icon: <ClockCircleOutlined />,
      title: "24/7 Support",
      description: "Always ready to serve you at any time",
    },
    {
      icon: <SafetyOutlined />,
      title: "Accurate Information",
      description: "Providing reliable and up-to-date information",
    },
  ];

  return (
    <section className="chatbot-section">
      <div className="chatbot-section-container">
        <Row gutter={[48, 48]} align="middle">
          <Col xs={24} lg={12}>
            <div className="chatbot-section-content">
              <div className="chatbot-section-badge">
                <RobotOutlined /> AI Assistant
              </div>
              <h2 className="chatbot-section-title">
                PoolMate AI Assistant
                <span className="chatbot-section-highlight"> Intelligence</span>
              </h2>
              <p className="chatbot-section-description">
                Experience smart customer support with our AI chatbot. Get
                instant answers to all questions about tournaments,
                registration, and much more.
              </p>

              <div className="chatbot-features-list">
                {features.map((feature, index) => (
                  <div key={index} className="chatbot-feature-item">
                    <div className="chatbot-feature-icon">{feature.icon}</div>
                    <div className="chatbot-feature-content">
                      <h4>{feature.title}</h4>
                      <p>{feature.description}</p>
                    </div>
                  </div>
                ))}
              </div>

              <Button
                type="primary"
                size="large"
                icon={<MessageOutlined />}
                onClick={onOpenChat}
                className="chatbot-cta-button"
              >
                Start chatting now
              </Button>
            </div>
          </Col>

          <Col xs={24} lg={12}>
            <div className="chatbot-section-visual">
              <Card className="chatbot-demo-card">
                <div className="chatbot-demo-header">
                  <RobotOutlined className="chatbot-demo-icon" />
                  <div>
                    <strong>PoolMate AI</strong>
                    <p>Online</p>
                  </div>
                </div>
                <div className="chatbot-demo-messages">
                  <div className="chatbot-demo-message bot">
                    <div className="chatbot-demo-bubble">
                      Hello! I'm PoolMate AI assistant. How can I help you?
                    </div>
                  </div>
                  <div className="chatbot-demo-message user">
                    <div className="chatbot-demo-bubble">
                      How do I register for a tournament?
                    </div>
                  </div>
                  <div className="chatbot-demo-message bot">
                    <div className="chatbot-demo-bubble">
                      To register for a tournament: <br />
                      1. Log in to your account <br />
                      2. Select the tournament you want to join <br />
                      3. Click "Register" and complete the information
                    </div>
                  </div>
                </div>
                <div className="chatbot-demo-input">
                  <input placeholder="Type a message..." disabled />
                  <Button type="primary" icon={<SendOutlined />} disabled />
                </div>
              </Card>
              <div className="chatbot-visual-decoration">
                <div className="chatbot-float-icon chatbot-float-1">💬</div>
                <div className="chatbot-float-icon chatbot-float-2">🤖</div>
                <div className="chatbot-float-icon chatbot-float-3">⚡</div>
              </div>
            </div>
          </Col>
        </Row>
      </div>
    </section>
  );
};

export default ChatBotSection;
