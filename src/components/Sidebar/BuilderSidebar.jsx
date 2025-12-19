import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Modal, message } from "antd";
import tournamentService from "../../services/tournamentService";
import {
  HomeOutlined,
  EyeOutlined,
  AppstoreOutlined,
  UserOutlined,
  TableOutlined,
} from "@ant-design/icons";
import "./builderSidebar.css";

const BuilderSidebar = ({ tournamentId: propTournamentId, activePage }) => {
  const navigate = useNavigate();
  const { id: paramId } = useParams();
  const tournamentId = propTournamentId || paramId;
  const [isOpen, setIsOpen] = useState(false);

  // Close sidebar when clicking outside on mobile
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isOpen && window.innerWidth <= 768) {
        const sidebar = document.querySelector(".builder-sidebar");
        const hamburger = document.querySelector(".sidebar-hamburger");
        if (
          sidebar &&
          !sidebar.contains(event.target) &&
          !hamburger.contains(event.target)
        ) {
          setIsOpen(false);
        }
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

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
      key: "matches",
      icon: <AppstoreOutlined />,
      label: "Matches",
      path: `/builder/${tournamentId}/matches`,
    },
    {
      key: "players",
      icon: <UserOutlined />,
      label: "Players",
      path: `/builder/${tournamentId}/players`,
    },
    {
      key: "tables",
      icon: <TableOutlined />,
      label: "Tables",
      path: `/builder/${tournamentId}/tables`,
    },
  ];

  const handleNavigate = async (path) => {
    // If navigating to dashboard, check for player count vs bracket size
    if (path.includes("/dashboard")) {
      try {
        // Fetch tournament data to check if started
        const tournament = await tournamentService.getTournamentDetail(
          tournamentId
        );

        // ✅ Only check if tournament is NOT started
        if (!tournament.isStarted) {
          // Fetch players and bracket in parallel
          const [players, bracket] = await Promise.all([
            tournamentService.getTournamentPlayers(tournamentId),
            (async () => {
              try {
                return await tournamentService.getBracket(tournamentId);
              } catch {
                return null;
              }
            })(),
          ]);
          const playerCount = Array.isArray(players) ? players.length : 0;

          // Compute number of distinct players currently assigned in stage 1 matches
          let assignedCount = 0;
          if (
            bracket &&
            Array.isArray(bracket.stages) &&
            bracket.stages.length > 0
          ) {
            const stage1 = bracket.stages[0];
            const assignedSet = new Set();
            (stage1.brackets || []).forEach((bracketSide) => {
              (bracketSide.rounds || []).forEach((round) => {
                (round.matches || []).forEach((m) => {
                  if (m.player1 && m.player1.tpId)
                    assignedSet.add(m.player1.tpId);
                  if (m.player2 && m.player2.tpId)
                    assignedSet.add(m.player2.tpId);
                });
              });
            });
            assignedCount = assignedSet.size;
          }

          // If there is an existing bracket with assigned players, and current tournament players
          // now exceed the assigned players, warn the user to reset the bracket.
          if (assignedCount > 0 && playerCount > assignedCount) {
            const extra = playerCount - assignedCount;
            Modal.confirm({
              title: "Players added since bracket creation",
              content: `There are ${extra} new player(s) that are not present in the current bracket assignments (${assignedCount}). You should reset the bracket before starting the tournament to ensure bracket integrity.`,
              okText: "Reset Bracket",
              cancelText: "Continue Anyway",
              onOk: async () => {
                try {
                  await tournamentService.resetBracket(tournamentId);
                  message.success("Bracket has been reset.");
                  navigate(path);
                } catch (err) {
                  console.error(err);
                  message.error("Failed to reset bracket.");
                }
              },
              onCancel: () => {
                // Continue to dashboard despite mismatch
                navigate(path);
              },
            });
            return;
          }
        }
      } catch (err) {
        console.error("Pre-navigation check failed:", err);
      }
    }

    navigate(path);
  };

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  return (
    <>
      {/* Hamburger Menu Button (Mobile) */}
      <button
        className="sidebar-hamburger"
        onClick={toggleSidebar}
        aria-label="Toggle menu"
      >
        <span></span>
        <span></span>
        <span></span>
      </button>

      {/* Overlay */}
      <div
        className={`sidebar-overlay ${isOpen ? "active" : ""}`}
        onClick={() => setIsOpen(false)}
      />

      {/* Sidebar */}
      <div className={`builder-sidebar ${isOpen ? "open" : ""}`}>
        <div className="builder-sidebar__content">
          {menuItems.map((item) => (
            <div
              key={item.key}
              className={`sidebar-item ${
                activePage === item.key ? "active" : ""
              }`}
              onClick={() => {
                handleNavigate(item.path);
                if (window.innerWidth <= 768) {
                  setIsOpen(false);
                }
              }}
              title={item.label}
            >
              <div className="sidebar-item__icon">{item.icon}</div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

export default BuilderSidebar;
