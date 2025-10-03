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
};
