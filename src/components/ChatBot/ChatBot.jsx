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

const N8N_WEBHOOK_URL = "https://poolmate-ai.live/webhook/poolmate";

const ChatBot = forwardRef((props, ref) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "Xin chào! Tôi là trợ lý PoolMate AI . Tôi có thể giúp gì cho bạn",
      sender: "bot",
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [showIntro, setShowIntro] = useState(true);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const [sessionId] = useState(() => `session_${Date.now()}_${Math.random()}`);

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
    const timer = setTimeout(() => {
      setShowIntro(false);
    }, 30000);
    return () => clearTimeout(timer);
  }, []);

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage = {
      id: Date.now(),
      text: inputValue,
      sender: "user",
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    const currentInput = inputValue;
    setInputValue("");
    setIsTyping(true);

    try {
      const response = await fetch(N8N_WEBHOOK_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question: currentInput,
          sessionId: sessionId
        }),
      });

      if (!response.ok) {
        throw new Error(`Lỗi HTTP! Trạng thái: ${response.status}`);
      }

      // Lấy text thuần từ webhook
      const botResponseText = (await response.text()).trim() || "Xin lỗi, tôi gặp sự cố khi xử lý câu hỏi.";

      const botMessage = {
        id: Date.now() + 1,
        text: botResponseText,
        sender: "bot",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, botMessage]);

    } catch (error) {
      console.error("Lỗi khi gửi tin nhắn:", error);
      const errorMessage = {
        id: Date.now() + 1,
        text: "Tôi đang gặp sự cố kết nối. Vui lòng thử lại sau.",
        sender: "bot",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  const toggleChat = () => {
    setIsOpen(!isOpen);
    setShowIntro(false);
  };

  return (
    <div className="chatbot-container">
      {showIntro && !isOpen && (
        <div className="chatbot-intro">
          {/* ...Phần còn lại của JSX giữ nguyên... */}
        </div>
      )}

      {isOpen && (
        <Card className="chatbot-window">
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

          <div className="chatbot-messages">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`chatbot-message ${message.sender === "user"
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