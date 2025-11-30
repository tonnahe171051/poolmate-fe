import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  SingleEliminationBracket,
  DoubleEliminationBracket,
  Match,
  SVGViewer,
  MATCH_STATES,
  createTheme,
} from "@g-loot/react-tournament-brackets";
import { Alert } from "antd";
import { antdTheme } from "../../theme/antdTheme";
import ClickableMatch from "./components/ClickableMatch";
import InteractiveMatch from "./components/InteractiveMatch";
import {
  nextPow2,
  formatMatchTime,
  getMatchStatusText,
} from "./utils/bracketHelpers";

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
        // building bracket from API data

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

        // built rounds from API
        return allRounds;
      }

      // Original logic for generating matches from players
      const count = seededPlayers.length;

      // Determine highest seed (respect manual slot assignments)
      const highestSeed = seededPlayers.reduce(
        (max, p) => Math.max(max, p?.seed || 0),
        0
      );

      // If we're in empty/manual mode, respect the configured bracketSize
      // supplied by the parent (do not shrink). Otherwise choose an adaptive
      // bracket size: smallest power of two that can hold all players or
      // the highest seed.
      let brSize;
      if (empty) {
        const validBracketSize =
          bracketSize && bracketSize >= 2 && !isNaN(bracketSize)
            ? bracketSize
            : Math.max(4, nextPow2(Math.max(count, 2)));
        brSize = nextPow2(validBracketSize);
      } else {
        const minimalNeeded = Math.max(count, highestSeed, 2);
        brSize = nextPow2(minimalNeeded);
      }

      // Validate brSize
      if (brSize < 2 || isNaN(brSize)) {
        console.error("Invalid bracket size:", brSize);
        return [];
      }

      // Build participants array
      const participants = new Array(brSize).fill(null);

      if (empty) {
        // For empty/manual mode, place players by their seed (slotPosition + 1)
        // building empty bracket with assignments
        for (let i = 0; i < brSize; i++) {
          const assignedPlayer = seededPlayers.find((p) => p.seed === i + 1);
          if (assignedPlayer) {
            // slot assigned
            participants[i] = {
              id: assignedPlayer.id,
              name: assignedPlayer.name,
              seed: assignedPlayer.seed,
            };
          } else {
            // slot TBD
            participants[i] = { id: `empty-${i}`, name: "TBD", seed: i + 1 };
          }
        }
      } else {
        // For preview mode, fill matches in a per-match round-robin manner
        // so we minimize the number of matches that are TBD vs TBD.
        // Strategy: first pass - put one player into the first slot of each
        // match (matchCount = brSize / 2). Second pass - fill the second slot
        // of each match. This spreads players across matches evenly.
        const matchCount = brSize / 2;
        let pIndex = 0;

        // First pass: fill participant1 of each match
        for (let m = 0; m < matchCount && pIndex < count; m++) {
          participants[m * 2] = seededPlayers[pIndex++] || {
            id: `tbd-${m * 2}`,
            name: "TBD",
          };
        }

        // Second pass: fill participant2 of each match
        for (let m = 0; m < matchCount && pIndex < count; m++) {
          participants[m * 2 + 1] = seededPlayers[pIndex++] || {
            id: `tbd-${m * 2 + 1}`,
            name: "TBD",
          };
        }

        // Fill remaining empty slots with TBD
        for (let i = 0; i < brSize; i++) {
          if (!participants[i])
            participants[i] = { id: `tbd-${i}`, name: "TBD" };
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

            // match participants: p1 vs p2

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

  // Build Double Elimination matches with proper structure
  const doubleMatches = useMemo(() => {
    if (!singleMatches || singleMatches.length === 0) {
      return { upper: [], lower: [] };
    }

    try {
      // If we have API data with double elimination, build from API
      if (apiData?.brackets && apiData.brackets.length > 1) {
        // building double elimination from API data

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

        // built double elimination structure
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
        MatchComponent = (props) => (
          <InteractiveMatch
            {...props}
            isInteractive={isInteractive}
            onAssignPlayer={onAssignPlayer}
            onMatchClick={onMatchClick}
            apiData={apiData}
          />
        );
      } else if (onMatchClick) {
        // Click-only mode (no drag-drop, no DndProvider needed)
        MatchComponent = (props) => (
          <ClickableMatch
            {...props}
            onMatchClick={onMatchClick}
            apiData={apiData}
          />
        );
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
