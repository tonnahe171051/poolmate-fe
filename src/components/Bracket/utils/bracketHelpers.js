/**
 * Helper functions for bracket operations
 */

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

/**
 * Hàm chuẩn hóa dữ liệu API thành dạng phẳng để ViewBracket sử dụng dễ dàng
 * FIXED: Trả về object phẳng { "0": [...], "1": [...], "L-0": [...] }
 * thay vì lồng nhau { winners: {...} }
 */
export const normalizeBracketMatches = (
  apiData,
  players,
  bracketSize,
  mode
) => {
  // Object chứa các round. Key là string: "0", "1" (nhánh thắng) hoặc "L-0", "L-1" (nhánh thua)
  const rounds = {};

  // Helper để thêm match vào danh sách phẳng
  const pushMatchToRound = (roundKey, match) => {
    if (!rounds[roundKey]) rounds[roundKey] = [];

    // Tạo ID DOM duy nhất cho Xarrow bám vào
    const domId = match.domId || `match-${match.id}`;

    const nextWinnerDomId =
      match.nextWinnerMatchId || match.nextMatchId
        ? `match-${match.nextWinnerMatchId || match.nextMatchId}`
        : null;

    const nextLoserDomId = match.nextLoserMatchId
      ? `match-${match.nextLoserMatchId}`
      : null;

    rounds[roundKey].push({
      ...match,
      domId,
      nextWinnerDomId,
      nextLoserDomId,
      // Đảm bảo participants luôn là array 2 phần tử
      participants: [
        match.player1 || match.participants?.[0] || { name: "TBD" },
        match.player2 || match.participants?.[1] || { name: "TBD" },
      ],
    });
  };

  // ---------------------------------------------------------
  // CASE 1: Có dữ liệu API (Viewer Mode hoặc Preview đã Save)
  // ---------------------------------------------------------
  if (apiData?.brackets && apiData.brackets.length > 0) {
    apiData.brackets.forEach((bracket) => {
      const side = bracket.bracketSide || bracket.bracket; // "Winners", "Losers"
      const isLoser = side === "Losers";

      bracket.rounds?.forEach((round) => {
        // Key logic: Nhánh thua thêm tiền tố "L-", nhánh thắng giữ nguyên số round
        const key = isLoser ? `L-${round.roundNo}` : `${round.roundNo}`;

        round.matches?.forEach((m) => {
          pushMatchToRound(key, m);
        });
      });
    });
    return rounds;
  }

  // ---------------------------------------------------------
  // CASE 2: Manual / Preview Mode (Tạo giả lập từ list players)
  // ---------------------------------------------------------
  const size = bracketSize || nextPow2(Math.max(players.length, 2));
  const totalRounds = Math.log2(size);

  for (let r = 0; r < totalRounds; r++) {
    const matchCount = size / Math.pow(2, r + 1);

    for (let m = 0; m < matchCount; m++) {
      const matchId = `r${r}-m${m}`;
      // Logic tính ID match tiếp theo trong nhánh thắng
      const nextMatchId =
        r < totalRounds - 1 ? `r${r + 1}-m${Math.floor(m / 2)}` : null;

      // Xác định players cho Round 0 (Preview Drag Drop)
      let p1 = { name: "TBD", id: `tbd-p1-${matchId}` };
      let p2 = { name: "TBD", id: `tbd-p2-${matchId}` };

      if (r === 0) {
        const p1Data = players.find((p) => p.seed === m * 2 + 1);
        const p2Data = players.find((p) => p.seed === m * 2 + 2);
        if (p1Data) p1 = { ...p1Data };
        if (p2Data) p2 = { ...p2Data };
      }

      // Preview luôn là nhánh thắng, dùng key là số round "0", "1", ...
      pushMatchToRound(`${r}`, {
        id: matchId,
        name: `Match ${m + 1}`,
        roundNo: r,
        positionInRound: m + 1,
        status: "NotStarted",
        player1: p1,
        player2: p2,
        nextWinnerMatchId: nextMatchId,
      });
    }
  }

  return rounds;
};
