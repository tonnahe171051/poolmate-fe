// Tournament Status Enums (matches backend)
export const TournamentStatus = {
  UPCOMING: 0,
  IN_PROGRESS: 1,
  COMPLETED: 2,
};

export const TournamentStatusLabels = {
  [TournamentStatus.UPCOMING]: "Upcoming",
  [TournamentStatus.IN_PROGRESS]: "In Progress",
  [TournamentStatus.COMPLETED]: "Completed",
};

// Player Type Enums
export const PlayerType = {
  SINGLES: 0,
  DOUBLES: 1,
  TEAMS: 2,
};

export const PlayerTypeLabels = {
  [PlayerType.SINGLES]: "Singles",
  [PlayerType.DOUBLES]: "Doubles",
  [PlayerType.TEAMS]: "Teams",
};

// Bracket Type Enums
export const BracketType = {
  SINGLE_ELIMINATION: 0,
  DOUBLE_ELIMINATION: 1,
  ROUND_ROBIN: 2,
};

export const BracketTypeLabels = {
  [BracketType.SINGLE_ELIMINATION]: "Single Elimination",
  [BracketType.DOUBLE_ELIMINATION]: "Double Elimination",
  [BracketType.ROUND_ROBIN]: "Round Robin",
};

// Game Type Enums
export const GameType = {
  EIGHT_BALL: 0,
  NINE_BALL: 1,
  TEN_BALL: 2,
  STRAIGHT_POOL: 3,
};

export const GameTypeLabels = {
  [GameType.EIGHT_BALL]: "8-Ball",
  [GameType.NINE_BALL]: "9-Ball",
  [GameType.TEN_BALL]: "10-Ball",
  [GameType.STRAIGHT_POOL]: "Straight Pool",
};

// Rule Enums
export const Rule = {
  WNT: 0,
  VNEA: 1,
  APA: 2,
  BCA: 3,
};

export const RuleLabels = {
  [Rule.WNT]: "WNT",
  [Rule.VNEA]: "VNEA",
  [Rule.APA]: "APA",
  [Rule.BCA]: "BCA",
};

// Break Format Enums
export const BreakFormat = {
  WINNER_BREAK: 0,
  ALTERNATING_BREAK: 1,
  LOSER_BREAK: 2,
};

export const BreakFormatLabels = {
  [BreakFormat.WINNER_BREAK]: "Winner Break",
  [BreakFormat.ALTERNATING_BREAK]: "Alternating Break",
  [BreakFormat.LOSER_BREAK]: "Loser Break",
};

// Payout Mode Enums
export const PayoutMode = {
  TEMPLATE: 0,
  CUSTOM: 1,
};

export const PayoutModeLabels = {
  [PayoutMode.TEMPLATE]: "Template",
  [PayoutMode.CUSTOM]: "Custom",
};

// Bracket Ordering Enums
export const BracketOrdering = {
  SEEDED: 0,
  RANDOM: 1,
};

export const BracketOrderingLabels = {
  [BracketOrdering.SEEDED]: "Seeded",
  [BracketOrdering.RANDOM]: "Random",
};

// Helper functions to get labels
export const getStatusLabel = (status) => TournamentStatusLabels[status] || "Unknown";
export const getPlayerTypeLabel = (type) => PlayerTypeLabels[type] || "Unknown";
export const getBracketTypeLabel = (type) => BracketTypeLabels[type] || "Unknown";
export const getGameTypeLabel = (type) => GameTypeLabels[type] || "Unknown";
export const getRuleLabel = (rule) => RuleLabels[rule] || "Unknown";
export const getBreakFormatLabel = (format) => BreakFormatLabels[format] || "Unknown";
export const getPayoutModeLabel = (mode) => PayoutModeLabels[mode] || "Unknown";
export const getBracketOrderingLabel = (ordering) => BracketOrderingLabels[ordering] || "Unknown";

// Status color helper for UI
export const getStatusColor = (status) => {
  switch (status) {
    case TournamentStatus.UPCOMING:
      return {
        bg: "#E6F7FF",
        text: "#1890FF",
        border: "#91D5FF",
      };
    case TournamentStatus.IN_PROGRESS:
      return {
        bg: "#F6FFED",
        text: "#52C41A",
        border: "#B7EB8F",
      };
    case TournamentStatus.COMPLETED:
      return {
        bg: "#F5F5F5",
        text: "#8C8C8C",
        border: "#D9D9D9",
      };
    default:
      return {
        bg: "#F5F5F5",
        text: "#8C8C8C",
        border: "#D9D9D9",
      };
  }
};
