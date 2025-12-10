import React, { useMemo, useState, useRef, useEffect } from "react";
import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";
import { Button, Tooltip } from "antd";
import {
  ZoomInOutlined,
  ZoomOutOutlined,
  ExpandOutlined,
  CompressOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import CustomStyledMatch from "./components/CustomStyledMatch";
import InteractiveMatch from "./components/InteractiveMatch";
import MatchConnector from "./components/MatchConnector";
import { normalizeBracketMatches } from "./utils/bracketHelpers";

// --- CẤU HÌNH KÍCH THƯỚC ---
const MATCH_HEIGHT = 120;
const MATCH_WIDTH = 260;
const GAP_X = 100;
const GAP_Y = 60;

const BracketGrid = ({
  matchesByRound,
  roundKeys,
  MatchComponent,
  isLosers,
  totalRounds,
  ...props
}) => {
  const getRoundName = (colIndex, totalRoundsInBracket) => {
    // Since backend now separates Stage 1 and Stage 2,
    // we should use simple numbering instead of "Final" or "Semi-Final"
    if (isLosers) {
      return `Losers R${colIndex + 1}`;
    }

    return `Round ${colIndex + 1}`;
  };

  return (
    <div style={{ display: "flex", gap: `${GAP_X}px`, padding: "20px" }}>
      {roundKeys.map((roundKey, colIndex) => {
        const matches = matchesByRound[roundKey];
        const title = getRoundName(colIndex, roundKeys.length);

        // 1. Tính toán khoảng cách hiển thị
        let power = colIndex;
        if (isLosers) {
          // Losers bracket tăng chiều cao sau mỗi 2 vòng (bậc thang)
          power = Math.floor(colIndex / 2);
        }

        const initialOffset =
          (Math.pow(2, power) - 1) * ((MATCH_HEIGHT + GAP_Y) / 2);
        const rowGap =
          GAP_Y + (Math.pow(2, power) - 1) * (MATCH_HEIGHT + GAP_Y);

        // Logic Connector
        const nextRoundKey = roundKeys[colIndex + 1];
        let connectorType = null;

        if (nextRoundKey) {
          const currentCount = matches.length;
          const nextCount = matchesByRound[nextRoundKey].length;

          if (currentCount === nextCount) {
            connectorType = "straight";
          } else if (currentCount > nextCount) {
            connectorType = "merge";
          }
        }

        const connectorHeight = (rowGap + MATCH_HEIGHT) / 2;

        return (
          <div
            key={roundKey}
            style={{
              display: "flex",
              flexDirection: "column",
              width: `${MATCH_WIDTH}px`,
            }}
          >
            {/* Header */}
            <div
              style={{
                height: "40px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: "30px",
                fontWeight: "bold",
                color: isLosers ? "#ff4d4f" : "#E5B300",
                borderBottom: isLosers
                  ? "2px solid #ffccc7"
                  : "2px solid #fff1b8",
                whiteSpace: "nowrap",
              }}
            >
              {title}
            </div>

            {/* Match List */}
            <div style={{ display: "flex", flexDirection: "column" }}>
              {matches.map((match, idx) => {
                let lineType = null;
                if (match.nextWinnerDomId && nextRoundKey) {
                  if (connectorType === "straight") {
                    lineType = "straight";
                  } else if (connectorType === "merge") {
                    lineType = idx % 2 === 0 ? "down" : "up";
                  }
                }

                return (
                  <div
                    key={match.id}
                    style={{
                      height: MATCH_HEIGHT,
                      marginBottom: idx === matches.length - 1 ? 0 : rowGap,
                      marginTop: idx === 0 ? initialOffset : 0,
                      position: "relative",
                    }}
                  >
                    <MatchComponent match={match} {...props} />
                    <MatchConnector
                      type={lineType}
                      height={connectorHeight}
                      color={isLosers ? "#ffccc7" : "#cbd5e1"}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};

const ViewBracket = ({
  mode = "single",
  players = [],
  bracketSize = 16,
  onAssignPlayer,
  isInteractive = false,
  onMatchClick,
  filterMode = "all",
  apiData,
  onFullscreenChange,
}) => {
  const containerRef = useRef(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const onFullscreenChangeRef = useRef(onFullscreenChange);

  // Keep callback ref updated
  useEffect(() => {
    onFullscreenChangeRef.current = onFullscreenChange;
  }, [onFullscreenChange]);

  // Listen for fullscreen changes and notify parent
  useEffect(() => {
    const handleFullscreenChange = () => {
      const isNowFullscreen = !!document.fullscreenElement;
      setIsFullscreen(isNowFullscreen);

      // Notify parent with container when entering fullscreen, null when exiting
      if (onFullscreenChangeRef.current) {
        onFullscreenChangeRef.current(
          isNowFullscreen ? containerRef.current : null
        );
      }
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    document.addEventListener("webkitfullscreenchange", handleFullscreenChange);
    document.addEventListener("mozfullscreenchange", handleFullscreenChange);
    document.addEventListener("MSFullscreenChange", handleFullscreenChange);

    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.removeEventListener(
        "webkitfullscreenchange",
        handleFullscreenChange
      );
      document.removeEventListener(
        "mozfullscreenchange",
        handleFullscreenChange
      );
      document.removeEventListener(
        "MSFullscreenChange",
        handleFullscreenChange
      );
    };
  }, []);

  const { winners, losers, finals } = useMemo(() => {
    return normalizeBracketMatches(apiData, players, bracketSize, mode);
  }, [apiData, players, bracketSize, mode]);

  // Không cần grandFinalMatch nữa - Finals bracket đã có riêng
  const winnersKeys = Object.keys(winners).sort(
    (a, b) => parseInt(a) - parseInt(b)
  );
  const losersKeys = Object.keys(losers).sort((a, b) => {
    const numA = parseInt(a.replace("L-", ""));
    const numB = parseInt(b.replace("L-", ""));
    return numA - numB;
  });
  const finalsKeys = Object.keys(finals).sort(
    (a, b) => parseInt(a) - parseInt(b)
  );

  const MatchComponent = isInteractive ? InteractiveMatch : CustomStyledMatch;
  const showWinners = filterMode === "all" || filterMode === "winners";
  const showLosers =
    (filterMode === "all" || filterMode === "losers") && losersKeys.length > 0;
  const showFinals = finalsKeys.length > 0;

  if (!winnersKeys.length && !losersKeys.length && !finalsKeys.length)
    return <div style={{ padding: 20 }}>No bracket data</div>;

  return (
    <div
      ref={containerRef}
      style={{
        width: "100%",
        height: isFullscreen ? "100vh" : "100%",
        background: "#f0f2f5",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <TransformWrapper
        initialScale={0.8}
        minScale={0.1}
        maxScale={4}
        centerOnInit={false}
        limitToBounds={false}
        wheel={{ step: 0.1 }}
      >
        {({ zoomIn, zoomOut, resetTransform }) => (
          <>
            {/* Toolbar */}
            <div
              style={{
                position: "absolute",
                top: 20,
                right: 20,
                zIndex: 100,
                background: "rgba(255,255,255,0.9)",
                padding: "8px",
                borderRadius: "8px",
                boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                display: "flex",
                gap: "8px",
              }}
            >
              <Tooltip title="Zoom In">
                <Button icon={<ZoomInOutlined />} onClick={() => zoomIn()} />
              </Tooltip>
              <Tooltip title="Zoom Out">
                <Button icon={<ZoomOutOutlined />} onClick={() => zoomOut()} />
              </Tooltip>
              <Tooltip title="Reset View">
                <Button
                  icon={<ReloadOutlined />}
                  onClick={() => resetTransform()}
                />
              </Tooltip>
              <Tooltip title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}>
                <Button
                  icon={
                    isFullscreen ? <CompressOutlined /> : <ExpandOutlined />
                  }
                  onClick={() => {
                    if (!document.fullscreenElement) {
                      containerRef.current?.requestFullscreen();
                      // Don't manually set state - let event listener handle it
                    } else {
                      document.exitFullscreen();
                      // Don't manually set state - let event listener handle it
                    }
                  }}
                />
              </Tooltip>
            </div>

            <TransformComponent
              wrapperStyle={{ width: "100%", height: "100%" }}
              contentStyle={{ width: "100%", height: "100%" }}
            >
              <div
                style={{
                  padding: "100px",
                  minWidth: "2000px",
                  minHeight: "1500px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    gap: "100px",
                    alignItems: "center",
                  }}
                >
                  {/* Left side: Winners and Losers Brackets */}
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "100px",
                    }}
                  >
                    {/* WINNERS */}
                    {showWinners && (
                      <BracketGrid
                        matchesByRound={winners}
                        roundKeys={winnersKeys}
                        MatchComponent={MatchComponent}
                        isLosers={false}
                        totalRounds={winnersKeys.length}
                        isInteractive={isInteractive}
                        onAssignPlayer={onAssignPlayer}
                        onMatchClick={onMatchClick}
                      />
                    )}

                    {/* LOSERS */}
                    {showLosers && (
                      <div style={{ position: "relative" }}>
                        <div
                          style={{
                            marginBottom: "40px",
                            fontSize: "20px",
                            fontWeight: "bold",
                            color: "#ff4d4f",
                            borderTop: "3px dashed #ffccc7",
                            paddingTop: "30px",
                          }}
                        >
                          🔻 Losers Bracket
                        </div>
                        <BracketGrid
                          matchesByRound={losers}
                          roundKeys={losersKeys}
                          MatchComponent={MatchComponent}
                          isLosers={true}
                          totalRounds={winnersKeys.length}
                          isInteractive={isInteractive}
                          onAssignPlayer={onAssignPlayer}
                          onMatchClick={onMatchClick}
                        />
                      </div>
                    )}
                  </div>

                  {/* Right side: Finals Bracket */}
                  {showFinals && (
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        borderLeft: "4px solid #E5B300",
                        paddingLeft: "60px",
                      }}
                    >
                      <div
                        style={{
                          marginBottom: "40px",
                          fontSize: "20px",
                          fontWeight: "bold",
                          color: "#E5B300",
                          borderTop: "3px dashed #fff1b8",
                          paddingTop: "30px",
                        }}
                      >
                        🏆 Finals Bracket
                      </div>
                      <BracketGrid
                        matchesByRound={finals}
                        roundKeys={finalsKeys}
                        MatchComponent={MatchComponent}
                        isLosers={false}
                        totalRounds={finalsKeys.length}
                        isInteractive={isInteractive}
                        onAssignPlayer={onAssignPlayer}
                        onMatchClick={onMatchClick}
                      />
                    </div>
                  )}
                </div>
              </div>
            </TransformComponent>
          </>
        )}
      </TransformWrapper>
    </div>
  );
};

export default ViewBracket;
