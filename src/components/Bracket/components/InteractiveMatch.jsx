import React, { useMemo } from "react";
import { useDrop } from "react-dnd";
import CustomStyledMatch from "./CustomStyledMatch";
import { findActualMatch } from "../utils/bracketHelpers";
import PlayerRow from "./PlayerRow";

/**
 * InteractiveMatch - Match component with drag-drop functionality
 */
const InteractiveMatch = ({
  match,
  isInteractive,
  onAssignPlayer,
  onMatchClick,
  apiData,
}) => {
  // Enhance match participants
  const enhancedMatch = useMemo(() => {
    if (!match || !match.participants) return match;

    return {
      ...match,
      participants: match.participants.map((participant) => {
        if (!participant) return participant;
        return { ...participant };
      }),
    };
  }, [match]);

  // Check if this match is droppable
  const isDroppable = useMemo(() => {
    if (!isInteractive || !match?.id) return false;

    // Don't allow drops in losers bracket or grand finals
    if (match.bracket === "Losers" || match.bracket === "Finals") {
      return false;
    }

    // Only allow drops in round 0 (first round)
    // Use roundNo field if available, otherwise parse from ID
    const roundNumber =
      match.roundNo !== undefined
        ? match.roundNo
        : (() => {
            // If ID is a number, we can't determine round from it
            if (typeof match.id === "number") return -1;
            // Try API format: Winners-r0-m0
            const apiMatch = match.id.match(/-r(\d+)-m\d+$/);
            if (apiMatch) return parseInt(apiMatch[1]);
            // Try builder format: r0-m0
            const builderMatch = match.id.match(/^r(\d+)-m\d+$/);
            if (builderMatch) return parseInt(builderMatch[1]);
            return -1;
          })();

    return roundNumber === 0;
  }, [match?.id, match?.roundNo, match?.bracket, isInteractive]);

  // Setup drop zones
  const [{ isOver: isOverP1 }, dropP1] = useDrop(
    () => ({
      accept: "PLAYER",
      canDrop: () => isDroppable,
      drop: (item) => {
        if (!isDroppable) return;
        if (onAssignPlayer && match) {
          // Prefer API-provided positionInRound (1-based) when available,
          // convert to zero-based match index. Fallback to parsing match.id.
          const matchIndex =
            typeof match.positionInRound === "number"
              ? Math.max(0, match.positionInRound - 1)
              : parseInt((match.id || "").split("-m")[1] || "0");
          const slotPosition = matchIndex * 2;
          // Pass player ID, not the full object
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
        if (!isDroppable) return;
        if (onAssignPlayer && match) {
          // Prefer API-provided positionInRound (1-based) when available,
          // convert to zero-based match index. Fallback to parsing match.id.
          const matchIndex =
            typeof match.positionInRound === "number"
              ? Math.max(0, match.positionInRound - 1)
              : parseInt((match.id || "").split("-m")[1] || "0");
          const slotPosition = matchIndex * 2 + 1;
          // Pass player ID, not the full object
          onAssignPlayer(slotPosition, item.player.id);
        }
      },
      collect: (monitor) => ({
        isOver: monitor.isOver() && monitor.canDrop(),
      }),
    }),
    [match?.id, isDroppable, onAssignPlayer]
  );
  const domId = match.domId || `match-${match.id}`;
  // Click handler
  const handleMatchClick = (e) => {
    e?.stopPropagation();
    if (onMatchClick && match) {
      const actualMatch =
        match.apiMatchData ||
        findActualMatch(match.id || match.matchId, apiData);
      onMatchClick(actualMatch || match);
    }
  };

  // Early return check (after all hooks)
  if (!match || !match.participants) return null;

  // Render không interactive
  if (!isInteractive || !match.participants) {
    return <CustomStyledMatch match={match} onMatchClick={onMatchClick} />;
  }

  // If not droppable, render with Digital Pool style
  if (!isDroppable) {
    return (
      <CustomStyledMatch match={enhancedMatch} onMatchClick={onMatchClick} />
    );
  }

  // Render interactive match with drop zones
  return (
    <div
      id={domId}
      style={{
        position: "relative",
        cursor: onMatchClick ? "pointer" : "default",
        marginBottom: "20px",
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

      {/* Drop indicator */}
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

      {/* Match content */}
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
        {/* Match Number */}
        <div
          style={{
            fontSize: "14px",
            fontWeight: "700",
            color: "#E5B300",
            minWidth: "24px",
            textAlign: "center",
          }}
        >
          {enhancedMatch.displayMatchNumber ||
              enhancedMatch.positionInRound ||
              (enhancedMatch.id
                ? typeof enhancedMatch.id === "string" &&
                  enhancedMatch.id.includes("-m")
                  ? parseInt(enhancedMatch.id.split("-m")[1]) + 1
                  : typeof enhancedMatch.id === "number"
                  ? Math.abs(enhancedMatch.id)
                  : ""
                : "")}
        </div>

        {/* Match Box */}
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
          <PlayerRow
            participant={enhancedMatch.participants?.[0]}
            position={1}
            isFirstPlayer={true}
          />
          <PlayerRow
            participant={enhancedMatch.participants?.[1]}
            position={2}
            isFirstPlayer={false}
          />
        </div>
      </div>
    </div>
  );
};

export default InteractiveMatch;
