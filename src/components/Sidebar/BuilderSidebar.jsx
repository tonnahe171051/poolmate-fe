import React from "react";
import { useNavigate } from "react-router-dom";
import {
  HomeOutlined,
  EyeOutlined,
  AppstoreOutlined,
  UserOutlined,
  BellOutlined,
  ThunderboltOutlined,
  CalendarOutlined,
  TrophyOutlined,
  BarChartOutlined,
  DollarOutlined,
  SettingOutlined,
} from "@ant-design/icons";
import "./builderSidebar.css";

const BuilderSidebar = ({ tournamentId, activePage }) => {
  const navigate = useNavigate();

  const menuItems = [
    {
      key: "dashboard",
      icon: <HomeOutlined />,
      label: "Dashboard",
      path: `/builder/${tournamentId}/dashboard`,
    },
    {
      key: "viewer",
      icon: <EyeOutlined />,
      label: "Viewer",
      path: `/builder/${tournamentId}/viewer`,
    },
    {
      key: "bracket",
      icon: <AppstoreOutlined />,
      label: "Bracket",
      path: `/builder/${tournamentId}/bracket`,
    },
    {
      key: "players",
      icon: <UserOutlined />,
      label: "Players",
      path: `/builder/${tournamentId}/players`,
    },
    {
      key: "notifications",
      icon: <BellOutlined />,
      label: "Notifications",
      path: `/builder/${tournamentId}/notifications`,
    },
    {
      key: "quick-actions",
      icon: <ThunderboltOutlined />,
      label: "Quick Actions",
      path: `/builder/${tournamentId}/quick-actions`,
    },
    {
      key: "schedule",
      icon: <CalendarOutlined />,
      label: "Schedule",
      path: `/builder/${tournamentId}/schedule`,
    },
    {
      key: "tournament",
      icon: <TrophyOutlined />,
      label: "Tournament",
      path: `/builder/${tournamentId}/details`,
    },
    {
      key: "statistics",
      icon: <BarChartOutlined />,
      label: "Statistics",
      path: `/builder/${tournamentId}/statistics`,
    },
    {
      key: "payouts",
      icon: <DollarOutlined />,
      label: "Payouts",
      path: `/builder/${tournamentId}/payouts`,
    },
    {
      key: "settings",
      icon: <SettingOutlined />,
      label: "Settings",
      path: `/builder/${tournamentId}/settings`,
    },
  ];

  const handleNavigate = (path) => {
    navigate(path);
  };

  return (
    <div className="builder-sidebar">
      <div className="builder-sidebar__content">
        {menuItems.map((item) => (
          <div
            key={item.key}
            className={`sidebar-item ${activePage === item.key ? "active" : ""}`}
            onClick={() => handleNavigate(item.path)}
            title={item.label}
          >
            <div className="sidebar-item__icon">{item.icon}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default BuilderSidebar;
