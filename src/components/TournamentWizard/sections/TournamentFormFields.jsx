import { PlusOutlined } from "@ant-design/icons";
import { TOURNAMENT_OPTIONS } from "../../../constants";
import { TOURNAMENT_VALIDATION } from "../../../utils/validation";

// Helper function to generate power of 2 options up to a max value
const generatePowerOf2Options = (maxValue) => {
  const options = [];
  let power = 1;
  while (power < maxValue) {
    options.push({ value: power, label: `${power} players` });
    power *= 2;
  }
  return options;
};

export const createTournamentFields = ({
  currentFormData,
  payoutTemplates,
  venueOptions,
  isSearchingVenues,
  handleVenueSearch,
  handleVenueSelect,
  handleAddVenue,
}) => [
  {
    name: "name",
    label: "Name",
    type: "input",
    placeholder: "Enter tournament name",
    required: true,
    span: 24,
    rules: TOURNAMENT_VALIDATION.name.rules,
  },

  {
    name: "description",
    label: "Description",
    type: "textarea",
    placeholder: "Enter tournament description (optional)",
    required: false,
    span: 24,
    rows: 4,
    maxLength: 500,
    showCount: true,
  },

  {
    name: "startDate",
    label: "Start Date & Time",
    type: "datetime",
    placeholder: "Select start date and time",
    required: true,
    span: 12,
    showTime: {
      format: "HH:mm",
      minuteStep: 15,
      defaultValue: null,
    },
    format: "YYYY-MM-DD HH:mm",
    rules: TOURNAMENT_VALIDATION.dates.startDate.rules,
    disabledDate: (current) => {
      return current && current.valueOf() < Date.now() - 86400000;
    },
  },

  {
    name: "endDate",
    label: "End Date & Time",
    type: "datetime",
    placeholder: "Select end date and time",
    required: true,
    span: 12,
    showTime: {
      format: "HH:mm",
      minuteStep: 15,
      defaultValue: null,
    },
    format: "YYYY-MM-DD HH:mm",
    rules: [
      { required: true, message: "End date is required" },
      {
        validator: (_, value) => {
          if (!value || !currentFormData?.startDate) return Promise.resolve();
          if (value.valueOf() <= currentFormData.startDate.valueOf()) {
            return Promise.reject(
              new Error("End date must be after start date")
            );
          }
          return Promise.resolve();
        },
      },
    ],
    disabledDate: (current) => {
      const startDate = currentFormData?.startDate;
      if (!startDate) {
        return current && current.valueOf() < Date.now() - 86400000;
      }
      return current && current.valueOf() < startDate.valueOf();
    },
  },

  // Venue fields
  {
    name: "venue",
    label: "Venue",
    type: "autocomplete",
    placeholder: "Search venue by name",
    required: true,
    span: 20,
    onSearch: handleVenueSearch,
    onSelect: handleVenueSelect,
    dataSource: venueOptions,
    loading: isSearchingVenues,
  },
  {
    name: "addVenue",
    label: "",
    type: "button",
    buttonText: "Add Venue",
    buttonIcon: <PlusOutlined />,
    buttonProps: {
      type: "dashed",
      style: { width: "100%", marginTop: "32px" },
      onClick: handleAddVenue,
    },
    span: 4,
  },

  // Tournament settings
  {
    name: "playerType",
    label: "Player Type",
    type: "select",
    placeholder: "Select player type",
    required: true,
    options: TOURNAMENT_OPTIONS.playerTypes,
    span: 12,
    rules: [{ required: true, message: "Player type is required" }],
  },
  {
    name: "gameType",
    label: "Game Type",
    type: "select",
    placeholder: "Select game type",
    required: true,
    options: TOURNAMENT_OPTIONS.gameTypes,
    span: 12,
    rules: [{ required: true, message: "Game type is required" }],
  },

  // Multi-stage selection
  {
    name: "stageType",
    label: "Stage Type",
    type: "radio",
    defaultValue: "single",
    options: TOURNAMENT_OPTIONS.stageOptions,
    span: 24,
    rules: [{ required: true, message: "Stage type is required" }],
  },

  // Stage 1 Settings Header
  {
    name: "stage1Header",
    type: "custom",
    span: 24,
    render: () => (
      <div style={{ marginTop: 16, marginBottom: 8 }}>
        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>
          Stage 1 Settings
        </h3>
        <div style={{ height: 1, background: "#d9d9d9", marginTop: 8 }}></div>
      </div>
    ),
  },

  // Stage 1 Bracket Type: if multi-stage, limit options to Double Elimination only
  {
    name: "stage1Type",
    label: "Stage 1 Bracket Type",
    type: "select",
    placeholder: "Select bracket type",
    required: true,
    options:
      currentFormData?.stageType === "multi"
        ? TOURNAMENT_OPTIONS.tournamentTypes.filter(
            (t) => t.value === "doubleelimination"
          )
        : TOURNAMENT_OPTIONS.tournamentTypes,
    span: 12,
    defaultValue:
      currentFormData?.stageType === "multi"
        ? "doubleelimination"
        : currentFormData?.stage1Type || undefined,
    rules: [{ required: true, message: "Bracket type is required" }],
  },
  {
    name: "stage1Ordering",
    label: "Stage 1 Ordering",
    type: "select",
    placeholder: "Select ordering",
    required: true,
    defaultValue: "random",
    options: TOURNAMENT_OPTIONS.bracketOrderingOptions,
    span: 12,
    rules: [{ required: true, message: "Ordering is required" }],
  },

  // Registration settings
  {
    name: "enableOnlineRegistration",
    label: "Enable online registration",
    type: "radio",
    defaultValue: "yes",
    options: TOURNAMENT_OPTIONS.yesNoOptions,
    span: 12,
  },
  {
    name: "isPublic",
    label: "Public Tournament",
    type: "radio",
    defaultValue: "yes",
    options: TOURNAMENT_OPTIONS.yesNoOptions,
    span: 12,
  },
  {
    name: "winnersRaceTo",
    label: "Winners Race To",
    type: "number",
    placeholder: "Enter race number (e.g., 7)",
    required: true,
    span: 8,
    min: 1,
    precision: 0,
    rules: [{ required: true, message: "Winners race to is required" }],
  },
  {
    name: "losersRaceTo",
    label: "Losers Race To",
    type: "number",
    placeholder: "Enter race number (e.g., 5)",
    required: true,
    span: 8,
    min: 1,
    precision: 0,
    rules: [{ required: true, message: "Losers race to is required" }],
  },
  {
    name: "finalsRaceTo",
    label: "Finals Race To",
    type: "number",
    placeholder: "Enter race number (e.g., 9)",
    required: true,
    span: 8,
    min: 1,
    precision: 0,
    rules: [{ required: true, message: "Finals race to is required" }],
  },

  // Tournament details
  {
    name: "estimatedBracketSize",
    label: "Stage 1 Bracket Size",
    type: "select",
    placeholder: "Select bracket size",
    required: true,
    options: TOURNAMENT_OPTIONS.bracketSizes,
    span: currentFormData?.stageType === "multi" ? 12 : 24,
    rules: [{ required: true, message: "Bracket size is required" }],
  },
  // Players advancing to Stage 2 (only show for multi-stage)
  ...(currentFormData?.stageType === "multi" &&
  currentFormData?.estimatedBracketSize
    ? [
        {
          name: "advanceToStage2Count",
          label: "Players Advancing to Stage 2",
          type: "select",
          placeholder: "Select number of players",
          required: true,
          options: generatePowerOf2Options(
            parseInt(currentFormData.estimatedBracketSize)
          ).filter((option) => option.value > 2),
          span: 12,
          rules: [
            { required: true, message: "Advancing players count is required" },
          ],
        },
      ]
    : []),

  // Stage 2 Settings (only show for multi-stage when advanceToStage2Count is set)
  ...(currentFormData?.stageType === "multi" &&
  currentFormData?.advanceToStage2Count
    ? [
        {
          name: "stage2Header",
          type: "custom",
          span: 24,
          render: () => (
            <div style={{ marginTop: 24, marginBottom: 8 }}>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>
                Stage 2 Settings
              </h3>
              <div
                style={{ height: 1, background: "#d9d9d9", marginTop: 8 }}
              ></div>
            </div>
          ),
        },
        {
          name: "stage2BracketSize",
          label: "Stage 2 Bracket Size",
          type: "number",
          disabled: true,
          value: currentFormData.advanceToStage2Count,
          span: 12,
          suffix: "players",
        },
        {
          name: "stage2Ordering",
          label: "Stage 2 Ordering",
          type: "select",
          placeholder: "Select ordering",
          required: false,
          defaultValue: "random",
          options: TOURNAMENT_OPTIONS.bracketOrderingOptions,
          span: 12,
          tooltip: "Default: Random ordering if not selected",
        },
      ]
    : []),

  {
    name: "rules",
    label: "Rules",
    type: "select",
    placeholder: "Select rules",
    defaultValue: "wpa",
    options: TOURNAMENT_OPTIONS.rules,
    span: 12,
    tooltip:
      "WPA: World Pool-Billiard Association | WNT: World Nineball Tour | Custom: Define your own rules",
  },
  {
    name: "breakFormat",
    label: "Break Format",
    type: "select",
    placeholder: "Select break format",
    required: true,
    defaultValue: "WinnerBreak",
    options: TOURNAMENT_OPTIONS.breakFormats,
    span: 12,
    tooltip:
      "Winner Break: Winner of previous game breaks | Alternate Break: Players alternate breaking",
  },

  // Financial fields
  {
    name: "entryFee",
    label: "Entry Fee",
    type: "number",
    placeholder: "Enter entry fee",
    required: currentFormData?.payoutStructure !== "custom",
    span: 8,
    min: 0,
    suffix: "VND",
    rules: [{ validator: TOURNAMENT_VALIDATION.fees.entryFee.validator }],
  },
  {
    name: "adminFee",
    label: "Admin Fee",
    type: "number",
    placeholder: "Enter admin fee",
    span: 8,
    min: 0,
    suffix: "VND",
    rules: [
      { validator: TOURNAMENT_VALIDATION.fees.adminFee.validator },
      {
        validator: (_, value) => {
          if (
            value !== undefined &&
            value !== null &&
            currentFormData?.entryFee !== undefined &&
            currentFormData?.entryFee !== null &&
            value > currentFormData.entryFee
          ) {
            return Promise.reject(
              new Error("Admin fee cannot be greater than entry fee")
            );
          }
          return Promise.resolve();
        },
      },
    ],
  },
  {
    name: "addedMoney",
    label: "Added Money",
    type: "number",
    placeholder: "Enter added money",
    span: 8,
    min: 0,
    suffix: "VND",
    rules: [{ validator: TOURNAMENT_VALIDATION.fees.addedMoney.validator }],
  },

  // Payout fields
  {
    name: "payoutStructure",
    label: "Payout Structure",
    type: "select",
    placeholder: "Select payout structure",
    required: true,
    span: 12,
    options:
      payoutTemplates.length > 0
        ? [
            ...payoutTemplates.map((template) => ({
              value: template.id,
              label: template.name,
            })),
            { value: "custom", label: "Custom" },
          ]
        : [{ value: "custom", label: "Custom" }],
  },
  {
    name: "totalPrize",
    label: "Total Prize",
    type: "number",
    placeholder: "Enter total prize amount",
    span: 12,
    min: 0,
    addonAfter: "VND",
    style: {
      display: currentFormData?.payoutStructure === "custom" ? "block" : "none",
    },
  },
];
