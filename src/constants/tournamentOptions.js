export const TOURNAMENT_OPTIONS = {
  playerTypes: [
    { value: "individual", label: "Individual" },
    { value: "team", label: "Team" },
  ],

  gameTypes: [
    { value: "8ball", label: "8 Ball" },
    { value: "9ball", label: "9 Ball" },
    { value: "10ball", label: "10 Ball" },
  ],

  // Tournament Types = Bracket Types
  tournamentTypes: [
    { value: "single_elimination", label: "Single Elimination" },
    { value: "double_elimination", label: "Double Elimination" },
    { value: "round_robin", label: "Round Robin" },
  ],

  bracketSizes: [
    { value: "8", label: "8 players" },
    { value: "16", label: "16 players" },
    { value: "32", label: "32 players" },
    { value: "64", label: "64 players" },
    { value: "128", label: "128 players" },
  ],

  stageOptions: [
    { value: "single", label: "Single Stage" },
    { value: "multi", label: "Multi Stage" },
  ],

  bracketOrderingOptions: [
    { value: "random", label: "Random" },
    { value: "seeded", label: "Seeded" },
  ],

  rules: [
    { value: "wpa", label: "WPA Rules" },
    { value: "wnt", label: "WNT Rules" },
    { value: "custom", label: "Custom Rules" },
  ],

  breakFormats: [
    { value: "WinnerBreak", label: "Winner Break" },
    { value: "AlternateBreak", label: "Alternate Break" },
  ],

  yesNoOptions: [
    { value: "yes", label: "Yes" },
    { value: "no", label: "No" },
  ],
};

// Enum mappings for API
export const ENUM_MAPPINGS = {
  playerType: {
    individual: "Singles",
    team: "Doubles",
  },

  bracketType: {
    single_elimination: "SingleElimination",
    double_elimination: "DoubleElimination",
    round_robin: "RoundRobin",
  },

  gameType: {
    "8ball": "EightBall",
    "9ball": "NineBall",
    "10ball": "TenBall",
  },

  ruleType: {
    wpa: "WPA",
    wnt: "WNT",
    custom: "Custom",
  },

  bracketOrdering: {
    random: "Random",
    seeded: "Seeded",
  },
};
