import React, {
  useState,
  useEffect,
  useRef,
  useImperativeHandle,
  forwardRef,
} from "react";
import { Button, Input, Card, Avatar, Badge, Tooltip } from "antd";
import {
  MessageOutlined,
  SendOutlined,
  CloseOutlined,
  RobotOutlined,
  UserOutlined,
} from "@ant-design/icons";
import "./ChatBot.css";

const ChatBot = forwardRef((props, ref) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "Hello! I'm PoolMate AI assistant. How can I help you?",
      sender: "bot",
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [showIntro, setShowIntro] = useState(true);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  // Expose openChat method to parent components
  useImperativeHandle(ref, () => ({
    openChat: () => {
      setIsOpen(true);
      setShowIntro(false);
    },
  }));

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // Ẩn khung giới thiệu sau 30 giây
    const timer = setTimeout(() => {
      setShowIntro(false);
    }, 30000);
    return () => clearTimeout(timer);
  }, []);

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage = {
      id: messages.length + 1,
      text: inputValue,
      sender: "user",
      timestamp: new Date(),
    };

    setMessages([...messages, userMessage]);
    setInputValue("");
    setIsTyping(true);

    // Simulate AI response
    setTimeout(() => {
      const botMessage = {
        id: messages.length + 2,
        text: "Thank you for your message! This is a sample response from the AI chatbot.",
        sender: "bot",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, botMessage]);
      setIsTyping(false);
    }, 1500);
  };

  const toggleChat = () => {
    setIsOpen(!isOpen);
    setShowIntro(false);
  };

  return (
    <div className="chatbot-container">
      {/* Intro Tooltip */}
      {showIntro && !isOpen && (
        <div className="chatbot-intro">
          <div className="chatbot-intro-content">
            <RobotOutlined className="chatbot-intro-icon" />
            <div className="chatbot-intro-text">
              <strong>PoolMate AI Assistant</strong>
              <p>Hello! How can I help you?</p>
            </div>
            <CloseOutlined
              className="chatbot-intro-close"
              onClick={() => setShowIntro(false)}
            />
          </div>
          <div className="chatbot-intro-arrow"></div>
        </div>
      )}

      {/* Chat Window */}
      {isOpen && (
        <Card className="chatbot-window">
          {/* Header */}
          <div className="chatbot-header">
            <div className="chatbot-header-left">
              <Avatar
                icon={<RobotOutlined />}
                style={{ backgroundColor: "#E5B300" }}
              />
              <div className="chatbot-header-info">
                <strong>PoolMate AI</strong>
                <span className="chatbot-status">
                  <Badge status="success" />
                  Online
                </span>
              </div>
            </div>
            <Button
              type="text"
              icon={<CloseOutlined />}
              onClick={toggleChat}
              className="chatbot-close-btn"
            />
          </div>

          {/* Messages */}
          <div className="chatbot-messages">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`chatbot-message ${
                  message.sender === "user"
                    ? "chatbot-message-user"
                    : "chatbot-message-bot"
                }`}
              >
                {message.sender === "bot" && (
                  <Avatar
                    icon={<RobotOutlined />}
                    size="small"
                    style={{ backgroundColor: "#E5B300" }}
                  />
                )}
                <div className="chatbot-message-content">
                  <div className="chatbot-message-bubble">{message.text}</div>
                  <span className="chatbot-message-time">
                    {message.timestamp.toLocaleTimeString("en-US", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
                {message.sender === "user" && (
                  <Avatar
                    icon={<UserOutlined />}
                    size="small"
                    style={{ backgroundColor: "#52c41a" }}
                  />
                )}
              </div>
            ))}
            {isTyping && (
              <div className="chatbot-message chatbot-message-bot">
                <Avatar
                  icon={<RobotOutlined />}
                  size="small"
                  style={{ backgroundColor: "#E5B300" }}
                />
                <div className="chatbot-typing">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="chatbot-input">
            <Input
              placeholder="Type a message..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onPressEnter={handleSendMessage}
              suffix={
                <Button
                  type="primary"
                  icon={<SendOutlined />}
                  onClick={handleSendMessage}
                  disabled={!inputValue.trim()}
                />
              }
            />
          </div>
        </Card>
      )}

      {/* Floating Button */}
      <Tooltip title="Chat with AI Assistant" placement="left">
        <Badge count={isOpen ? 0 : 1} dot>
          <Button
            type="primary"
            shape="circle"
            size="large"
            icon={isOpen ? <CloseOutlined /> : <MessageOutlined />}
            onClick={toggleChat}
            className="chatbot-bubble"
          />
        </Badge>
      </Tooltip>
    </div>
  );
});

ChatBot.displayName = "ChatBot";

export default ChatBot;
