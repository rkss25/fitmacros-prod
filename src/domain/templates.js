import { INPUT_LIMITS } from './inputLimits';
import { calculateCaloriesFromMacros } from './macros';
import { normalizeFoodIconId } from './foodIcons';
import { sanitizeFoodImageForWrite } from './foodImages';
import { cleanMealDescription } from './mealDescriptions';

const TEMPLATE_LIMITS = {
  maxNameLength: INPUT_LIMITS.foodName.maxLength,
  maxDescriptionLength: INPUT_LIMITS.mealDescription.maxLength,
  maxCategoryLength: 40,
  minDefaultServings: INPUT_LIMITS.mealServings.min,
  maxDefaultServings: INPUT_LIMITS.mealServings.max,
  minMacroGrams: 0,
  maxProteinGrams: INPUT_LIMITS.mealProteinG.max,
  maxCarbsGrams: INPUT_LIMITS.mealCarbsG.max,
  maxFatGrams: INPUT_LIMITS.mealFatG.max,
  minCalories: INPUT_LIMITS.mealCalories.min,
  maxCalories: INPUT_LIMITS.mealCalories.max,
};

const DEFAULT_RECURRING_DAYS_OF_WEEK = [0, 1, 2, 3, 4, 5, 6];

export const AUTO_LOG_TIMING_MODES = {
  CATEGORY_DEFAULT: 'category_default',
  CUSTOM_TIME: 'custom_time',
};

const CATEGORY_DEFAULT_AUTO_LOG_MINUTES = {
  breakfast: 8 * 60,
  lunch: 13 * 60,
  dinner: 19 * 60,
  snack: 16 * 60,
};

function toFiniteNumber(value, fallback = 0) {
  const parsedValue = Number(value);

  if (!Number.isFinite(parsedValue)) {
    return fallback;
  }

  return parsedValue;
}

function roundToTwoDecimals(value) {
  return Math.round(toFiniteNumber(value) * 100) / 100;
}

function normalizeText(value, fallback = '') {
  return String(value ?? fallback).trim();
}

function clampTextLength(value, maxLength, fallback = '') {
  return normalizeText(value, fallback).slice(0, maxLength);
}

