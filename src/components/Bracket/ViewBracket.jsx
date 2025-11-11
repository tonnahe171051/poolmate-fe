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
    }));
    return base;
  }, [players]);

  // Build Single Elimination matches with interactive support
  const singleMatches = useMemo(() => {
    const count = seededPlayers.length;
    const brSize = Math.max(2, bracketSize || nextPow2(Math.max(count, 2)));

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

    const mkParty = (p, matchId, slotIndex) => ({
      id: p.id,
      name: p.name,
      isWinner: false,
      status: null,
      resultText: null,
      matchId,
      slotIndex,
    });

    let matchId = 1;
    const roundMatches = [];

    // Round 1
    const r1 = [];
    for (let i = 0; i < brSize; i += 2) {
      const a = participants[i];
      const b = participants[i + 1];
      const currentMatchId = `M${matchId++}`;
      r1.push({
        id: currentMatchId,
        tournamentRoundText: "1",
        name: `R1 - M${i / 2 + 1}`,
        startTime: null,
        state: MATCH_STATES.DONE,
        participants: [
          mkParty(a, currentMatchId, 0),
          mkParty(b, currentMatchId, 1),
        ],
      });
    }
    roundMatches.push(r1);

    // Subsequent rounds
    for (let r = 2; r <= rounds; r++) {
      const prev = roundMatches[roundMatches.length - 1];
      const curr = [];
      for (let i = 0; i < prev.length; i += 2) {
        const currentMatchId = `M${matchId++}`;
        curr.push({
          id: currentMatchId,
          tournamentRoundText: String(r),
          name: `R${r} - M${i / 2 + 1}`,
          startTime: null,
          state: MATCH_STATES.DONE,
          participants: [
            mkParty({ id: `W${prev[i].id}`, name: "TBD" }, currentMatchId, 0),
            mkParty(
              { id: `W${prev[i + 1].id}`, name: "TBD" },
              currentMatchId,
              1
            ),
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

    const lastRound = roundMatches[roundMatches.length - 1];
    lastRound.forEach((m) => (m.nextMatchId = null));

    return roundMatches.flat();
  }, [seededPlayers, bracketSize, empty]);

  // Custom Match Component for interactive mode
  const InteractiveMatch = (props) => {
    const handleParticipantClick = (participant) => {
      if (isInteractive && selectedPlayer && participant.name === "TBD") {
        onAssignPlayer?.(
          selectedPlayer,
          participant.matchId,
          participant.slotIndex
        );
      }
    };

    const handleDrop = (e, participant) => {
      e.preventDefault();
      if (!isInteractive || participant.name !== "TBD") return;

      try {
        const playerData = JSON.parse(
          e.dataTransfer.getData("application/json")
        );
        onAssignPlayer?.(
          playerData,
          participant.matchId,
          participant.slotIndex
        );
      } catch (error) {
        console.error("Drop error:", error);
      }
    };

    const handleDragOver = (e) => {
      e.preventDefault();
    };

    return (
      <div
        style={{
          position: "relative",
          cursor: isInteractive ? "pointer" : "default",
        }}
      >
        <Match {...props} />
        {isInteractive && (
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              display: "flex",
              flexDirection: "column",
            }}
          >
            {props.match.participants.map((participant, idx) => (
              <div
                key={idx}
                style={{
                  flex: 1,
                  border:
                    participant.name === "TBD" && selectedPlayer
                      ? "2px dashed #1890ff"
                      : "none",
                  borderRadius: 4,
                  backgroundColor:
                    participant.name === "TBD" && selectedPlayer
                      ? "rgba(24, 144, 255, 0.1)"
                      : "transparent",
                }}
                onClick={() => handleParticipantClick(participant)}
                onDrop={(e) => handleDrop(e, participant)}
                onDragOver={handleDragOver}
              />
            ))}
          </div>
        )}
      </div>
    );
  };

  const doubleMatches = useMemo(() => {
    if (singleMatches.length === 0) return { upper: [], lower: [] };
    // Same logic as before for double elimination
    const upper = singleMatches.map((m) => ({ ...m }));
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
              matchId: id,
              slotIndex: 0,
            },
            {
              id: `${id}-b`,
              name: "TBD",
              isWinner: false,
              status: null,
              resultText: null,
              matchId: id,
              slotIndex: 1,
            },
          ],
        });
      }
      lowerRoundsArr.push(roundList);
    }

    for (let r = 0; r < lowerRoundsArr.length - 1; r++) {
      const curr = lowerRoundsArr[r];
      const nxt = lowerRoundsArr[r + 1];
      for (let i = 0; i < curr.length; i++) {
        curr[i].nextMatchId = nxt[Math.floor(i / 2)]?.id || null;
      }
    }
    const lower = lowerRoundsArr.flat();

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
      roundHeader: { backgroundColor: primary, fontColor: "#fff" },
      style: {
        roundHeader: { backgroundColor: primary, fontColor: "#fff" },
        connectorColor: "#d9d9d9",
        connectorColorHighlight: primary,
        ...(styleOptions || {}),
      },
    };

    const MatchComponent = isInteractive ? InteractiveMatch : Match;

    if (mode === "double") {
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
    return (
      <SingleEliminationBracket
        matches={singleMatches}
        matchComponent={MatchComponent}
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
