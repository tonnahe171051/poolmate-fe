export const TOURNAMENT_VALIDATION = {
  name: {
    required: true,
    min: 3,
    max: 200,
    rules: [
      { required: true, message: "Tournament name is required" },
      { max: 200, message: "Tournament name cannot exceed 200 characters" },
      { min: 3, message: "Tournament name must be at least 3 characters" },
      { whitespace: true, message: "Tournament name cannot be empty" },
    ],
  },

  dates: {
    startDate: {
      required: true,
      rules: [
        { required: true, message: "Start date is required" },
        {
          validator: (_, value) => {
            if (!value) return Promise.resolve();
            const now = new Date();
            if (value.valueOf() < now.valueOf()) {
              return Promise.reject(
                new Error("Start date cannot be in the past")
              );
            }
            return Promise.resolve();
          },
        },
      ],
    },
    endDate: {
      required: true,
      rules: [
        { required: true, message: "End date is required" },
        {
          validator: (_, value, formData) => {
            if (!value || !formData?.startDate) return Promise.resolve();
            if (value.valueOf() <= formData.startDate.valueOf()) {
              return Promise.reject(
                new Error("End date must be after start date")
              );
            }
            return Promise.resolve();
          },
        },
      ],
    },
  },

  fees: {
    entryFee: {
      min: 0,
      validator: (_, value, formData) => {
        const isCustomPayout = formData?.payoutStructure === "custom";
        if (
          !isCustomPayout &&
          (value === null || value === undefined || value === "")
        ) {
          return Promise.reject(
            new Error("Entry fee is required for template payout")
          );
        }
        if (
          value !== null &&
          value !== undefined &&
          value !== "" &&
          value < 0
        ) {
          return Promise.reject(
            new Error("Entry fee must be greater than 0 VND")
          );
        }
        return Promise.resolve();
      },
    },
    adminFee: {
      min: 0,
      validator: (_, value) => {
        if (
          value !== null &&
          value !== undefined &&
          value !== "" &&
          value < 0
        ) {
          return Promise.reject(
            new Error("Admin fee must be greater than 0 VND")
          );
        }
        return Promise.resolve();
      },
    },
    addedMoney: {
      min: 0,
      validator: (_, value) => {
        if (
          value !== null &&
          value !== undefined &&
          value !== "" &&
          value < 0
        ) {
          return Promise.reject(
            new Error("Added money must be greater than 0 VND")
          );
        }
        return Promise.resolve();
      },
    },
  },

  venue: {
    required: true,
    rules: [
      { required: true, message: "Venue is required" },
      {
        validator: (_, value, formData) => {
          if (!value || !formData?.venueId) {
            return Promise.reject(new Error("Please select a valid venue"));
          }
          return Promise.resolve();
        },
      },
    ],
  },

  players: {
    estimatedBracketSize: {
      required: true,
      min: 2,
      max: 128,
      rules: [
        { required: true, message: "Bracket size is required" },
        {
          validator: (_, value) => {
            const num = parseInt(value);
            if (isNaN(num) || num < 2 || num > 128) {
              return Promise.reject(
                new Error("Bracket size must be between 2 and 128 players")
              );
            }
            return Promise.resolve();
          },
        },
      ],
    },
  },

  payout: {
    payoutStructure: {
      required: true,
      rules: [{ required: true, message: "Payout structure is required" }],
    },
    totalPrize: {
      min: 0,
      validator: (_, value, formData) => {
        const isCustomPayout = formData?.payoutStructure === "custom";
        if (
          isCustomPayout &&
          (value === null || value === undefined || value === "")
        ) {
          return Promise.reject(
            new Error("Total prize is required for custom payout")
          );
        }
        if (
          value !== null &&
          value !== undefined &&
          value !== "" &&
          value < 0
        ) {
          return Promise.reject(
            new Error("Total prize must be greater than $0")
          );
        }
        return Promise.resolve();
      },
    },
  },
};

// Helper validation functions
export const validateDateRange = (startDate, endDate) => {
  if (!startDate || !endDate) return true;
  return endDate.valueOf() > startDate.valueOf();
};

export const validateCustomPayout = (payoutStructure, totalPrize) => {
  if (payoutStructure === "custom") {
    return totalPrize !== null && totalPrize !== undefined && totalPrize !== "";
  }
  return true;
};

export const validateTemplatePayout = (
  payoutStructure,
  entryFee,
  bracketSize
) => {
  if (payoutStructure !== "custom") {
    return (
      entryFee !== null &&
      entryFee !== undefined &&
      entryFee !== "" &&
      bracketSize !== null &&
      bracketSize !== undefined &&
      bracketSize !== ""
    );
  }
  return true;
};

/**
 * Custom error class for tournament validation
 */
export class TournamentValidationError extends Error {
  constructor(field, message) {
    super(message);
    this.field = field;
    this.name = "TournamentValidationError";
  }
}

/**
 * Validate tournament form data before submission
 * @param {Object} formData - Form data to validate
 * @returns {Array<TournamentValidationError>} Array of validation errors
 */
export const validateTournamentData = (formData) => {
  const errors = [];

  // Required: Tournament name
  if (!formData.name?.trim()) {
    errors.push(
      new TournamentValidationError("name", "Tournament name is required")
    );
  }

  if (formData.name?.length > 200) {
    errors.push(
      new TournamentValidationError(
        "name",
        "Tournament name must be less than 200 characters"
      )
    );
  }

  // Required: Bracket size with range validation
  const bracketSize = parseInt(formData.estimatedBracketSize);
  if (isNaN(bracketSize) || bracketSize < 2 || bracketSize > 256) {
    errors.push(
      new TournamentValidationError(
        "estimatedBracketSize",
        "Bracket size must be between 2 and 256"
      )
    );
  }

  // Date validation
  if (formData.startDate && formData.endDate) {
    const start = new Date(formData.startDate);
    const end = new Date(formData.endDate);
    if (end < start) {
      errors.push(
        new TournamentValidationError(
          "endDate",
          "End date must be after start date"
        )
      );
    }
  }

  // Multi-stage validation
  const isMultiStage = formData.isMultiStage || formData.stageType === "multi";
  if (isMultiStage) {
    if (!formData.advanceToStage2Count) {
      errors.push(
        new TournamentValidationError(
          "advanceToStage2Count",
          "Must specify how many players advance to stage 2"
        )
      );
    }

    const advanceCount = parseInt(formData.advanceToStage2Count);
    if (advanceCount >= bracketSize) {
      errors.push(
        new TournamentValidationError(
          "advanceToStage2Count",
          "Advance count must be less than bracket size"
        )
      );
    }
  }

  return errors;
};
