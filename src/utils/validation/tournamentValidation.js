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
      max: 999999.99,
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
          (value < 0 || value > 999999.99)
        ) {
          return Promise.reject(
            new Error("Entry fee must be between $0 and $999,999.99")
          );
        }
        return Promise.resolve();
      },
    },
    adminFee: {
      min: 0,
      max: 999999.99,
      validator: (_, value) => {
        if (
          value !== null &&
          value !== undefined &&
          value !== "" &&
          (value < 0 || value > 999999.99)
        ) {
          return Promise.reject(
            new Error("Admin fee must be between $0 and $999,999.99")
          );
        }
        return Promise.resolve();
      },
    },
    addedMoney: {
      min: 0,
      max: 999999.99,
      validator: (_, value) => {
        if (
          value !== null &&
          value !== undefined &&
          value !== "" &&
          (value < 0 || value > 999999.99)
        ) {
          return Promise.reject(
            new Error("Added money must be between $0 and $999,999.99")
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
      max: 999999.99,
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
          (value < 0 || value > 999999.99)
        ) {
          return Promise.reject(
            new Error("Total prize must be between $0 and $999,999.99")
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
