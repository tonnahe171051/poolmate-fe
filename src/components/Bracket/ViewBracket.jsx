import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  SingleEliminationBracket,
  DoubleEliminationBracket,
  Match,
  SVGViewer,
  MATCH_STATES,
  createTheme,
} from "@g-loot/react-tournament-brackets";
import { Alert, Tag } from "antd";
import { antdTheme } from "../../theme/antdTheme";
import { useDrop } from "react-dnd";
const ViewBracket = ({
  mode = "single",
  players = [],
  seedMethod = "sequential",
  doubleFinals = false,
  styleOptions,
  bracketSize = 16,
  empty = false,
  onAssignPlayer,
  isInteractive = false,
  onMatchClick, // NEW: Add match click handler
  filterMode = "all", // NEW: Add filter mode
  apiData, // NEW: Add API data for rendering actual matches
}) => {
  const containerRef = useRef(null);
  const [size, setSize] = useState({ width: 600, height: 500 });

  // Resize observer
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      const { width, height } = entry.contentRect;
      setSize((prev) => {
        const w = Math.max(500, Math.floor(width));
        const h = Math.max(400, Math.floor(height));
        if (Math.abs(prev.width - w) > 1 || Math.abs(prev.height - h) > 1) {
          return { width: w, height: h };
        }
        return prev;
      });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const nextPow2 = (n) => {
    if (n < 1) return 1;
    let p = 1;
    while (p < n) p <<= 1;
    return p;
  };

  // Format datetime to "HH:mm - DD-MM-YYYY"
  const formatMatchTime = (dateString) => {
    if (!dateString) return null;

    try {
      const date = new Date(dateString);

      // Check if valid date
      if (isNaN(date.getTime())) return null;

      const hours = date.getHours().toString().padStart(2, "0");
      const minutes = date.getMinutes().toString().padStart(2, "0");
      const day = date.getDate().toString().padStart(2, "0");
      const month = (date.getMonth() + 1).toString().padStart(2, "0");
      const year = date.getFullYear();

      return `${hours}:${minutes} - ${day}-${month}-${year}`;
    } catch (error) {
      console.error("Error formatting date:", error);
      return null;
    }
  };

  // Get match status display text
  const getMatchStatusText = (status) => {
    switch (status) {
      case "NotStarted":
        return "Not Started";
      case "InProgress":
        return "In Progress";
      case "Completed":
        return "Completed";
      case "Cancelled":
        return "Cancelled";
      default:
        return "";
    }
  };

  // Get status tag color for Ant Design Tag
  const getStatusTagColor = (status) => {
    switch (status) {
      case "NotStarted":
        return "default";
      case "InProgress":
        return "processing";
      case "Completed":
        return "success";
      case "Cancelled":
        return "error";
      default:
        return "default";
    }
  };

  const seededPlayers = useMemo(() => {
    const base = (players || []).map((p, idx) => {
      const player = {
        id: p?.id ?? String(idx + 1),
        name: p?.name ?? `Player ${idx + 1}`,
        seed: p?.seed ?? idx + 1,
      };
      return player;
    });

    return base;
  }, [players]);

  // Build Single Elimination matches from API data or generate from players
  const singleMatches = useMemo(() => {
    try {
      // If we have API data, use it to build matches
      if (apiData?.brackets && apiData.brackets.length > 0) {
        console.log("📊 Building bracket from API data...");

        // Get winners bracket (or first bracket)
        const winnersBracket =
          apiData.brackets.find((b) => b.bracketSide === "Winners") ||
          apiData.brackets[0];

        if (!winnersBracket?.rounds || winnersBracket.rounds.length === 0) {
          console.warn("No rounds found in API data");
          return [];
        }

        // Convert API rounds to bracket library format
        const allRounds = winnersBracket.rounds.map((round, roundIndex) => {
          return round.matches.map((apiMatch, matchIndex) => {
            // Convert API match to library format
            const participant1 = apiMatch.player1
              ? {
                  id: apiMatch.player1.tpId || `p1-${apiMatch.id}`,
                  name: apiMatch.player1.name || "TBD",
                  isWinner: apiMatch.winner?.tpId === apiMatch.player1.tpId,
                  status: null,
                  resultText: apiMatch.scoreP1?.toString() || null,
                }
              : {
                  id: `tbd-p1-${apiMatch.id}`,
                  name: "TBD",
                  isWinner: false,
                  status: null,
                  resultText: null,
                };

            const participant2 = apiMatch.player2
              ? {
                  id: apiMatch.player2.tpId || `p2-${apiMatch.id}`,
                  name: apiMatch.player2.name || "TBD",
                  isWinner: apiMatch.winner?.tpId === apiMatch.player2.tpId,
                  status: null,
                  resultText: apiMatch.scoreP2?.toString() || null,
                }
              : {
                  id: `tbd-p2-${apiMatch.id}`,
                  name: "TBD",
                  isWinner: false,
                  status: null,
                  resultText: null,
                };

            const statusText = getMatchStatusText(apiMatch.status);
            const matchName = statusText
              ? `Match ${apiMatch.positionInRound} ${statusText}`
              : `Match ${apiMatch.positionInRound}`;

            return {
              id: apiMatch.id,
              matchId: apiMatch.id, // Store original match ID
              roundNo: apiMatch.roundNo,
              positionInRound: apiMatch.positionInRound,
              bracket: apiMatch.bracket,
              status: apiMatch.status,
              name: matchName,
              tournamentRoundText: `${apiMatch.roundNo}`,
              startTime: apiMatch.scheduledUtc || null,
              state:
                apiMatch.status === "Completed"
                  ? MATCH_STATES.DONE
                  : MATCH_STATES.SCHEDULED,
              participants: [participant1, participant2],
              nextMatchId: apiMatch.nextWinnerMatchId || null,
              // Store all API data for modal
              apiMatchData: apiMatch,
            };
          });
        });

        console.log(`✅ Built ${allRounds.length} rounds from API`);
        return allRounds;
      }

      // Original logic for generating matches from players
      const count = seededPlayers.length;

      // Validate and normalize bracketSize
      let validBracketSize = bracketSize;
      if (
        !validBracketSize ||
        validBracketSize < 2 ||
        isNaN(validBracketSize)
      ) {
        validBracketSize = Math.max(4, nextPow2(Math.max(count, 2)));
      }

      // Ensure bracketSize is power of 2
      const brSize = nextPow2(validBracketSize);

      // Validate brSize
      if (brSize < 2 || isNaN(brSize)) {
        console.error("Invalid bracket size:", brSize);
        return [];
      }

      // Build participants array
      const participants = [];
      if (empty) {
        // For empty/manual mode, populate with assigned players
        console.log(" Building empty bracket with assignments...");
        for (let i = 0; i < brSize; i++) {
          // Find player assigned to this slot (seed matches slot + 1)
          const assignedPlayer = seededPlayers.find((p) => p.seed === i + 1);

          if (assignedPlayer) {
            console.log(`   Slot ${i} (Seed ${i + 1}): ${assignedPlayer.name}`);
            participants.push({
              id: assignedPlayer.id,
              name: assignedPlayer.name,
              seed: assignedPlayer.seed,
            });
          } else {
            console.log(`  ⚪ Slot ${i} (Seed ${i + 1}): TBD`);
            participants.push({
              id: `empty-${i}`,
              name: "TBD",
              seed: i + 1,
            });
          }
        }
      } else {
        // For preview mode, use players sequentially
        for (let i = 0; i < brSize; i++) {
          if (i < count) {
            participants.push(seededPlayers[i]);
          } else {
            participants.push({ id: `tbd-${i}`, name: "TBD" });
          }
        }
      }

      const rounds = Math.log2(brSize);

      // Validate rounds
      if (!Number.isFinite(rounds) || rounds < 1) {
        console.error("Invalid rounds calculation:", rounds);
        return [];
      }

      const allRounds = [];

      for (let r = 0; r < rounds; r++) {
        const matchCount = brSize / Math.pow(2, r + 1);
        const roundMatches = [];

        for (let m = 0; m < matchCount; m++) {
          const matchId = `r${r}-m${m}`;
          if (r === 0) {
            // First round - use participants
            const p1 = participants[m * 2] || { id: "tbd", name: "TBD" };
            const p2 = participants[m * 2 + 1] || { id: "tbd", name: "TBD" };

            console.log(`Match ${matchId}: ${p1.name} vs ${p2.name}`);

            roundMatches.push({
              id: matchId,
              name: `Round ${r + 1} - Match ${m + 1}`,
              tournamentRoundText: `${r + 1}`,
              startTime: null,
              state: MATCH_STATES.DONE,
              participants: [
                {
                  id: p1.id,
                  name: p1.name,
                  isWinner: false,
                  status: null,
                  resultText: null,
                },
                {
                  id: p2.id,
                  name: p2.name,
                  isWinner: false,
                  status: null,
                  resultText: null,
                },
              ],
              nextMatchId:
                r < rounds - 1 ? `r${r + 1}-m${Math.floor(m / 2)}` : null,
            });
          } else {
            // Subsequent rounds - TBD
            roundMatches.push({
              id: matchId,
              name: `Round ${r + 1} - Match ${m + 1}`,
              tournamentRoundText: `${r + 1}`,
              startTime: null,
              state: MATCH_STATES.DONE,
              participants: [
                { id: "tbd", name: "TBD", isWinner: false, status: null },
                { id: "tbd", name: "TBD", isWinner: false, status: null },
              ],
              nextMatchId:
                r < rounds - 1 ? `r${r + 1}-m${Math.floor(m / 2)}` : null,
            });
          }
        }
        allRounds.push(roundMatches);
      }

      return allRounds;
    } catch (error) {
      console.error(" Error building single matches:", error);
      return [];
    }
  }, [seededPlayers, bracketSize, empty, apiData]);

  // Custom match component with Digital Pool style
  const CustomStyledMatch = (props) => {
    const { match } = props;

    // Add click handler
    const handleMatchClick = (e) => {
      e?.stopPropagation();
      if (onMatchClick && match) {
        if (match.apiMatchData) {
          onMatchClick(match.apiMatchData);
        } else {
          onMatchClick(match);
        }
      }
    };

    const participant1 = match?.participants?.[0];
    const participant2 = match?.participants?.[1];
    const status = match.apiMatchData?.status;
    const statusText = status ? getMatchStatusText(status) : "";
    const statusColor = status ? getStatusTagColor(status) : "default";

    return (
      <div
        style={{
          position: "relative",
          cursor: onMatchClick ? "pointer" : "default",
          width: "100%",
          height: "auto",
          minHeight: "100%",
          display: "flex",
          alignItems: "center",
          gap: "8px",
        }}
        onClick={handleMatchClick}
        role="button"
        tabIndex={0}
        onKeyPress={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            handleMatchClick(e);
          }
        }}
      >
        {/* Match Number - Outside left */}
        <div
          style={{
            fontSize: "14px",
            fontWeight: "700",
            color: "#E5B300",
            minWidth: "24px",
            textAlign: "center",
          }}
        >
          {match.apiMatchData?.positionInRound || ""}
        </div>

        <div
          style={{
            background: "#fff",
            border: "2px solid #E5B300",
            borderRadius: "6px",
            padding: "6px 10px",
            paddingTop: statusText ? "22px" : "6px",
            paddingBottom: "6px",
            minHeight: "85px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            boxShadow: "0 2px 4px rgba(0,0,0,0.08)",
            flex: 1,
            position: "relative",
            overflow: "visible",
          }}
        >
          {/* Status Badge - Top Right */}
          {statusText && (
            <Tag
              color={statusColor}
              style={{
                position: "absolute",
                top: "4px",
                right: "4px",
                margin: 0,
                fontSize: "10px",
                lineHeight: "16px",
                padding: "0 6px",
                zIndex: 1,
              }}
            >
              {statusText}
            </Tag>
          )}

          {/* Player 1 Row */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "2px 0",
              borderBottom: "1px solid #e0e0e0",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                flex: 1,
              }}
            >
              <span
                style={{
                  background: participant1?.isWinner ? "#E5B300" : "#f5f5f5",
                  color: participant1?.isWinner ? "#fff" : "#666",
                  padding: "1px 6px",
                  borderRadius: "3px",
                  fontSize: "11px",
                  fontWeight: "600",
                  minWidth: "24px",
                  textAlign: "center",
                }}
              >
                1
              </span>
              <span
                style={{
                  fontSize: "13px",
                  fontWeight: participant1?.isWinner ? "700" : "500",
                  color: participant1?.isWinner ? "#1a1a1a" : "#333",
                  flex: 1,
                }}
              >
                {participant1?.name || "TBD"}
              </span>
            </div>
            <span
              style={{
                fontSize: "15px",
                fontWeight: "700",
                color: participant1?.isWinner ? "#E5B300" : "#666",
                minWidth: "20px",
                textAlign: "right",
              }}
            >
              {participant1?.resultText || "0"}
            </span>
          </div>

          {/* Player 2 Row */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "2px 0",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                flex: 1,
              }}
            >
              <span
                style={{
                  background: participant2?.isWinner ? "#E5B300" : "#f5f5f5",
                  color: participant2?.isWinner ? "#fff" : "#666",
                  padding: "1px 6px",
                  borderRadius: "3px",
                  fontSize: "11px",
                  fontWeight: "600",
                  minWidth: "24px",
                  textAlign: "center",
                }}
              >
                2
              </span>
              <span
                style={{
                  fontSize: "13px",
                  fontWeight: participant2?.isWinner ? "700" : "500",
                  color: participant2?.isWinner ? "#1a1a1a" : "#333",
                  flex: 1,
                }}
              >
                {participant2?.name || "TBD"}
              </span>
            </div>
            <span
              style={{
                fontSize: "15px",
                fontWeight: "700",
                color: participant2?.isWinner ? "#E5B300" : "#666",
                minWidth: "20px",
                textAlign: "right",
              }}
            >
              {participant2?.resultText || "0"}
            </span>
          </div>

          {/* Match Info Footer */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginTop: "2px",
              paddingTop: "2px",
              borderTop: "1px solid #e0e0e0",
            }}
          >
            <span style={{ fontSize: "10px", color: "#999" }}>
              {match.startTime || "Not Scheduled"}
            </span>
          </div>
        </div>
      </div>
    );
  };

  // Simple clickable match component (without drag-drop)
  const ClickableMatch = (props) => {
    const { match, ...restProps } = props;

    // Enhance match participants for non-API matches
    const enhancedMatch = useMemo(() => {
      if (!match || !match.participants) return match;

      return {
        ...match,
        participants: match.participants.map((participant) => {
          if (!participant) return participant;

          return {
            ...participant,
          };
        }),
      };
    }, [match]);

    // Always use custom styled match when we have API data
    if (apiData && match) {
      return <CustomStyledMatch match={match} />;
    }

    // Add click handler
    const handleMatchClick = (e) => {
      e?.stopPropagation();
      if (onMatchClick && match) {
        // If match has API data stored, use it directly
        if (match.apiMatchData) {
          onMatchClick(match.apiMatchData);
        } else {
          // Otherwise try to find the actual match data from API
          const actualMatch = findActualMatch(match.id || match.matchId);
          if (actualMatch) {
            onMatchClick(actualMatch);
          } else {
            onMatchClick(match);
          }
        }
      }
    };

    return (
      <div
        style={{
          position: "relative",
          cursor: onMatchClick ? "pointer" : "default",
        }}
        onClick={handleMatchClick}
        role="button"
        tabIndex={0}
        onKeyPress={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            handleMatchClick(e);
          }
        }}
      >
        <Match {...restProps} match={enhancedMatch} />
      </div>
    );
  };

  // Custom Match Component for interactive mode with Drop functionality
  const InteractiveMatch = (props) => {
    const { match } = props;

    // MOVED: Enhance match participants FIRST (before any conditional logic)
    const enhancedMatch = useMemo(() => {
      if (!match || !match.participants) return match;

      return {
        ...match,
        participants: match.participants.map((participant) => {
          if (!participant) return participant;

          return {
            ...participant,
          };
        }),
      };
    }, [match]);

    // Check if this match is droppable (only first round in single, or first round of upper bracket in double)
    const isDroppable = useMemo(() => {
      if (!isInteractive || !match?.id) return false;

      // Don't allow drops in losers bracket
      if (match.id.startsWith("LB-") || match.id.startsWith("grand-finals")) {
        return false;
      }

      // Only allow drops in round 0 (first round)
      const roundMatch = match.id.match(/^r(\d+)-m\d+$/);
      if (roundMatch) {
        const roundNumber = parseInt(roundMatch[1]);
        return roundNumber === 0; // Only first round
      }

      return false;
    }, [match?.id]);

    // Setup drop zones - but only if droppable
    const [{ isOver: isOverP1 }, dropP1] = useDrop(
      () => ({
        accept: "PLAYER",
        canDrop: () => isDroppable,
        drop: (item) => {
          if (!isDroppable) {
            console.warn("⚠️ Cannot drop in this match:", match.id);
            return;
          }

          if (onAssignPlayer && match?.id) {
            const matchIndex = parseInt(match.id.split("-m")[1]);
            const slotPosition = matchIndex * 2;
            console.log("🎯 Dropping player in top slot:", {
              matchId: match.id,
              matchIndex,
              slotPosition,
              playerId: item.player.id,
            });
            onAssignPlayer(slotPosition, item.player.id);
          }
        },
        collect: (monitor) => ({
          isOver: monitor.isOver() && monitor.canDrop(),
        }),
      }),
      [match?.id, isDroppable, onAssignPlayer]
    );

    const [{ isOver: isOverP2 }, dropP2] = useDrop(
      () => ({
        accept: "PLAYER",
        canDrop: () => isDroppable,
        drop: (item) => {
          if (!isDroppable) {
            console.warn("⚠️ Cannot drop in this match:", match.id);
            return;
          }

          if (onAssignPlayer && match?.id) {
            const matchIndex = parseInt(match.id.split("-m")[1]);
            const slotPosition = matchIndex * 2 + 1;
            console.log("🎯 Dropping player in bottom slot:", {
              matchId: match.id,
              matchIndex,
              slotPosition,
              playerId: item.player.id,
            });
            onAssignPlayer(slotPosition, item.player.id);
          }
        },
        collect: (monitor) => ({
          isOver: monitor.isOver() && monitor.canDrop(),
        }),
      }),
      [match?.id, isDroppable, onAssignPlayer]
    );

    // Add safety check AFTER all hooks
    if (!match || !match.participants) {
      return null;
    }

    // Add click handler
    const handleMatchClick = (e) => {
      e?.stopPropagation();
      if (onMatchClick && match) {
        // If match has API data stored, use it directly
        if (match.apiMatchData) {
          onMatchClick(match.apiMatchData);
        } else {
          // Otherwise try to find the actual match data from API
          const actualMatch = findActualMatch(match.id || match.matchId);
          if (actualMatch) {
            onMatchClick(actualMatch);
          } else {
            onMatchClick(match);
          }
        }
      }
    };

    // If not interactive, render with Digital Pool style
    if (!isInteractive) {
      const participant1 = enhancedMatch?.participants?.[0];
      const participant2 = enhancedMatch?.participants?.[1];

      return (
        <div
          style={{
            position: "relative",
            cursor: onMatchClick ? "pointer" : "default",
            width: "100%",
            height: "auto",
            minHeight: "100%",
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}
          onClick={handleMatchClick}
          role="button"
          tabIndex={0}
          onKeyPress={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              handleMatchClick(e);
            }
          }}
        >
          {/* Match Number - Outside left */}
          <div
            style={{
              fontSize: "14px",
              fontWeight: "700",
              color: "#E5B300",
              minWidth: "24px",
              textAlign: "center",
            }}
          >
            {enhancedMatch.id
              ? enhancedMatch.id.split("-m")[1]
                ? parseInt(enhancedMatch.id.split("-m")[1]) + 1
                : ""
              : ""}
          </div>

          <div
            style={{
              background: "#fff",
              border: "2px solid #E5B300",
              borderRadius: "6px",
              padding: "6px 10px",
              minHeight: "85px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              boxShadow: "0 2px 4px rgba(0,0,0,0.08)",
              flex: 1,
              position: "relative",
              overflow: "visible",
            }}
          >
            {/* Player 1 Row */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "2px 0",
                borderBottom: "1px solid #e0e0e0",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  flex: 1,
                }}
              >
                <span
                  style={{
                    background: participant1?.isWinner ? "#E5B300" : "#f5f5f5",
                    color: participant1?.isWinner ? "#fff" : "#666",
                    padding: "1px 6px",
                    borderRadius: "3px",
                    fontSize: "11px",
                    fontWeight: "600",
                    minWidth: "24px",
                    textAlign: "center",
                  }}
                >
                  1
                </span>
                <span
                  style={{
                    fontSize: "13px",
                    fontWeight: participant1?.isWinner ? "700" : "500",
                    color: participant1?.isWinner ? "#1a1a1a" : "#333",
                    flex: 1,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                  title={participant1?.name || "TBD"}
                >
                  {participant1?.name || "TBD"}
                </span>
              </div>
              <span
                style={{
                  fontSize: "15px",
                  fontWeight: "700",
                  color: participant1?.isWinner ? "#E5B300" : "#666",
                  minWidth: "20px",
                  textAlign: "right",
                }}
              >
                {participant1?.resultText || "-"}
              </span>
            </div>

            {/* Player 2 Row */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "2px 0",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  flex: 1,
                }}
              >
                <span
                  style={{
                    background: participant2?.isWinner ? "#E5B300" : "#f5f5f5",
                    color: participant2?.isWinner ? "#fff" : "#666",
                    padding: "1px 6px",
                    borderRadius: "3px",
                    fontSize: "11px",
                    fontWeight: "600",
                    minWidth: "24px",
                    textAlign: "center",
                  }}
                >
                  2
                </span>
                <span
                  style={{
                    fontSize: "13px",
                    fontWeight: participant2?.isWinner ? "700" : "500",
                    color: participant2?.isWinner ? "#1a1a1a" : "#333",
                    flex: 1,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                  title={participant2?.name || "TBD"}
                >
                  {participant2?.name || "TBD"}
                </span>
              </div>
              <span
                style={{
                  fontSize: "15px",
                  fontWeight: "700",
                  color: participant2?.isWinner ? "#E5B300" : "#666",
                  minWidth: "20px",
                  textAlign: "right",
                }}
              >
                {participant2?.resultText || "-"}
              </span>
            </div>
          </div>
        </div>
      );
    }

    // If not droppable (losers bracket or later rounds), render with Digital Pool style
    if (!isDroppable) {
      const participant1 = enhancedMatch?.participants?.[0];
      const participant2 = enhancedMatch?.participants?.[1];

      return (
        <div
          style={{
            position: "relative",
            opacity: 0.6,
            cursor: onMatchClick ? "pointer" : "default",
            width: "100%",
            height: "auto",
            minHeight: "100%",
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}
          onClick={handleMatchClick}
          role="button"
          tabIndex={0}
          onKeyPress={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              handleMatchClick(e);
            }
          }}
        >
          {/* Match Number - Outside left */}
          <div
            style={{
              fontSize: "14px",
              fontWeight: "700",
              color: "#E5B300",
              minWidth: "24px",
              textAlign: "center",
            }}
          >
            {enhancedMatch.id
              ? enhancedMatch.id.split("-m")[1]
                ? parseInt(enhancedMatch.id.split("-m")[1]) + 1
                : ""
              : ""}
          </div>

          <div
            style={{
              background: "#fff",
              border: "2px solid #E5B300",
              borderRadius: "6px",
              padding: "6px 10px",
              minHeight: "85px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              boxShadow: "0 2px 4px rgba(0,0,0,0.08)",
              flex: 1,
              position: "relative",
              overflow: "visible",
            }}
          >
            {/* Player 1 Row */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "2px 0",
                borderBottom: "1px solid #e0e0e0",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  flex: 1,
                }}
              >
                <span
                  style={{
                    background: participant1?.isWinner ? "#E5B300" : "#f5f5f5",
                    color: participant1?.isWinner ? "#fff" : "#666",
                    padding: "1px 6px",
                    borderRadius: "3px",
                    fontSize: "11px",
                    fontWeight: "600",
                    minWidth: "24px",
                    textAlign: "center",
                  }}
                >
                  1
                </span>
                <span
                  style={{
                    fontSize: "13px",
                    fontWeight: participant1?.isWinner ? "700" : "500",
                    color: participant1?.isWinner ? "#1a1a1a" : "#333",
                    flex: 1,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                  title={participant1?.name || "TBD"}
                >
                  {participant1?.name || "TBD"}
                </span>
              </div>
              <span
                style={{
                  fontSize: "15px",
                  fontWeight: "700",
                  color: participant1?.isWinner ? "#E5B300" : "#666",
                  minWidth: "20px",
                  textAlign: "right",
                }}
              >
                {participant1?.resultText || "-"}
              </span>
            </div>

            {/* Player 2 Row */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "2px 0",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  flex: 1,
                }}
              >
                <span
                  style={{
                    background: participant2?.isWinner ? "#E5B300" : "#f5f5f5",
                    color: participant2?.isWinner ? "#fff" : "#666",
                    padding: "1px 6px",
                    borderRadius: "3px",
                    fontSize: "11px",
                    fontWeight: "600",
                    minWidth: "24px",
                    textAlign: "center",
                  }}
                >
                  2
                </span>
                <span
                  style={{
                    fontSize: "13px",
                    fontWeight: participant2?.isWinner ? "700" : "500",
                    color: participant2?.isWinner ? "#1a1a1a" : "#333",
                    flex: 1,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                  title={participant2?.name || "TBD"}
                >
                  {participant2?.name || "TBD"}
                </span>
              </div>
              <span
                style={{
                  fontSize: "15px",
                  fontWeight: "700",
                  color: participant2?.isWinner ? "#E5B300" : "#666",
                  minWidth: "20px",
                  textAlign: "right",
                }}
              >
                {participant2?.resultText || "-"}
              </span>
            </div>
          </div>
        </div>
      );
    }

    // Render interactive match with drop zones (only for droppable matches)
    return (
      <div
        style={{
          position: "relative",
          cursor: onMatchClick ? "pointer" : "default",
        }}
        onClick={handleMatchClick}
        role="button"
        tabIndex={0}
        onKeyPress={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            handleMatchClick(e);
          }
        }}
      >
        {/* Drop zone for participant 1 */}
        <div
          ref={dropP1}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "50%",
            backgroundColor:
              isOverP1 && isDroppable
                ? "rgba(24, 144, 255, 0.15)"
                : "transparent",
            border:
              isOverP1 && isDroppable
                ? "2px dashed #1890ff"
                : "2px dashed transparent",
            borderRadius: "4px 4px 0 0",
            zIndex: isOverP1 ? 10 : 1,
            pointerEvents: "auto",
            transition: "all 0.2s",
            cursor: isDroppable ? "copy" : "not-allowed",
          }}
          title="Drop player here"
        />

        {/* Drop zone for participant 2 */}
        <div
          ref={dropP2}
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            width: "100%",
            height: "50%",
            backgroundColor:
              isOverP2 && isDroppable
                ? "rgba(24, 144, 255, 0.15)"
                : "transparent",
            border:
              isOverP2 && isDroppable
                ? "2px dashed #1890ff"
                : "2px dashed transparent",
            borderRadius: "0 0 4px 4px",
            zIndex: isOverP2 ? 10 : 1,
            pointerEvents: "auto",
            transition: "all 0.2s",
            cursor: isDroppable ? "copy" : "not-allowed",
          }}
          title="Drop player here"
        />

        {/* Visual indicator that this match is droppable */}
        <div
          style={{
            position: "absolute",
            top: -8,
            right: -8,
            width: 16,
            height: 16,
            borderRadius: "50%",
            backgroundColor: "#52c41a",
            border: "2px solid white",
            zIndex: 5,
            pointerEvents: "none",
          }}
          title="Drop zone active"
        />

        {/* Actual match component with Digital Pool styling */}
        <div
          style={{
            position: "relative",
            width: "100%",
            height: "auto",
            minHeight: "100%",
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          {/* Match Number - Outside left */}
          <div
            style={{
              fontSize: "14px",
              fontWeight: "700",
              color: "#E5B300",
              minWidth: "24px",
              textAlign: "center",
            }}
          >
            {enhancedMatch.id
              ? enhancedMatch.id.split("-m")[1]
                ? parseInt(enhancedMatch.id.split("-m")[1]) + 1
                : ""
              : ""}
          </div>

          <div
            style={{
              background: "#fff",
              border: "2px solid #E5B300",
              borderRadius: "6px",
              padding: "6px 10px",
              minHeight: "85px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              boxShadow: "0 2px 4px rgba(0,0,0,0.08)",
              flex: 1,
              position: "relative",
              overflow: "visible",
            }}
          >
            {/* Player 1 Row */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "2px 0",
                borderBottom: "1px solid #e0e0e0",
                position: "relative",
                zIndex: 5,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  flex: 1,
                }}
              >
                <span
                  style={{
                    background: enhancedMatch.participants?.[0]?.isWinner
                      ? "#E5B300"
                      : "#f5f5f5",
                    color: enhancedMatch.participants?.[0]?.isWinner
                      ? "#fff"
                      : "#666",
                    padding: "1px 6px",
                    borderRadius: "3px",
                    fontSize: "11px",
                    fontWeight: "600",
                    minWidth: "24px",
                    textAlign: "center",
                  }}
                >
                  1
                </span>
                <span
                  style={{
                    fontSize: "13px",
                    fontWeight: enhancedMatch.participants?.[0]?.isWinner
                      ? "700"
                      : "500",
                    color: enhancedMatch.participants?.[0]?.isWinner
                      ? "#1a1a1a"
                      : "#333",
                    flex: 1,
                  }}
                >
                  {enhancedMatch.participants?.[0]?.name || "TBD"}
                </span>
              </div>
              <span
                style={{
                  fontSize: "15px",
                  fontWeight: "700",
                  color: enhancedMatch.participants?.[0]?.isWinner
                    ? "#E5B300"
                    : "#666",
                  minWidth: "20px",
                  textAlign: "right",
                }}
              >
                {enhancedMatch.participants?.[0]?.resultText || "-"}
              </span>
            </div>

            {/* Player 2 Row */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "2px 0",
                position: "relative",
                zIndex: 5,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  flex: 1,
                }}
              >
                <span
                  style={{
                    background: enhancedMatch.participants?.[1]?.isWinner
                      ? "#E5B300"
                      : "#f5f5f5",
                    color: enhancedMatch.participants?.[1]?.isWinner
                      ? "#fff"
                      : "#666",
                    padding: "1px 6px",
                    borderRadius: "3px",
                    fontSize: "11px",
                    fontWeight: "600",
                    minWidth: "24px",
                    textAlign: "center",
                  }}
                >
                  2
                </span>
                <span
                  style={{
                    fontSize: "13px",
                    fontWeight: enhancedMatch.participants?.[1]?.isWinner
                      ? "700"
                      : "500",
                    color: enhancedMatch.participants?.[1]?.isWinner
                      ? "#1a1a1a"
                      : "#333",
                    flex: 1,
                  }}
                >
                  {enhancedMatch.participants?.[1]?.name || "TBD"}
                </span>
              </div>
              <span
                style={{
                  fontSize: "15px",
                  fontWeight: "700",
                  color: enhancedMatch.participants?.[1]?.isWinner
                    ? "#E5B300"
                    : "#666",
                  minWidth: "20px",
                  textAlign: "right",
                }}
              >
                {enhancedMatch.participants?.[1]?.resultText || "-"}
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Helper to find actual match from API data
  const findActualMatch = (matchId) => {
    if (!apiData?.brackets) return null;

    for (const bracket of apiData.brackets) {
      for (const round of bracket.rounds || []) {
        for (const match of round.matches || []) {
          if (
            match.id === matchId ||
            `r${match.roundNo}-m${match.positionInRound}` === matchId
          ) {
            return match;
          }
        }
      }
    }
    return null;
  };

  // Build Double Elimination matches with proper structure
  const doubleMatches = useMemo(() => {
    if (!singleMatches || singleMatches.length === 0) {
      return { upper: [], lower: [] };
    }

    try {
      // If we have API data with double elimination, build from API
      if (apiData?.brackets && apiData.brackets.length > 1) {
        console.log("📊 Building double elimination from API data...");

        const winnersBracket = apiData.brackets.find(
          (b) => b.bracketSide === "Winners"
        );
        const losersBracket = apiData.brackets.find(
          (b) => b.bracketSide === "Losers"
        );
        const finalsBracket = apiData.brackets.find(
          (b) => b.bracketSide === "Finals"
        );

        const upper = [];
        const lower = [];

        // Build upper bracket from API
        if (winnersBracket?.rounds) {
          winnersBracket.rounds.forEach((round) => {
            round.matches.forEach((apiMatch) => {
              const participant1 = apiMatch.player1
                ? {
                    id: apiMatch.player1.tpId || `p1-${apiMatch.id}`,
                    name: apiMatch.player1.name || "TBD",
                    isWinner: apiMatch.winner?.tpId === apiMatch.player1.tpId,
                    status: null,
                    resultText: apiMatch.scoreP1?.toString() || null,
                  }
                : {
                    id: `tbd-p1-${apiMatch.id}`,
                    name: "TBD",
                    isWinner: false,
                    status: null,
                    resultText: null,
                  };

              const participant2 = apiMatch.player2
                ? {
                    id: apiMatch.player2.tpId || `p2-${apiMatch.id}`,
                    name: apiMatch.player2.name || "TBD",
                    isWinner: apiMatch.winner?.tpId === apiMatch.player2.tpId,
                    status: null,
                    resultText: apiMatch.scoreP2?.toString() || null,
                  }
                : {
                    id: `tbd-p2-${apiMatch.id}`,
                    name: "TBD",
                    isWinner: false,
                    status: null,
                    resultText: null,
                  };

              const statusText = getMatchStatusText(apiMatch.status);
              const matchName = statusText
                ? `Match ${apiMatch.positionInRound} ${statusText}`
                : `Match ${apiMatch.positionInRound}`;

              upper.push({
                id: apiMatch.id,
                matchId: apiMatch.id,
                name: matchName,
                tournamentRoundText: `${apiMatch.roundNo}`,
                startTime: formatMatchTime(apiMatch.scheduledUtc),
                state:
                  apiMatch.status === "Completed"
                    ? MATCH_STATES.DONE
                    : MATCH_STATES.SCHEDULED,
                participants: [participant1, participant2],
                nextMatchId: apiMatch.nextWinnerMatchId || null,
                nextLooserMatchId: apiMatch.nextLoserMatchId || null,
                apiMatchData: apiMatch,
              });
            });
          });
        }

        // Build lower bracket from API
        if (losersBracket?.rounds) {
          losersBracket.rounds.forEach((round) => {
            round.matches.forEach((apiMatch) => {
              const participant1 = apiMatch.player1
                ? {
                    id: apiMatch.player1.tpId || `p1-${apiMatch.id}`,
                    name: apiMatch.player1.name || "TBD",
                    isWinner: apiMatch.winner?.tpId === apiMatch.player1.tpId,
                    status: null,
                    resultText: apiMatch.scoreP1?.toString() || null,
                  }
                : {
                    id: `tbd-p1-${apiMatch.id}`,
                    name: "TBD",
                    isWinner: false,
                    status: null,
                    resultText: null,
                  };

              const participant2 = apiMatch.player2
                ? {
                    id: apiMatch.player2.tpId || `p2-${apiMatch.id}`,
                    name: apiMatch.player2.name || "TBD",
                    isWinner: apiMatch.winner?.tpId === apiMatch.player2.tpId,
                    status: null,
                    resultText: apiMatch.scoreP2?.toString() || null,
                  }
                : {
                    id: `tbd-p2-${apiMatch.id}`,
                    name: "TBD",
                    isWinner: false,
                    status: null,
                    resultText: null,
                  };

              const statusText = getMatchStatusText(apiMatch.status);
              const matchName = statusText
                ? `Match ${apiMatch.positionInRound} ${statusText}`
                : `Match ${apiMatch.positionInRound}`;

              lower.push({
                id: apiMatch.id,
                matchId: apiMatch.id,
                name: matchName,
                tournamentRoundText: `LR ${apiMatch.roundNo}`,
                startTime: formatMatchTime(apiMatch.scheduledUtc),
                state:
                  apiMatch.status === "Completed"
                    ? MATCH_STATES.DONE
                    : MATCH_STATES.SCHEDULED,
                participants: [participant1, participant2],
                nextMatchId: apiMatch.nextWinnerMatchId || null,
                apiMatchData: apiMatch,
              });
            });
          });
        }

        // Add Finals bracket matches to upper bracket (as final match)
        if (finalsBracket?.rounds) {
          finalsBracket.rounds.forEach((round) => {
            round.matches.forEach((apiMatch) => {
              const participant1 = apiMatch.player1
                ? {
                    id: apiMatch.player1.tpId || `p1-${apiMatch.id}`,
                    name: apiMatch.player1.name || "TBD",
                    isWinner: apiMatch.winner?.tpId === apiMatch.player1.tpId,
                    status: null,
                    resultText: apiMatch.scoreP1?.toString() || null,
                  }
                : {
                    id: `tbd-p1-${apiMatch.id}`,
                    name: "TBD",
                    isWinner: false,
                    status: null,
                    resultText: null,
                  };

              const participant2 = apiMatch.player2
                ? {
                    id: apiMatch.player2.tpId || `p2-${apiMatch.id}`,
                    name: apiMatch.player2.name || "TBD",
                    isWinner: apiMatch.winner?.tpId === apiMatch.player2.tpId,
                    status: null,
                    resultText: apiMatch.scoreP2?.toString() || null,
                  }
                : {
                    id: `tbd-p2-${apiMatch.id}`,
                    name: "TBD",
                    isWinner: false,
                    status: null,
                    resultText: null,
                  };

              const statusText = getMatchStatusText(apiMatch.status);
              const matchName = statusText
                ? `Match ${apiMatch.positionInRound} ${statusText}`
                : `Match ${apiMatch.positionInRound}`;

              upper.push({
                id: apiMatch.id,
                matchId: apiMatch.id,
                name: matchName,
                tournamentRoundText: `Finals`,
                startTime: formatMatchTime(apiMatch.scheduledUtc),
                state:
                  apiMatch.status === "Completed"
                    ? MATCH_STATES.DONE
                    : MATCH_STATES.SCHEDULED,
                participants: [participant1, participant2],
                nextMatchId: apiMatch.nextWinnerMatchId || null,
                nextLooserMatchId: apiMatch.nextLoserMatchId || null,
                apiMatchData: apiMatch,
              });
            });
          });
        }

        console.log(
          `✅ Built double elimination: ${upper.length} upper, ${lower.length} lower`
        );
        return { upper, lower };
      }

      // Original logic for generating double elimination from scratch
      // Winners bracket is the same as single elimination
      const upper = singleMatches.flat().map((m) => ({
        ...m,
        nextMatchId: m.nextMatchId || null,
        nextLooserMatchId: null,
      }));

      // Calculate losers bracket structure
      const totalRounds = singleMatches.length;
      const lower = [];

      // Losers bracket has (2 * totalRounds - 1) rounds
      for (let lr = 0; lr < totalRounds * 2 - 1; lr++) {
        const isMinorRound = lr % 2 === 0;
        let matchCount;

        if (isMinorRound) {
          const upperRound = Math.floor(lr / 2);
          matchCount = Math.pow(2, totalRounds - 1 - upperRound);
        } else {
          const upperRound = Math.floor(lr / 2);
          matchCount = Math.pow(2, totalRounds - 2 - upperRound);
        }

        const roundMatches = [];
        for (let m = 0; m < matchCount; m++) {
          const matchId = `LB-R${lr + 1}-M${m + 1}`;
          const match = {
            id: matchId,
            name: `Losers R${lr + 1} - M${m + 1}`,
            tournamentRoundText: `LR ${lr + 1}`,
            startTime: null,
            state: MATCH_STATES.DONE,
            participants: [
              {
                id: `${matchId}-p1`,
                name: "TBD",
                isWinner: false,
                status: null,
                resultText: null,
              },
              {
                id: `${matchId}-p2`,
                name: "TBD",
                isWinner: false,
                status: null,
                resultText: null,
              },
            ],
            nextMatchId: null,
            nextLooserMatchId: null,
          };
          roundMatches.push(match);
        }

        lower.push(...roundMatches);
      }

      // Wire up nextMatchId for losers bracket
      let lowerRoundStart = 0;
      for (let lr = 0; lr < totalRounds * 2 - 2; lr++) {
        const isMinorRound = lr % 2 === 0;
        const upperRound = Math.floor(lr / 2);
        const currentRoundMatchCount = isMinorRound
          ? Math.pow(2, totalRounds - 1 - upperRound)
          : Math.pow(2, totalRounds - 2 - upperRound);

        for (let m = 0; m < currentRoundMatchCount; m++) {
          const currentMatchIndex = lowerRoundStart + m;
          const nextMatchIndex =
            lowerRoundStart + currentRoundMatchCount + Math.floor(m / 2);

          if (lower[currentMatchIndex] && lower[nextMatchIndex]) {
            lower[currentMatchIndex].nextMatchId = lower[nextMatchIndex].id;
          }
        }

        lowerRoundStart += currentRoundMatchCount;
      }

      // Connect upper bracket losers to lower bracket
      for (let ur = 0; ur < totalRounds - 1; ur++) {
        const upperRoundMatches = upper.filter(
          (m) => m.tournamentRoundText === `${ur + 1}`
        );

        upperRoundMatches.forEach((upperMatch, idx) => {
          const targetLowerRoundStart = ur * 2;
          let targetIndex = 0;
          for (let i = 0; i < targetLowerRoundStart; i++) {
            const isMinor = i % 2 === 0;
            const round = Math.floor(i / 2);
            const count = isMinor
              ? Math.pow(2, totalRounds - 1 - round)
              : Math.pow(2, totalRounds - 2 - round);
            targetIndex += count;
          }
          targetIndex += idx;

          if (lower[targetIndex]) {
            upperMatch.nextLooserMatchId = lower[targetIndex].id;
          }
        });
      }

      // Grand Finals
      if (doubleFinals && upper.length > 0 && lower.length > 0) {
        const grandFinalsId = "grand-finals";
        const grandFinals = {
          id: grandFinalsId,
          name: "Grand Finals",
          tournamentRoundText: "Finals",
          startTime: null,
          state: MATCH_STATES.DONE,
          participants: [
            {
              id: `${grandFinalsId}-p1`,
              name: "TBD",
              isWinner: false,
              status: null,
            },
            {
              id: `${grandFinalsId}-p2`,
              name: "TBD",
              isWinner: false,
              status: null,
            },
          ],
          nextMatchId: null,
          nextLooserMatchId: null,
        };

        const lastUpperMatch = upper[upper.length - 1];
        if (lastUpperMatch) {
          lastUpperMatch.nextMatchId = grandFinalsId;
        }

        const lastLowerMatch = lower[lower.length - 1];
        if (lastLowerMatch) {
          lastLowerMatch.nextMatchId = grandFinalsId;
        }

        lower.push(grandFinals);
      }

      return { upper, lower };
    } catch (error) {
      console.error("Error building double elimination bracket:", error);
      return { upper: [], lower: [] };
    }
  }, [singleMatches, doubleFinals, apiData]);

  const renderBracket = () => {
    try {
      // Validate singleMatches
      if (!singleMatches || singleMatches.length === 0) {
        return (
          <Alert
            message="Unable to generate bracket"
            description="Invalid bracket configuration. Please check the bracket size."
            type="warning"
            showIcon
          />
        );
      }

      const svgWrapper = ({ children, ...props }) => (
        <SVGViewer
          width={size.width}
          height={size.height}
          background="#fff"
          SVGBackground="#fff"
          {...props}
        >
          {children}
        </SVGViewer>
      );

      const primary = antdTheme?.token?.colorPrimary || "#E5B300";
      const theme = createTheme({
        textColor: { main: "#35374B", highlighted: "#1f2937", dark: "#111" },
        matchBackground: { wonColor: "#E5B300", lostColor: "#f8fafc" },
        score: {
          background: { wonColor: "#E5B300", lostColor: "#e2e8f0" },
          text: {
            highlightedWonColor: primary,
            highlightedLostColor: "#94a3b8",
          },
        },
        border: { color: "#e5e7eb", highlightedColor: primary },
        roundHeader: { backgroundColor: primary, fontColor: "#fff" },
        connectorColor: "#d9d9d9",
        connectorColorHighlight: primary,
        svgBackground: "#ffffff",
      });

      const options = {
        style: {
          roundHeader: { backgroundColor: primary, fontColor: "#fff" },
          connectorColor: "#d9d9d9",
          connectorColorHighlight: primary,
          matchHeight: 140,
          boxHeight: 130,
          ...(styleOptions || {}),
        },
      };

      // Select appropriate match component based on mode
      let MatchComponent;
      if (isInteractive) {
        // Full interactive mode with drag-drop (requires DndProvider)
        MatchComponent = InteractiveMatch;
      } else if (onMatchClick) {
        // Click-only mode (no drag-drop, no DndProvider needed)
        MatchComponent = ClickableMatch;
      } else {
        // Default match component
        MatchComponent = Match;
      }

      if (mode === "double") {
        const { upper, lower } = doubleMatches;

        if (!upper || upper.length === 0 || !lower || lower.length === 0) {
          return (
            <Alert
              message="Unable to generate double elimination bracket"
              description="Please check the player count and bracket size."
              type="warning"
              showIcon
            />
          );
        }

        return (
          <DoubleEliminationBracket
            matches={doubleMatches}
            matchComponent={MatchComponent}
            svgWrapper={svgWrapper}
            options={options}
            theme={theme}
          />
        );
      }

      // Single Elimination
      const flatMatches = singleMatches.flat();

      if (!flatMatches || flatMatches.length === 0) {
        return (
          <Alert
            message="No matches to display"
            description="Unable to generate bracket with current configuration."
            type="info"
            showIcon
          />
        );
      }

      return (
        <SingleEliminationBracket
          matches={flatMatches}
          matchComponent={MatchComponent}
          svgWrapper={svgWrapper}
          options={options}
          theme={theme}
        />
      );
    } catch (error) {
      console.error("Error rendering bracket:", error);
      return (
        <Alert
          message="Bracket Rendering Error"
          description={`Unable to render bracket: ${error.message}`}
          type="error"
          showIcon
        />
      );
    }
  };

  return (
    <div
      ref={containerRef}
      style={{ width: "100%", height: "100%", minHeight: 420 }}
    >
      {renderBracket()}
    </div>
  );
};

export default ViewBracket;
