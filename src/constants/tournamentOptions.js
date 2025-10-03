export const TOURNAMENT_OPTIONS = {
  playerTypes: [
    { value: "individual", label: "Individual" },
    { value: "team", label: "Team" },
  ],

  gameTypes: [
    { value: "8ball", label: "8 Ball" },
    { value: "9ball", label: "9 Ball" },
    { value: "10ball", label: "10 Ball" },
    { value: "straight", label: "Straight Pool" },
  ],

  tournamentTypes: [
    { value: "single_elimination", label: "Single Elimination" },
    { value: "double_elimination", label: "Double Elimination" },
    { value: "round_robin", label: "Round Robin" },
    { value: "swiss", label: "Swiss System" },
  ],

  raceOptions: [
    { value: "3", label: "Race to 3" },
    { value: "5", label: "Race to 5" },
    { value: "7", label: "Race to 7" },
    { value: "9", label: "Race to 9" },
    { value: "11", label: "Race to 11" },
    { value: "13", label: "Race to 13" },
  ],

  bracketSizes: [
    { value: "8", label: "8 players" },
    { value: "16", label: "16 players" },
    { value: "32", label: "32 players" },
    { value: "64", label: "64 players" },
    { value: "128", label: "128 players" },
  ],

  rules: [
    { value: "wpa", label: "WPA Rules" },
    { value: "bca", label: "BCA Rules" },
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
    swiss: "Swiss",
  },

  gameType: {
    "8ball": "EightBall",
    "9ball": "NineBall",
    "10ball": "TenBall",
    straight: "StraightPool",
  },

  ruleType: {
    wpa: "WPA",
    bca: "BCA",
    wnt: "WNT",
    custom: "Custom",
  },
};
