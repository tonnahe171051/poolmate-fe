import { PlusOutlined } from "@ant-design/icons";
import { TOURNAMENT_OPTIONS } from "../../../constants";
import { TOURNAMENT_VALIDATION } from "../../../utils/validation";
import PayoutPreviewSection from "./PayoutPreviewSection";

export const createTournamentFields = ({
  currentFormData,
  payoutTemplates,
  isLoadingPreview,
  payoutPreview,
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
  {
    name: "tournamentType",
    label: "Tournament Type",
    type: "select",
    placeholder: "Select tournament type",
    required: true,
    options: TOURNAMENT_OPTIONS.tournamentTypes,
    span: 24,
    rules: [{ required: true, message: "Tournament type is required" }],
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
    name: "enableOnlinePayment",
    label: "Enable online payment",
    type: "radio",
    defaultValue: "yes",
    options: TOURNAMENT_OPTIONS.yesNoOptions,
    span: 12,
  },

  // Race settings
  {
    name: "winnersRaceTo",
    label: "Winners race to",
    type: "select",
    placeholder: "Select race number",
    required: true,
    options: TOURNAMENT_OPTIONS.raceOptions.filter((opt) =>
      ["3", "5", "7", "9", "11"].includes(opt.value)
    ),
    span: 8,
    rules: [{ required: true, message: "Winners race to is required" }],
  },
  {
    name: "losersRaceTo",
    label: "Losers race to",
    type: "select",
    placeholder: "Select race number",
    required: true,
    options: TOURNAMENT_OPTIONS.raceOptions.filter((opt) =>
      ["3", "5", "7", "9", "11"].includes(opt.value)
    ),
    span: 8,
    rules: [{ required: true, message: "Losers race to is required" }],
  },
  {
    name: "finalsRaceTo",
    label: "Finals Race To",
    type: "select",
    placeholder: "Select race number",
    required: true,
    options: TOURNAMENT_OPTIONS.raceOptions.filter((opt) =>
      ["5", "7", "9", "11", "13"].includes(opt.value)
    ),
    span: 8,
    rules: [{ required: true, message: "Finals race to is required" }],
  },

  // Tournament details
  {
    name: "estimatedBracketSize",
    label: "Estimated Bracket Size (Free plan)",
    type: "select",
    placeholder: "Select bracket size",
    required: true,
    options: TOURNAMENT_OPTIONS.bracketSizes,
    span: 12,
    rules: [{ required: true, message: "Bracket size is required" }],
  },
  {
    name: "rules",
    label: "Rules",
    type: "select",
    placeholder: "Select rules",
    options: TOURNAMENT_OPTIONS.rules,
    span: 12,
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
    max: 999999.99,
    prefix: "$",
    precision: 2,
    rules: [{ validator: TOURNAMENT_VALIDATION.fees.entryFee.validator }],
  },
  {
    name: "adminFee",
    label: "Admin Fee",
    type: "number",
    placeholder: "Enter admin fee",
    span: 8,
    min: 0,
    max: 999999.99,
    prefix: "$",
    precision: 2,
    rules: [{ validator: TOURNAMENT_VALIDATION.fees.adminFee.validator }],
  },
  {
    name: "addedMoney",
    label: "Added Money",
    type: "number",
    placeholder: "Enter added money",
    span: 8,
    min: 0,
    max: 999999.99,
    prefix: "$",
    precision: 2,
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
    prefix: "$",
    precision: 2,
    style: {
      display: currentFormData?.payoutStructure === "custom" ? "block" : "none",
    },
  },

  // Payout preview
  {
    name: "payoutPreview",
    label: "",
    type: "custom",
    span: 24,
    render: () => (
      <PayoutPreviewSection
        isLoadingPreview={isLoadingPreview}
        payoutPreview={payoutPreview}
        currentFormData={currentFormData}
      />
    ),
  },
];
