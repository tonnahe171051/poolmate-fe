import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  SingleEliminationBracket,
  DoubleEliminationBracket,
  Match,
  SVGViewer,
  MATCH_STATES,
  createTheme,
} from "@g-loot/react-tournament-brackets";
import { antdTheme } from "../../theme/antdTheme";

/**
 * ViewBracket
 * Reusable bracket viewer using @g-loot/react-tournament-brackets
 * Props:
 * - mode: 'single' | 'double'
 * - players: Array<{ id?: string|number, name: string }>
 * - seedMethod: 'sequential' | 'random' | 'balanced' (optional)
 * - doubleFinals: boolean (optional) - reserved for future
 * - styleOptions: object - pass-through to options.style
 * - bracketSize: number (default 16) - desired bracket size (power of two recommended)
 * - empty: boolean - if true, ignore players and generate TBD entries
 */
const ViewBracket = ({
  mode = "single",
  players = [],
  seedMethod = "sequential",
  doubleFinals = false,
  styleOptions,
  bracketSize = 16,
  empty = false,
}) => {
  const containerRef = useRef(null);
  const [size, setSize] = useState({ width: 600, height: 500 });

  // Resize observer to keep SVGViewer sized to container bounds
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      const { width, height } = entry.contentRect;
      // Avoid tight loops: only update if change > 1px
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

  // Utils
  const nextPow2 = (n) => {
    if (n < 1) return 1;
    let p = 1;
    while (p < n) p <<= 1;
    return p;
  };

  // Normalize players
  const seededPlayers = useMemo(() => {
    const base = (players || []).map((p, idx) => ({
      id: p?.id ?? String(idx + 1),
      name: p?.name ?? `Player ${idx + 1}`,
    }));
    return base;
  }, [players]);

  // Build Single Elimination matches array according to library format
  const singleMatches = useMemo(() => {
    const count = seededPlayers.length;
    const brSize = Math.max(2, bracketSize || nextPow2(Math.max(count, 2)));

    // Prepare participants for round 1
    const participants = [];
    if (empty) {
      for (let i = 0; i < brSize; i++)
        participants.push({ id: `tbd-${i + 1}`, name: "TBD" });
    } else {
      participants.push(...seededPlayers);
      const byes = Math.max(0, brSize - count);
      for (let i = 0; i < byes; i++)
        participants.push({ id: `bye-${i}`, name: "TBD" });
    }

    const rounds = Math.log2(brSize);

    // Helper to build participant entries
    const mkParty = (p) => ({
      id: p.id,
      name: p.name,
      isWinner: false,
      status: null,
      resultText: null,
    });

    let matchId = 1;
    // Map round->matches and keep references for nextMatchId wiring
    const roundMatches = [];

    // Round 1
    const r1 = [];
    for (let i = 0; i < brSize; i += 2) {
      const a = participants[i];
      const b = participants[i + 1];
      r1.push({
        id: `M${matchId++}`,
        tournamentRoundText: "1",
        name: `R1 - M${i / 2 + 1}`,
        startTime: null,
        state: MATCH_STATES.DONE,
        participants: [mkParty(a), mkParty(b)],
      });
    }
    roundMatches.push(r1);

    // Subsequent rounds
    for (let r = 2; r <= rounds; r++) {
      const prev = roundMatches[roundMatches.length - 1];
      const curr = [];
      for (let i = 0; i < prev.length; i += 2) {
        curr.push({
          id: `M${matchId++}`,
          tournamentRoundText: String(r),
          name: `R${r} - M${i / 2 + 1}`,
          startTime: null,
          state: MATCH_STATES.DONE,
          participants: [
            mkParty({ id: `W${prev[i].id}`, name: "TBD" }),
            mkParty({ id: `W${prev[i + 1].id}`, name: "TBD" }),
          ],
        });
      }
      roundMatches.push(curr);
    }

    // Wire nextMatchId
    for (let r = 0; r < roundMatches.length - 1; r++) {
      const curr = roundMatches[r];
      const next = roundMatches[r + 1];
      for (let i = 0; i < curr.length; i++) {
        curr[i].nextMatchId = next[Math.floor(i / 2)]?.id ?? null;
      }
    }
    // Final round nextMatchId null
    const lastRound = roundMatches[roundMatches.length - 1];
    lastRound.forEach((m) => (m.nextMatchId = null));

    // Auto-advance winners for byes (optional visual cleanliness)
    // We keep names as provided; library handles TBD gracefully.
    return roundMatches.flat();
  }, [seededPlayers, bracketSize, empty]);

  // Build Double Elimination simple structure by mirroring single to upper and creating empty lower
  const doubleMatches = useMemo(() => {
    if (singleMatches.length === 0) return { upper: [], lower: [], finals: [] };
    // For preview purposes, we can clone single to upper bracket
    const upper = singleMatches.map((m) => ({ ...m }));
    // Create a minimal lower bracket mirroring number of rounds with TBD participants
    const lowerRoundsArr = [];
    const upperRounds = Math.max(
      ...upper.map((m) => parseInt(m.tournamentRoundText || "1", 10))
    );
    let idCounter = 10000;
    for (let r = 1; r <= upperRounds - 1; r++) {
      const count = Math.pow(2, upperRounds - 1 - r);
      const roundList = [];
      for (let i = 0; i < count; i++) {
        const id = `L${idCounter++}`;
        roundList.push({
          id,
          name: `LB R${r} - M${i + 1}`,
          tournamentRoundText: String(r),
          startTime: null,
          state: MATCH_STATES.DONE,
          nextMatchId: null,
          nextLooserMatchId: null,
          participants: [
            {
              id: `${id}-a`,
              name: "TBD",
              isWinner: false,
              status: null,
              resultText: null,
            },
            {
              id: `${id}-b`,
              name: "TBD",
              isWinner: false,
              status: null,
              resultText: null,
            },
          ],
        });
      }
      lowerRoundsArr.push(roundList);
    }

    // Ensure there is a converging Grand Final match (GF) that both upper-final and lower-final point to
    // Find upper final (last match in highest round)
    const upperFinalCandidates = upper
      .filter((m) => parseInt(m.tournamentRoundText || "1", 10) === upperRounds)
      .sort((a, b) => (a.id > b.id ? 1 : -1));
    const upperFinal = upperFinalCandidates[upperFinalCandidates.length - 1];

    // Create a lower final if lower is empty
    if (lowerRoundsArr.length === 0) {
      const id = `L${idCounter++}`;
      lowerRoundsArr.push([
        {
          id,
          name: `LB R${Math.max(1, upperRounds - 1)} - M1`,
          tournamentRoundText: String(Math.max(1, upperRounds - 1)),
          startTime: null,
          state: MATCH_STATES.DONE,
          nextMatchId: null,
          nextLooserMatchId: null,
          participants: [
            {
              id: `${id}-a`,
              name: "TBD",
              isWinner: false,
              status: null,
              resultText: null,
            },
            {
              id: `${id}-b`,
              name: "TBD",
              isWinner: false,
              status: null,
              resultText: null,
            },
          ],
        },
      ]);
    }
    // Wire lower rounds with nextMatchId
    for (let r = 0; r < lowerRoundsArr.length - 1; r++) {
      const curr = lowerRoundsArr[r];
      const nxt = lowerRoundsArr[r + 1];
      for (let i = 0; i < curr.length; i++) {
        curr[i].nextMatchId = nxt[Math.floor(i / 2)]?.id || null;
      }
    }
    const lower = lowerRoundsArr.flat();
    const lastLowerRound = lowerRoundsArr[lowerRoundsArr.length - 1] || [];
    const lowerFinal = lastLowerRound[lastLowerRound.length - 1];

    // Link lower-final to the upper-final so brackets converge
    if (upperFinal && lowerFinal) {
      lowerFinal.nextMatchId = upperFinal.id;
    }

    return { upper, lower };
  }, [singleMatches]);

  const renderBracket = () => {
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
        text: { highlightedWonColor: primary, highlightedLostColor: "#94a3b8" },
      },
      border: { color: "#e5e7eb", highlightedColor: primary },
      roundHeader: { backgroundColor: primary, fontColor: "#fff" },
      connectorColor: "#d9d9d9",
      connectorColorHighlight: primary,
      svgBackground: "#ffffff",
    });

    const options = {
      // Some versions read from options.roundHeader directly
      roundHeader: { backgroundColor: primary, fontColor: "#fff" },
      style: {
        roundHeader: { backgroundColor: primary, fontColor: "#fff" },
        connectorColor: "#d9d9d9",
        connectorColorHighlight: primary,
        ...(styleOptions || {}),
      },
    };

    if (mode === "double") {
      return (
        <DoubleEliminationBracket
          matches={doubleMatches}
          matchComponent={Match}
          svgWrapper={svgWrapper}
          options={options}
          theme={theme}
        />
      );
    }
    return (
      <SingleEliminationBracket
        matches={singleMatches}
        matchComponent={Match}
        svgWrapper={svgWrapper}
        options={options}
        theme={theme}
      />
    );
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
