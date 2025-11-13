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
}) => {
  const containerRef = useRef(null);
  const [size, setSize] = useState({ width: 600, height: 500 });
  const [selectedPlayer, setSelectedPlayer] = useState(null);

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

  // Listen for selected player from parent
  useEffect(() => {
    const handlePlayerSelected = (e) => {
      setSelectedPlayer(e.detail);
    };
    window.addEventListener("playerSelected", handlePlayerSelected);
    return () =>
      window.removeEventListener("playerSelected", handlePlayerSelected);
  }, []);

  const nextPow2 = (n) => {
    if (n < 1) return 1;
    let p = 1;
    while (p < n) p <<= 1;
    return p;
  };

  const seededPlayers = useMemo(() => {
    const base = (players || []).map((p, idx) => ({
      id: p?.id ?? String(idx + 1),
      name: p?.name ?? `Player ${idx + 1}`,
      seed: p?.seed ?? idx + 1,
      country: p?.country ?? null,
    }));
    return base;
  }, [players]);

  // Build Single Elimination matches
  const singleMatches = useMemo(() => {
    try {
      const count = seededPlayers.length;

      // Validate and normalize bracketSize
      let validBracketSize = bracketSize;
      if (
        !validBracketSize ||
        validBracketSize < 2 ||
        isNaN(validBracketSize)
      ) {
        validBracketSize = Math.max(4, nextPow2(Math.max(count, 2)));
        console.warn(
          `Invalid bracketSize (${bracketSize}), using ${validBracketSize}`
        );
      }

      // Ensure bracketSize is power of 2
      const brSize = nextPow2(validBracketSize);

      // Validate brSize
      if (brSize < 2 || isNaN(brSize)) {
        console.error("Invalid bracket size:", brSize);
        return [];
      }

      const participants = [];
      if (empty) {
        for (let i = 0; i < brSize; i++) {
          participants.push({ id: `empty-${i}`, name: "TBD" });
        }
      } else {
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
            const p1 = participants[m * 2] || { id: "tbd", name: "TBD" };
            const p2 = participants[m * 2 + 1] || { id: "tbd", name: "TBD" };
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
      console.error("Error building single matches:", error);
      return [];
    }
  }, [seededPlayers, bracketSize, empty]);

  // Custom Match Component for interactive mode
  const InteractiveMatch = (props) => {
    const { match, ...restProps } = props;

    // Add safety check
    if (!match || !match.participants) {
      console.warn("Invalid match data:", match);
      return null;
    }

    const handleMatchClick = () => {
      if (isInteractive && onAssignPlayer) {
        onAssignPlayer(match.id);
      }
    };

    return (
      <div
        onClick={handleMatchClick}
        style={{
          cursor: isInteractive ? "pointer" : "default",
          transition: "all 0.2s",
        }}
        onMouseEnter={(e) => {
          if (isInteractive) {
            e.currentTarget.style.transform = "scale(1.02)";
          }
        }}
        onMouseLeave={(e) => {
          if (isInteractive) {
            e.currentTarget.style.transform = "scale(1)";
          }
        }}
      >
        <Match {...restProps} match={match} />
      </div>
    );
  };

  // Build Double Elimination matches with proper structure
  const doubleMatches = useMemo(() => {
    if (!singleMatches || singleMatches.length === 0) {
      return { upper: [], lower: [] };
    }

    try {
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
          // Minor rounds in losers bracket receive losers from upper bracket
          // Each upper round feeds into a specific minor round in losers bracket
          const targetLowerRoundStart = ur * 2; // Which minor round to target

          // Calculate the actual index in the flattened lower array
          let targetIndex = 0;
          for (let i = 0; i < targetLowerRoundStart; i++) {
            const isMinor = i % 2 === 0;
            const round = Math.floor(i / 2);
            const count = isMinor
              ? Math.pow(2, totalRounds - 1 - round)
              : Math.pow(2, totalRounds - 2 - round);
            targetIndex += count;
          }

          // Add the match index within that round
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
  }, [singleMatches, doubleFinals]);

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
          ...(styleOptions || {}),
        },
      };

      const MatchComponent = isInteractive ? InteractiveMatch : Match;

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
