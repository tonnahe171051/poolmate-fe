import React from "react";
import { NavLink } from "react-router-dom";
import {
  UserOutlined,
  MessageOutlined,
  FileTextOutlined,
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
    key: "social-feed",
    icon: <MessageOutlined />,
    label: "Social Feed",
    path: "/post",
  },
  {
    key: "activities",
    icon: <FileTextOutlined />,
    label: "Activities & stats",
    path: "/activities",
  },
];

const ProfileSidebar = () => {
  return (
    <div className={styles["profile-sidebar"]}>
      <div className={styles["sidebar-header"]}>
        <div className={styles["sidebar-header-item"]}>
          <UserOutlined
            className={styles["sidebar-icon"] + " " + styles["key-icon"]}
          />
          <span
            className={styles["sidebar-text"] + " " + styles["dashboard-text"]}
          >
            Dashboard
          </span>
        </div>
      </div>

      <div className={styles["sidebar-menu"]}>
        {sidebarItems.map((item) => (
          <NavLink
            key={item.key}
            to={item.path}
            className={styles["sidebar-item"]}
            activeClassName={styles.active}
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
