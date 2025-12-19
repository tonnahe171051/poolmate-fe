import { ENUM_MAPPINGS } from "../../constants/tournamentOptions";

/**
 * Map enum values from frontend to backend format
 * @param {string} category - Enum category (e.g., "bracketOrdering", "playerType")
 * @param {string} value - Frontend value to map
 * @param {string} defaultValue - Default value if mapping not found
 * @returns {string} Mapped backend enum value
 */
const mapEnumValue = (category, value, defaultValue = null) => {
  const mapping = ENUM_MAPPINGS[category];
  if (!mapping) {
    console.warn(`No mapping found for category: ${category}`);
    return defaultValue;
  }
  return mapping[value] || defaultValue || value;
};

/**
 * Format date to ISO string
 * @param {Date|moment|string} date - Date to format
 * @returns {string} ISO formatted date string
 */
const formatDate = (date) => {
  if (!date) return new Date().toISOString();
  if (date.format) return date.toISOString(); // moment object
  return new Date(date).toISOString();
};

/**
 * Determine if tournament is multi-stage
 * @param {Object} formData - Form data
 * @returns {boolean} True if multi-stage
 */
const determineMultiStage = (formData) => {
  return formData.stageType === "multi" || formData.isMultiStage === true;
};

/**
 * Map bracket settings for tournament
 * @param {Object} formData - Form data
 * @param {boolean} isMultiStage - Whether tournament is multi-stage
 * @returns {Object} Bracket settings for API payload
 */
const mapBracketSettings = (formData, isMultiStage) => {
  const stage1Type = mapEnumValue(
    "bracketType",
    formData.stage1Type || formData.bracketType,
    "DoubleElimination"
  );

  const stage1Ordering = mapEnumValue(
    "bracketOrdering",
    formData.stage1Ordering || "random",
    "Random"
  );

  const stage2Ordering = mapEnumValue(
    "bracketOrdering",
    formData.stage2Ordering || "random",
    "Random"
  );

  return {
    isMultiStage,

    // For all tournaments
    bracketType: stage1Type,
    bracketOrdering: stage1Ordering,

    // Multi-stage specific
    stage1Type: isMultiStage ? stage1Type : null,
    stage1Ordering: isMultiStage ? stage1Ordering : null,
    stage2Ordering: isMultiStage ? stage2Ordering : null,
    advanceToStage2Count: isMultiStage
      ? parseIntOrNull(formData.advanceToStage2Count)
      : null,
  };
};

/**
 * Map race-to settings
 * @param {Object} formData - Form data
 * @returns {Object} Race-to settings for API payload
 */
const mapRaceToSettings = (formData) => ({
  winnersRaceTo: parseIntOrNull(formData.winnersRaceTo),
  losersRaceTo: parseIntOrNull(formData.losersRaceTo),
  finalsRaceTo: parseIntOrNull(formData.finalsRaceTo),
});

/**
 * Map financial settings
 * @param {Object} formData - Form data
 * @returns {Object} Financial settings for API payload
 */
const mapFinancialSettings = (formData) => ({
  entryFee: parseFloatOrNull(formData.entryFee),
  adminFee: parseFloatOrNull(formData.adminFee),
  addedMoney: parseFloatOrNull(formData.addedMoney),
});

/**
 * Map payout settings
 * @param {Object} formData - Form data
 * @returns {Object} Payout settings for API payload
 */
const mapPayoutSettings = (formData) => {
  const isCustomPayout = formData.payoutStructure === "custom";

  return {
    payoutMode: isCustomPayout ? "Custom" : "Template",
    payoutTemplateId: isCustomPayout
      ? null
      : parseIntOrNull(formData.payoutStructure),
    totalPrize: isCustomPayout ? parseFloatOrNull(formData.totalPrize) : null,
  };
};

/**
 * Validate bracket size
 * @param {number|string} value - Bracket size value
 * @returns {number} Validated bracket size
 * @throws {Error} If bracket size is invalid
 */
