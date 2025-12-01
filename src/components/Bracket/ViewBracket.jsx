import React, { useMemo, useState, useEffect } from "react";
import Xarrow, { Xwrapper, useXarrow } from "react-xarrows";
import { Alert, Spin } from "antd";
import ClickableMatch from "./components/ClickableMatch";
import InteractiveMatch from "./components/InteractiveMatch";
import { normalizeBracketMatches } from "./utils/bracketHelpers";

const ViewBracket = ({
  mode = "single",
  players = [],
  bracketSize = 16,
  empty = false,
  onAssignPlayer,
  isInteractive = false,
  onMatchClick,
  filterMode = "all", // "all", "winners", "losers"
  apiData,
}) => {
  const updateXarrow = useXarrow();
  const [isReady, setIsReady] = useState(false);

  // 1. Chuẩn hóa dữ liệu thành các Round columns
  const roundsData = useMemo(() => {
    try {
      const allMatches = normalizeBracketMatches(
        apiData,
        players,
        bracketSize,
        mode
      );

      // Lọc theo filterMode (Winners / Losers)
      // normalizeBracketMatches trả về keys: "0", "1", "2" (Winners) và "L-0", "L-1" (Losers)

      const filteredRounds = {};
      Object.keys(allMatches).forEach((key) => {
        const isLoserRound = key.toString().startsWith("L-");

        if (filterMode === "winners" && isLoserRound) return;
        if (filterMode === "losers" && !isLoserRound) return;

        filteredRounds[key] = allMatches[key];
      });

      // Sort rounds keys để hiển thị đúng thứ tự cột
      // Winners: 0, 1, 2... | Losers: L-0, L-1...
      const sortedKeys = Object.keys(filteredRounds).sort((a, b) => {
        const isALoser = a.toString().startsWith("L-");
        const isBLoser = b.toString().startsWith("L-");

        if (isALoser && !isBLoser) return 1; // Loser bracket xuống dưới hoặc sau
        if (!isALoser && isBLoser) return -1;

        const numA = parseInt(a.replace("L-", ""));
        const numB = parseInt(b.replace("L-", ""));
        return numA - numB;
      });

      return { rounds: filteredRounds, keys: sortedKeys };
    } catch (e) {
      console.error("Error normalizing bracket:", e);
      return { rounds: {}, keys: [] };
    }
  }, [apiData, players, bracketSize, mode, filterMode]);

  // Trigger vẽ lại dây khi data thay đổi
  useEffect(() => {
    setTimeout(() => {
      setIsReady(true);
      updateXarrow();
    }, 100);
  }, [roundsData]);

  // Component render match phù hợp
  const MatchComponent = isInteractive ? InteractiveMatch : ClickableMatch;

  if (!roundsData.keys.length) {
    return <Alert message="No matches to display" type="info" />;
  }

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        overflow: "auto",
        padding: "20px",
        background: "#f0f2f5",
      }}
    >
      <Xwrapper>
        <div style={{ display: "flex", gap: "60px", paddingBottom: "50px" }}>
          {roundsData.keys.map((roundKey) => {
            const matches = roundsData.rounds[roundKey];
            const isLoserRound = roundKey.toString().startsWith("L-");

            return (
              <div
                key={roundKey}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-around", // Key logic: Tự động căn đều
                  minWidth: "240px",
                  gap: "20px", // Khoảng cách tối thiểu giữa các match
                }}
              >
                {/* Round Header */}
                <div
                  style={{
                    textAlign: "center",
                    marginBottom: "10px",
                    fontWeight: "bold",
                    color: isLoserRound ? "#ff4d4f" : "#E5B300",
                  }}
                >
                  {isLoserRound
                    ? `Losers R${parseInt(roundKey.split("-")[1]) + 1}`
                    : `Round ${parseInt(roundKey) + 1}`}
                </div>

                {matches.map((match) => (
                  <div key={match.id} style={{ position: "relative" }}>
                    <MatchComponent
                      match={match}
                      isInteractive={isInteractive}
                      onAssignPlayer={onAssignPlayer}
                      onMatchClick={onMatchClick}
                      apiData={apiData}
                    />

                    {/* Vẽ dây Winners - Chỉ vẽ nếu mode không phải chỉ xem Losers */}
                    {match.nextWinnerDomId && filterMode !== "losers" && (
                      <Xarrow
                        start={match.domId}
                        end={match.nextWinnerDomId}
                        color="#d9d9d9"
                        strokeWidth={2}
                        path="grid"
                        showHead={false}
                        startAnchor="right"
                        endAnchor="left"
                        zIndex={0}
                      />
                    )}

                    {/* Vẽ dây Losers - Xuống nhánh thua */}
                    {match.nextLoserDomId && (
                      <Xarrow
                        start={match.domId}
                        end={match.nextLoserDomId}
                        color="#ff4d4f"
                        strokeWidth={1}
                        dashness
                        path="smooth"
                        curveness={0.8}
                        showHead={true}
                        startAnchor="bottom"
                        endAnchor="left"
                        labels={{
                          middle: (
                            <div style={{ fontSize: 10, color: "red" }}>
                              Lose
                            </div>
                          ),
                        }}
                        zIndex={0}
                      />
                    )}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </Xwrapper>
    </div>
  );
};

export default ViewBracket;
