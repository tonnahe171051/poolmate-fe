export const nextPow2 = (n) => {
  if (n < 1) return 1;
  let p = 1;
  while (p < n) p <<= 1;
  return p;
};

export const formatMatchTime = (dateString) => {
  if (!dateString) return null;
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return null;
    const hours = date.getHours().toString().padStart(2, "0");
    const minutes = date.getMinutes().toString().padStart(2, "0");
    const day = date.getDate().toString().padStart(2, "0");
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const year = date.getFullYear();
    return `${hours}:${minutes} - ${day}-${month}-${year}`;
  } catch (error) {
    return null;
  }
};

export const getMatchStatusText = (status) => {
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

export const getStatusTagColor = (status) => {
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

export const findActualMatch = (matchId, apiData) => {
  if (!apiData?.stage?.brackets) return null;
  for (const bracket of apiData.stage.brackets) {
    for (const round of bracket.rounds || []) {
      const match = round.matches?.find((m) => m.id === matchId);
      if (match) return match;
    }
  }
  return null;
};

export const enhanceMatchParticipants = (match) => {
  if (!match || !match.participants) return match;
  return {
    ...match,
    participants: match.participants.map((p) => ({
      ...p,
      name: p?.name || "TBD",
      isWinner: p?.isWinner || false,
      resultText: p?.resultText !== undefined ? String(p.resultText) : "0",
    })),
  };
};

export const getShortMatchName = (matchId) => {
  if (!matchId) return "";
  if (matchId.toString().includes("-m")) {
    const parts = matchId.split("-m");
    return `#${parseInt(parts[1])}`;
  }
  return `#${matchId}`;
};

/**
 * LOGIC 2-PASS: Chuẩn hóa dữ liệu Bracket
 */
export const normalizeBracketMatches = (
  apiData,
  players,
  bracketSize,
  mode
) => {
  const winners = {};
  const losers = {};
  const finals = {};
  const matchLookup = {};

  // Pass 1: Thu thập match
  const collectMatch = (roundKey, match, side) => {
    const domId = match.domId || `match-${match.id}`;
    const actualSide = match.bracket || side;
    matchLookup[match.id] = {
      ...match,
      domId,
      bracketSide: actualSide,
      roundKey,
    };

    // Xác định target bracket
    let target;
    if (actualSide === "Finals") {
      target = finals;
    } else if (actualSide === "Losers") {
      target = losers;
    } else {
      target = winners;
    }

    if (!target[roundKey]) target[roundKey] = [];
    target[roundKey].push({
      ...match,
      domId,
      bracketSide: actualSide,
      roundKey,
    });
  };

  // --- QUAN TRỌNG: PHÂN BIỆT VIEWER VÀ BUILDER ---
  if (apiData) {
    // === CHẾ ĐỘ VIEWER (Có API Data) ===
    // Nếu apiData.brackets rỗng, ta vẫn chấp nhận (trả về bracket trắng)
    // CHỨ KHÔNG nhảy xuống logic Manual Generation bên dưới.
    if (apiData.brackets && apiData.brackets.length > 0) {
      apiData.brackets.forEach((bracket) => {
        const side = bracket.bracketSide || bracket.bracket || "Winners";
        const isLoser = side === "Losers";
        bracket.rounds?.forEach((round) => {
          const key = isLoser ? `L-${round.roundNo}` : `${round.roundNo}`;
          round.matches?.forEach((m) => collectMatch(key, m, side));
        });
      });
    }
  } else {
    // === CHẾ ĐỘ BUILDER / MANUAL PREVIEW (Không có API Data) ===
    // Chỉ chạy logic này khi apiData là undefined/null
    const size = bracketSize || nextPow2(Math.max(players.length, 2));
    const totalRounds = Math.log2(size);
    for (let r = 0; r < totalRounds; r++) {
      const matchCount = size / Math.pow(2, r + 1);
      for (let m = 0; m < matchCount; m++) {
        const matchId = `r${r}-m${m}`;
        const nextMatchId =
          r < totalRounds - 1 ? `r${r + 1}-m${Math.floor(m / 2)}` : null;
        let p1 = { name: "TBD" };
        let p2 = { name: "TBD" };

        collectMatch(
          `${r}`,
          {
            id: matchId,
            roundNo: r,
            positionInRound: m + 1,
            participants: [p1, p2],
            nextWinnerMatchId: nextMatchId,
          },
          "Winners"
        );
      }
    }
  }

  // Pass 2: Cập nhật Logic Dây & Text (không push duplicate)
  Object.keys(matchLookup).forEach((matchId) => {
    const match = matchLookup[matchId];
    const { bracketSide, roundKey } = match;

    // Xác định target bracket
    let target;
    if (bracketSide === "Finals") {
      target = finals;
    } else if (bracketSide === "Losers") {
      target = losers;
    } else {
      target = winners;
    }

    let nextWinnerDomId = null;
    const nextId = match.nextWinnerMatchId || match.nextMatchId;

    if (nextId) {
      const targetMatch = matchLookup[nextId];
      if (targetMatch) {
        // Chỉ nối dây nếu cùng nhánh (Winners->Winners hoặc Losers->Losers)
        // Hoặc Losers vô địch nhánh thua đi lên Grand Finals
        if (bracketSide === targetMatch.bracketSide) {
          nextWinnerDomId = targetMatch.domId;
        } else if (
          bracketSide === "Losers" &&
          (targetMatch.bracketSide === "Finals" ||
            targetMatch.bracketSide === "Winners")
        ) {
          nextWinnerDomId = targetMatch.domId;
        }
      }
    }

    let loserDestinationText = null;
    if (match.nextLoserMatchId) {
      const targetMatch = matchLookup[match.nextLoserMatchId];
      if (targetMatch) {
        const rNo = targetMatch.roundNo || 0;
        const mNo =
          targetMatch.positionInRound ||
          (targetMatch.id.toString().includes("-m")
            ? parseInt(targetMatch.id.split("-m")[1])
            : 1);
        loserDestinationText = `L${rNo}-M${mNo}`;
      }
    }

    // Tìm và cập nhật match trong target array (không push duplicate)
    const matchIndex = target[roundKey].findIndex((m) => m.id === match.id);
    if (matchIndex !== -1) {
      // Build participants with proper score mapping
      const participant1 = match.player1 ||
        match.participants?.[0] || { name: "TBD" };
      const participant2 = match.player2 ||
        match.participants?.[1] || { name: "TBD" };

      // Map scores from match.scoreP1/scoreP2 to participants resultText
      const enhancedParticipant1 = {
        ...participant1,
        resultText:
          match.scoreP1 !== undefined && match.scoreP1 !== null
            ? String(match.scoreP1)
            : participant1.resultText || "0",
        isWinner:
          match.winner?.tpId === participant1.tpId ||
          participant1.isWinner ||
          false,
      };

      const enhancedParticipant2 = {
        ...participant2,
        resultText:
          match.scoreP2 !== undefined && match.scoreP2 !== null
            ? String(match.scoreP2)
            : participant2.resultText || "0",
        isWinner:
          match.winner?.tpId === participant2.tpId ||
          participant2.isWinner ||
          false,
      };

      target[roundKey][matchIndex] = {
        ...match,
        nextWinnerDomId,
        loserDestinationText,
        participants: [enhancedParticipant1, enhancedParticipant2],
      };
    }
  });

  return { winners, losers, finals, matchLookup };
};