const validateBracketSize = (value) => {
  const size = parseInt(value);
  if (isNaN(size) || size < 2 || size > 256) {
    throw new Error("Bracket size must be between 2 and 256");
  }
  return size;
};

/**
 * Validate and trim string
 * @param {string} value - String value
 * @param {string} errorMessage - Error message if validation fails
 * @returns {string} Trimmed string
 * @throws {Error} If string is empty
 */
const validateAndTrimString = (value, errorMessage) => {
  const trimmed = value?.trim();
  if (!trimmed) {
    throw new Error(errorMessage);
  }
  return trimmed;
};

/**
 * Trim string or return null
 * @param {string} value - String value
 * @returns {string|null} Trimmed string or null
 */
const trimOrNull = (value) => value?.trim() || null;

/**
 * Parse integer or return null
 * @param {string|number} value - Value to parse
 * @returns {number|null} Parsed integer or null
 */
const parseIntOrNull = (value) => {
  const parsed = parseInt(value);
  return isNaN(parsed) ? null : parsed;
};

/**
 * Parse float or return null
 * @param {string|number} value - Value to parse
 * @returns {number|null} Parsed float or null
 */
const parseFloatOrNull = (value) => {
  const parsed = parseFloat(value);
  return isNaN(parsed) ? null : parsed;
};

/**
 * Clean payload for update (remove nulls/undefined)
 * @param {Object} payload - Payload to clean
 * @returns {Object} Cleaned payload
 */
const cleanPayloadForUpdate = (payload) => {
  const cleaned = { ...payload };
  Object.keys(cleaned).forEach((key) => {
    if (cleaned[key] === null || cleaned[key] === undefined) {
      delete cleaned[key];
    }
  });
  return cleaned;
};

/**
 * Clean payload for create (convert undefined to null)
 * @param {Object} payload - Payload to clean
 * @returns {Object} Cleaned payload
 */
const cleanPayloadForCreate = (payload) => {
  const cleaned = { ...payload };
  Object.keys(cleaned).forEach((key) => {
    if (cleaned[key] === undefined) {
      cleaned[key] = null;
    }
  });
  return cleaned;
};

/**
 * Build tournament payload for both create and update
 * @param {Object} formData - Form data from wizard
 * @param {boolean} isUpdate - Whether this is for update API
 * @returns {Object} API-ready payload
 */
export const buildTournamentPayload = (formData, isUpdate = false) => {
  const isMultiStage = determineMultiStage(formData);
  const bracketSettings = mapBracketSettings(formData, isMultiStage);
  const raceToSettings = mapRaceToSettings(formData);
  const financialSettings = mapFinancialSettings(formData);
  const payoutSettings = mapPayoutSettings(formData);
  const payload = {
    name: isUpdate
      ? trimOrNull(formData.name)
      : validateAndTrimString(formData.name, "Tournament name is required"),
    description: trimOrNull(formData.description),
    startUtc: formatDate(formData.startDate) || new Date().toISOString(),
    endUtc: formatDate(formData.endDate),
    venueId: parseIntOrNull(formData.venueId),

    // Registration settings - use nullish coalescing for default values
    isPublic: (formData.isPublic ?? "yes") === "yes",
    onlineRegistrationEnabled:
      (formData.enableOnlineRegistration ?? "yes") === "yes",

    bracketSizeEstimate: isUpdate
      ? parseIntOrNull(formData.estimatedBracketSize)
      : validateBracketSize(formData.estimatedBracketSize || 8),
    playerType: mapEnumValue("playerType", formData.playerType, "Singles"),
    gameType: mapEnumValue("gameType", formData.gameType, "NineBall"),
    rule: mapEnumValue("ruleType", formData.rules, "WPA"),
    breakFormat: formData.breakFormat || "WinnerBreak",
    ...bracketSettings,

    ...raceToSettings,

    ...financialSettings,

    ...payoutSettings,
  };

  return isUpdate
    ? cleanPayloadForUpdate(payload)
    : cleanPayloadForCreate(payload);
};
