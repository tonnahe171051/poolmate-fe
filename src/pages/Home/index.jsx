import React from "react";
import { Layout } from "antd";
import HeroSection from "./components/HeroSection";
import FeaturesSection from "./components/FeaturesSection";
import "./home.css";
import ChatBotSection from "./components/ChatBotSection";

const { Content } = Layout;

const HomePage = ({ chatBotRef }) => {
  // Function to open chat popup
  const handleOpenChat = () => {
    if (chatBotRef?.current?.openChat) {
      chatBotRef.current.openChat();
    }
  };

  return (
    <Content className="home-page">
      <HeroSection />
      <ChatBotSection onOpenChat={handleOpenChat} />
      <FeaturesSection />
    </Content>
  );
};

export default HomePage;