function clampNumber(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function normalizeIsoDate(value) {
  const normalizedValue = normalizeText(value);

  if (!/^\d{4}-\d{2}-\d{2}$/.test(normalizedValue)) {
    return '';
  }

  return normalizedValue;
}

function normalizeRecurringDaysOfWeek(value) {
  if (!Array.isArray(value)) {
    return [...DEFAULT_RECURRING_DAYS_OF_WEEK];
  }

  const normalizedDays = Array.from(
    new Set(
      value
        .map((entry) => Number(entry))
        .filter((entry) => Number.isInteger(entry) && entry >= 0 && entry <= 6)
    )
  ).sort((left, right) => left - right);

  return normalizedDays;
}

function normalizeScheduledMinuteOfDay(value) {
  const parsedValue = Number(value);

  if (!Number.isInteger(parsedValue) || parsedValue < 0 || parsedValue > 1439) {
    return null;
  }

  return parsedValue;
}

function normalizeRecurringLog(value = {}) {
  const isInfinite = value?.isInfinite !== false;
  const enabled = Boolean(value?.enabled);
  const startDate = normalizeIsoDate(value?.startDate);
  const endDate = isInfinite ? '' : normalizeIsoDate(value?.endDate);
  const daysOfWeek = normalizeRecurringDaysOfWeek(value?.daysOfWeek);
  const timingMode =
    value?.timingMode === AUTO_LOG_TIMING_MODES.CUSTOM_TIME
      ? AUTO_LOG_TIMING_MODES.CUSTOM_TIME
      : AUTO_LOG_TIMING_MODES.CATEGORY_DEFAULT;
  const scheduledMinuteOfDay =
    timingMode === AUTO_LOG_TIMING_MODES.CUSTOM_TIME
      ? normalizeScheduledMinuteOfDay(value?.scheduledMinuteOfDay)
      : null;

  return {
    enabled,
    isInfinite,
    startDate,
    endDate,
    daysOfWeek,
    timingMode,
    scheduledMinuteOfDay,
  };
}

export function normalizeTemplateInput(template = {}) {
  const defaultServings = roundToTwoDecimals(
    toFiniteNumber(template.defaultServings, TEMPLATE_LIMITS.minDefaultServings)
  );

  return {
    name: clampTextLength(template.name, TEMPLATE_LIMITS.maxNameLength),
    category:
      clampTextLength(
        template.category || 'uncategorized',
        TEMPLATE_LIMITS.maxCategoryLength,
        'uncategorized'
      ) || 'uncategorized',
    favorite: Boolean(template.favorite),
    foodIconId: normalizeFoodIconId(template.foodIconId),
    foodImage: sanitizeFoodImageForWrite(template.foodImage),
    description: cleanMealDescription(template.description, TEMPLATE_LIMITS.maxDescriptionLength),
    defaultServings,
    proteinG: Math.max(roundToTwoDecimals(toFiniteNumber(template.proteinG)), 0),
    carbsG: Math.max(roundToTwoDecimals(toFiniteNumber(template.carbsG)), 0),
    fatG: Math.max(roundToTwoDecimals(toFiniteNumber(template.fatG)), 0),
    kcal: Math.max(roundToTwoDecimals(toFiniteNumber(template.kcal)), 0),
    recurringLog: normalizeRecurringLog(template.recurringLog),
  };
}

export function isTemplatePremiumLocked(template = {}) {
  return template?.accessState === 'locked' || template?.premiumLocked === true;
}

export function getTemplatePremiumLockPromptCopy(template = {}) {
  const templateName = normalizeText(template?.name, 'this saved meal') || 'this saved meal';

  return {
    title: 'Unlock saved meal access',
    message: `${templateName} is above the Free plan saved-meal limit. Upgrade to Premium to use unlimited saved meals again.`,
    ctaLabel: 'View Premium',
  };
}


function normalizeCategoryDefaultAutoLogMinutes(category = '') {
  const normalizedCategory = normalizeText(category).toLowerCase();
  return CATEGORY_DEFAULT_AUTO_LOG_MINUTES[normalizedCategory] ?? 12 * 60;
}

export function resolveAutoLogScheduledMinuteOfDay(template = {}) {
  const normalizedTemplate = normalizeTemplateInput(template);
  const recurringLog = normalizedTemplate.recurringLog || {};

  if (
    recurringLog.timingMode === AUTO_LOG_TIMING_MODES.CUSTOM_TIME &&
    Number.isInteger(recurringLog.scheduledMinuteOfDay)
  ) {
    return recurringLog.scheduledMinuteOfDay;
  }

  return normalizeCategoryDefaultAutoLogMinutes(normalizedTemplate.category);
}

export function buildAutoLogTimestampForDay(dayId, template = {}) {
  const safeDayId = normalizeIsoDate(dayId);

  if (!safeDayId) {
    return new Date();
  }

  const scheduledMinuteOfDay = resolveAutoLogScheduledMinuteOfDay(template);
  const hours = Math.floor(scheduledMinuteOfDay / 60);
  const minutes = scheduledMinuteOfDay % 60;
  const loggedAt = new Date(Date.UTC(
    Number(safeDayId.slice(0, 4)),
    Number(safeDayId.slice(5, 7)) - 1,
    Number(safeDayId.slice(8, 10)),
    hours,
    minutes,
    0,
    0
  ));

  return Number.isNaN(loggedAt.getTime())
    ? new Date(Date.UTC(
        Number(safeDayId.slice(0, 4)),
        Number(safeDayId.slice(5, 7)) - 1,
        Number(safeDayId.slice(8, 10)),
        12,
        0,
        0,
        0
      ))
    : loggedAt;
}

export function getTemplateSuggestedCalories(template = {}) {
  const normalizedTemplate = normalizeTemplateInput(template);

  return Math.round(
    calculateCaloriesFromMacros({
      proteinG: normalizedTemplate.proteinG,
      carbsG: normalizedTemplate.carbsG,
      fatG: normalizedTemplate.fatG,
    })
  );
}

export function validateTemplateInput(template = {}) {
  const normalizedTemplate = normalizeTemplateInput(template);
  const errors = {};

  if (!normalizedTemplate.name) {
    errors.name = 'Name is required.';
  }

  if (
    normalizedTemplate.defaultServings < TEMPLATE_LIMITS.minDefaultServings ||
    normalizedTemplate.defaultServings > TEMPLATE_LIMITS.maxDefaultServings
  ) {
    errors.defaultServings = `Serving must be between ${TEMPLATE_LIMITS.minDefaultServings} and ${TEMPLATE_LIMITS.maxDefaultServings}.`;
  }

  if (normalizedTemplate.proteinG > TEMPLATE_LIMITS.maxProteinGrams) {
    errors.proteinG = `Protein cannot exceed ${TEMPLATE_LIMITS.maxProteinGrams} g.`;
  }

  if (normalizedTemplate.carbsG > TEMPLATE_LIMITS.maxCarbsGrams) {
    errors.carbsG = `Carbs cannot exceed ${TEMPLATE_LIMITS.maxCarbsGrams} g.`;
  }

  if (normalizedTemplate.fatG > TEMPLATE_LIMITS.maxFatGrams) {
    errors.fatG = `Fat cannot exceed ${TEMPLATE_LIMITS.maxFatGrams} g.`;
  }

  if (
    normalizedTemplate.kcal < TEMPLATE_LIMITS.minCalories ||
    normalizedTemplate.kcal > TEMPLATE_LIMITS.maxCalories
  ) {
    errors.kcal = `Calories must be between ${TEMPLATE_LIMITS.minCalories} and ${TEMPLATE_LIMITS.maxCalories}.`;
  }

  if (
    normalizedTemplate.recurringLog.enabled &&
    !normalizedTemplate.recurringLog.startDate
  ) {
    errors.recurringLog = 'Recurring log requires a start date.';
  }

  if (
    normalizedTemplate.recurringLog.enabled &&
    !normalizedTemplate.recurringLog.daysOfWeek.length
  ) {
    errors.recurringLog = 'Recurring log requires at least one day of week.';
  }

  if (
    normalizedTemplate.recurringLog.enabled &&
    !normalizedTemplate.recurringLog.isInfinite &&
    !normalizedTemplate.recurringLog.endDate
  ) {
    errors.recurringLog = 'Recurring log requires an end date or infinity.';
  }

  if (
    normalizedTemplate.recurringLog.enabled &&
    !normalizedTemplate.recurringLog.isInfinite &&
    normalizedTemplate.recurringLog.startDate &&
    normalizedTemplate.recurringLog.endDate &&
    normalizedTemplate.recurringLog.endDate <
      normalizedTemplate.recurringLog.startDate
  ) {
    errors.recurringLog =
      'Recurring log end date must be on or after the start date.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    firstError: Object.values(errors)[0] || '',
    normalizedTemplate,
  };
}


export function buildTemplateMutationInput(template = {}, overrides = {}) {
  const hasRecurringOverride = Object.prototype.hasOwnProperty.call(
    overrides,
    'recurringLog'
  );
  const normalizedTemplate = normalizeTemplateInput({
    ...template,
    ...overrides,
    recurringLog: hasRecurringOverride
      ? overrides.recurringLog
      : template?.recurringLog,
  });

  return {
    name: normalizedTemplate.name,
    category: normalizedTemplate.category,
    favorite: normalizedTemplate.favorite,
    foodIconId: normalizedTemplate.foodImage ? '' : normalizedTemplate.foodIconId,
    foodImage: normalizedTemplate.foodImage,
    description: normalizedTemplate.description,
    defaultServings: normalizedTemplate.defaultServings,
    proteinG: normalizedTemplate.proteinG,
    carbsG: normalizedTemplate.carbsG,
    fatG: normalizedTemplate.fatG,
    kcal: normalizedTemplate.kcal,
    recurringLog: normalizedTemplate.recurringLog,
  };
}

export function sanitizeTemplateForWrite(template = {}) {
  const validation = validateTemplateInput(template);

  if (!validation.isValid) {
    throw new Error(validation.firstError || 'Template data is invalid.');
  }

  const normalizedTemplate = validation.normalizedTemplate;
  const suggestedCalories = getTemplateSuggestedCalories(normalizedTemplate);

  return {
    name: normalizedTemplate.name,
    category: normalizedTemplate.category,
    favorite: normalizedTemplate.favorite,
    foodIconId: normalizedTemplate.foodImage ? '' : normalizedTemplate.foodIconId,
    foodImage: normalizedTemplate.foodImage,
    description: normalizedTemplate.description,
    defaultServings: clampNumber(
      normalizedTemplate.defaultServings,
      TEMPLATE_LIMITS.minDefaultServings,
      TEMPLATE_LIMITS.maxDefaultServings
    ),
    proteinG: clampNumber(
      normalizedTemplate.proteinG,
      TEMPLATE_LIMITS.minMacroGrams,
      TEMPLATE_LIMITS.maxProteinGrams
    ),
    carbsG: clampNumber(
      normalizedTemplate.carbsG,
      TEMPLATE_LIMITS.minMacroGrams,
      TEMPLATE_LIMITS.maxCarbsGrams
    ),
    fatG: clampNumber(
      normalizedTemplate.fatG,
      TEMPLATE_LIMITS.minMacroGrams,
      TEMPLATE_LIMITS.maxFatGrams
    ),
    kcal: clampNumber(
      normalizedTemplate.kcal || suggestedCalories,
      TEMPLATE_LIMITS.minCalories,
      TEMPLATE_LIMITS.maxCalories
    ),
    recurringLog: normalizedTemplate.recurringLog.enabled
      ? {
          enabled: true,
          isInfinite: normalizedTemplate.recurringLog.isInfinite,
          startDate: normalizedTemplate.recurringLog.startDate,
          endDate: normalizedTemplate.recurringLog.isInfinite
            ? ''
            : normalizedTemplate.recurringLog.endDate,
          daysOfWeek: normalizedTemplate.recurringLog.daysOfWeek.length
            ? normalizedTemplate.recurringLog.daysOfWeek
            : [...DEFAULT_RECURRING_DAYS_OF_WEEK],
          timingMode: normalizedTemplate.recurringLog.timingMode,
          scheduledMinuteOfDay:
            normalizedTemplate.recurringLog.timingMode === AUTO_LOG_TIMING_MODES.CUSTOM_TIME
              ? normalizedTemplate.recurringLog.scheduledMinuteOfDay
              : null,
        }
      : {
          enabled: false,
          isInfinite: true,
          startDate: '',
          endDate: '',
          daysOfWeek: [...DEFAULT_RECURRING_DAYS_OF_WEEK],
          timingMode: AUTO_LOG_TIMING_MODES.CATEGORY_DEFAULT,
          scheduledMinuteOfDay: null,
        },
  };
}

// FILE: /src/domain/templates.js