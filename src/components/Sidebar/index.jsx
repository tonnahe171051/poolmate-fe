import React from "react";
import { NavLink } from "react-router-dom";
import {
  UserOutlined,
  MessageOutlined,
  TrophyOutlined,
  TeamOutlined,
} from "@ant-design/icons";
import styles from "./sidebar.module.css";

const sidebarItems = [
  {
    key: "profile",
    icon: <UserOutlined />,
    label: "Profile",
    path: "/profile",
  },
  {
    key: "player-profile",
    icon: <TrophyOutlined />,
    label: "Player Profile",
    path: "/player-profile",
  },
  {
    key: "organizer-profile",
    icon: <TeamOutlined />,
    label: "Organizer Profile",
    path: "/organizer-profile",
  },
  {
    key: "social-feed",
    icon: <MessageOutlined />,
    label: "Social Feed",
    path: "/post",
  },
];

const ProfileSidebar = () => {
  return (
    <div className={styles["profile-sidebar"]}>
      <div className={styles["sidebar-header"]}>
        {/* Removed Dashboard text */}
      </div>

      <div className={styles["sidebar-menu"]}>
        {sidebarItems.map((item) => (
          <NavLink
            key={item.key}
            to={item.path}
            className={({ isActive }) =>
              `${styles["sidebar-item"]} ${isActive ? styles.active : ""}`
            }
          >
            <span className={styles["sidebar-icon"]}>{item.icon}</span>
            <span className={styles["sidebar-text"]}>{item.label}</span>
            <span className={styles.chevron}>›</span>
          </NavLink>
        ))}
      </div>
    </div>
  );
};

export default ProfileSidebar;
