// Phone validation - supports international format
export const phoneValidation = {
  validator: (_, value) => {
    if (!value || value.trim() === "") return Promise.resolve();

    const trimmed = value.trim();
    // Must be 10-15 digits, optional leading '+'
    const phoneRegex = /^\+?\d{10,15}$/;

    if (!phoneRegex.test(trimmed)) {
      return Promise.reject(
        new Error(
          "Invalid phone number. Must be 10-15 digits, optional leading '+'."
        )
      );
    }
    return Promise.resolve();
  },
};

// Player name validation
export const displayNameRules = [
  { required: true, message: "Please enter player name" },
  { min: 1, message: "Player name cannot be empty" },
  { max: 200, message: "Player name cannot exceed 200 characters" },
  {
    validator: (_, value) => {
      if (!value) return Promise.resolve();
      if (value.trim().length === 0) {
        return Promise.reject(
          new Error("Player name cannot be only whitespace")
        );
      }
      return Promise.resolve();
    },
  },
];

// Nickname validation
export const nicknameRules = [
  { max: 100, message: "Nickname cannot exceed 100 characters" },
];

// Country code validation (2 letters)
export const countryRules = [
  { len: 2, message: "Country code must be exactly 2 letters" },
  {
    pattern: /^[A-Z]{2}$/,
    message: "Country code must be 2 uppercase letters (e.g., US, VN)",
  },
];

// Skill level validation (supports both skill level 1-10 and Fargo rating 0-1000)
export const skillLevelRules = [
  {
    type: "number",
    min: 0,
    max: 1000,
    message:
      "Skill level must be between 0 and 1000 (1-10 for skill level, or 0-1000 for Fargo rating)",
  },
];

// Seed validation
export const seedRules = [
  {
    type: "number",
    min: 1,
    message: "Seed must be a positive number",
  },
];

export const PLAYER_VALIDATION = {
  displayName: { rules: displayNameRules },
  nickname: { rules: nicknameRules },
  email: { rules: [{ type: "email", message: "Please enter a valid email" }] },
  phone: { validator: phoneValidation.validator },
  country: { rules: countryRules },
  skillLevel: { rules: skillLevelRules },
  seed: { rules: seedRules },
};
