import React from "react";
import { Layout } from "antd";
import HeroSection from "./components/HeroSection";
import FeaturesSection from "./components/FeaturesSection";
import AboutSection from "./components/AboutSection";
import "./home.css";
import ChatBotSection from "./components/ChatBotSection";

const { Content } = Layout;

const HomePage = () => {
  return (
    <Content className="home-page">
      <HeroSection />
      <ChatBotSection />
      <FeaturesSection />
      <AboutSection />
    </Content>
  );
};

export default HomePage;
