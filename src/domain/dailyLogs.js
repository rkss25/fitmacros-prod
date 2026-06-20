import { normalizeTemplateInput } from './templates';
import { normalizeFoodIconId } from './foodIcons';
import { sanitizeFoodImageForWrite } from './foodImages';
import { cleanMealDescription } from './mealDescriptions';

const DAILY_LOG_LIMITS = {
  maxServings: 100,
  maxMacroGrams: 5000,
  maxCalories: 50000,
  maxTemplateNameLength: 80,
  maxCategoryLength: 40,
  maxDescriptionLength: 2000,
};

export const ENTRY_SOURCE_TYPES = {
  MANUAL: 'manual',
  QUICK_LOG: 'quick_log',
  QUICK_ADD: 'quick_add',
  AUTO_LOG: 'auto_log',
  ADJUSTMENT: 'adjustment',
};

export const DAILY_ADJUSTMENT_ENTRY_ID = 'daily-adjustment';

function toFiniteNumber(value, fallback = 0) {
  const numericValue = Number(value);

  if (!Number.isFinite(numericValue)) {
    return fallback;
  }

  return numericValue;
}

function roundMacroValue(value) {
  return Math.round(toFiniteNumber(value) * 100) / 100;
}

function clampToNonNegative(value) {
  return Math.max(roundMacroValue(value), 0);
}

function clampSignedMagnitude(value, limit) {
  const roundedValue = roundMacroValue(value);
  return Math.max(Math.min(roundedValue, limit), -limit);
}

function normalizeText(value, fallback = '') {
  return String(value ?? fallback).trim();
}

function clampTextLength(value, maxLength, fallback = '') {
  return normalizeText(value, fallback).slice(0, maxLength);
}

function normalizeSignedDayTotals(totals = {}) {
  return {
    proteinG: roundMacroValue(
      totals.proteinG ??
        totals.protein ??
        totals.p_g ??
        totals.totalProtein ??
        0
    ),
    carbsG: roundMacroValue(
      totals.carbsG ?? totals.carbs ?? totals.c_g ?? totals.totalCarbs ?? 0
    ),
    fatG: roundMacroValue(
      totals.fatG ?? totals.fats ?? totals.f_g ?? totals.totalFat ?? 0
    ),
    kcal: roundMacroValue(
      totals.kcal ??
        totals.calories ??
        totals.kcalTotal ??
        totals.totalKcal ??
        0
    ),
  };
}

export function normalizeAdjustmentMeta(meta = null) {
  if (!meta || typeof meta !== 'object') {
    return null;
  }

  return {
    targetTotals: normalizeDayTotals(meta.targetTotals || {}),
    baseTotals: normalizeDayTotals(meta.baseTotals || {}),
  };
}

export function normalizeEntrySource(value) {
  const normalizedValue = String(value || '')
    .trim()
    .toLowerCase();

  if (Object.values(ENTRY_SOURCE_TYPES).includes(normalizedValue)) {
    return normalizedValue;
  }

  return ENTRY_SOURCE_TYPES.MANUAL;
}

export function isAutoLoggedEntry(entry = {}) {
  return normalizeEntrySource(entry?.source) === ENTRY_SOURCE_TYPES.AUTO_LOG;
}

export function isAdjustmentEntry(entry = {}) {
  return normalizeEntrySource(entry?.source) === ENTRY_SOURCE_TYPES.ADJUSTMENT;
}

export function buildTemplateSnapshot(template = {}) {
  const normalizedTemplate = normalizeTemplateInput(template);

  return {
    name: normalizedTemplate.name,
    category: normalizedTemplate.category,
    favorite: normalizedTemplate.favorite,
    foodIconId: normalizedTemplate.foodImage ? '' : normalizedTemplate.foodIconId,
    foodImage: normalizedTemplate.foodImage,
    description: normalizedTemplate.description || '',
    defaultServings: normalizedTemplate.defaultServings,
    proteinG: normalizedTemplate.proteinG,
    carbsG: normalizedTemplate.carbsG,
    fatG: normalizedTemplate.fatG,
    kcal: normalizedTemplate.kcal,
    recurringLog: normalizedTemplate.recurringLog,
  };
}

export function normalizeTemplateSnapshot(snapshot = null) {
  if (!snapshot || typeof snapshot !== 'object') {
    return null;
  }

  const normalizedTemplate = buildTemplateSnapshot(snapshot);

  if (!normalizedTemplate.name) {
    return null;
  }

  return normalizedTemplate;
}

export function areTemplateSnapshotsEqual(leftSnapshot, rightSnapshot) {
  const left = normalizeComparableTemplateSnapshot(leftSnapshot);
  const right = normalizeComparableTemplateSnapshot(rightSnapshot);

  if (!left || !right) {
    return false;
  }

  return JSON.stringify(left) === JSON.stringify(right);
}

function normalizeComparableTemplateSnapshot(snapshot) {
  const normalizedSnapshot = normalizeTemplateSnapshot(snapshot);

  if (!normalizedSnapshot) {
    return null;
  }

  const comparableSnapshot = { ...normalizedSnapshot };
  delete comparableSnapshot.favorite;
  return comparableSnapshot;
}

export function buildEmptyDayTotals() {
  return {
    proteinG: 0,
    carbsG: 0,
    fatG: 0,
    kcal: 0,
  };
}


export function normalizeTargetSnapshot(snapshot = null) {
  if (!snapshot || typeof snapshot !== 'object') {
    return null;
  }

  const targetId = normalizeText(snapshot.targetId || snapshot.id || '');
  const goal = normalizeText(snapshot.goal || '');
  const proteinG = clampToNonNegative(snapshot.proteinG ?? snapshot.protein ?? 0);
  const carbsG = clampToNonNegative(snapshot.carbsG ?? snapshot.carbs ?? 0);
  const fatG = clampToNonNegative(snapshot.fatG ?? snapshot.fats ?? 0);
  const kcal = clampToNonNegative(snapshot.kcal ?? snapshot.calories ?? 0);
  const currentWeightKg = clampToNonNegative(snapshot.currentWeightKg ?? snapshot.weightKg ?? 0);
  const targetWeightKg = clampToNonNegative(snapshot.targetWeightKg ?? snapshot.goalWeightKg ?? 0);
  const effectiveFromDayKey = normalizeText(snapshot.effectiveFromDayKey || snapshot.dayId || '');

  if (!targetId || !goal || !kcal) {
    return null;
  }

  return {
    targetId,
    goal,
    proteinG,
    carbsG,
    fatG,
    kcal,
    currentWeightKg,
    targetWeightKg,
    effectiveFromDayKey,
  };
}

export function normalizePhysiologySnapshot(snapshot = null) {
  if (!snapshot || typeof snapshot !== 'object') {
    return null;
  }

  const bmr = clampToNonNegative(snapshot.bmr ?? 0);
  const tdee = clampToNonNegative(snapshot.tdee ?? 0);
  const currentWeightKg = clampToNonNegative(snapshot.currentWeightKg ?? snapshot.weightKg ?? 0);
  const activityLevel = normalizeText(snapshot.activityLevel || '');
  const goal = normalizeText(snapshot.goal || '');

  if (!tdee) {
    return null;
  }

  return {
    bmr,
    tdee,
    currentWeightKg,
    activityLevel,
    goal,
  };
}

export function normalizeDailyContextSnapshot(contextSnapshot = null) {
  if (!contextSnapshot || typeof contextSnapshot !== 'object') {
    return null;
  }

  const targetSnapshot = normalizeTargetSnapshot(
    contextSnapshot.targetSnapshot || contextSnapshot.target || null
  );
  const physiologySnapshot = normalizePhysiologySnapshot(
    contextSnapshot.physiologySnapshot || contextSnapshot.physiology || null
  );

  if (!targetSnapshot && !physiologySnapshot) {
    return null;
  }

  return {
    ...(targetSnapshot ? { targetSnapshot } : {}),
    ...(physiologySnapshot ? { physiologySnapshot } : {}),
  };
}

export function buildDailyContextSnapshot({
  dayId = '',
  activeTarget = null,
  physiology = null,
  profile = null,
} = {}) {
  return normalizeDailyContextSnapshot({
    targetSnapshot: activeTarget
      ? {
          ...activeTarget,
          effectiveFromDayKey: activeTarget.effectiveFromDayKey || dayId,
        }
      : null,
    physiologySnapshot: physiology
      ? {
          ...physiology,
          currentWeightKg:
            profile?.currentWeightKg || profile?.weightKg || activeTarget?.currentWeightKg || 0,
          activityLevel: profile?.activityLevel || '',
          goal: profile?.goal || activeTarget?.goal || '',
        }
      : null,
  });
}

export function normalizeDayTotals(totals = {}) {
  return {
    proteinG: clampToNonNegative(
      totals.proteinG ??
        totals.protein ??
        totals.p_g ??
        totals.totalProtein ??
        0
    ),
    carbsG: clampToNonNegative(
      totals.carbsG ?? totals.carbs ?? totals.c_g ?? totals.totalCarbs ?? 0
    ),
    fatG: clampToNonNegative(
      totals.fatG ?? totals.fats ?? totals.f_g ?? totals.totalFat ?? 0
    ),
    kcal: clampToNonNegative(
      totals.kcal ??
        totals.calories ??
        totals.kcalTotal ??
        totals.totalKcal ??
        0
    ),
  };
}

export function computeAdjustmentDeltaTotals(
  targetTotals = {},
  baseTotals = {}
) {
  const normalizedTarget = normalizeDayTotals(targetTotals);
  const normalizedBase = normalizeDayTotals(baseTotals);

  return {
    proteinG: roundMacroValue(
      normalizedTarget.proteinG - normalizedBase.proteinG
    ),
    carbsG: roundMacroValue(normalizedTarget.carbsG - normalizedBase.carbsG),
    fatG: roundMacroValue(normalizedTarget.fatG - normalizedBase.fatG),
    kcal: roundMacroValue(normalizedTarget.kcal - normalizedBase.kcal),
  };
}

export function isZeroDayTotals(totals = {}) {
  const normalizedTotals = normalizeSignedDayTotals(totals);

  return (
    normalizedTotals.proteinG === 0 &&
    normalizedTotals.carbsG === 0 &&
    normalizedTotals.fatG === 0 &&
    normalizedTotals.kcal === 0
  );
}

export function getDayEntryCount(summary = {}) {
  return Math.max(
    Math.trunc(
      toFiniteNumber(
        summary.entryCount ??
          summary.entriesCount ??
          summary.count ??
          summary.totalEntries ??
          0
      )
    ),
    0
  );
}

export function normalizeDaySummary(summary) {
  if (!summary) return null;

  const dayId = String(summary.dayId || summary.id || '').trim();

  return {
    ...summary,
    id: summary.id || dayId,
    dayId,
    totals: normalizeDayTotals(summary.totals || {}),
    entryCount: getDayEntryCount(summary),
    contextSnapshot: normalizeDailyContextSnapshot(summary.contextSnapshot || null),
  };
}

export function normalizeDayEntry(entry) {
  if (!entry) return null;

  const source = normalizeEntrySource(
    entry.source ?? entry.entrySource ?? ENTRY_SOURCE_TYPES.MANUAL
  );
  const isAdjustment = source === ENTRY_SOURCE_TYPES.ADJUSTMENT;
  const signedTotals = normalizeSignedDayTotals(entry);
  const adjustmentMeta = normalizeAdjustmentMeta(
    entry.adjustmentMeta ?? entry.adjustment_meta ?? null
  );

  return {
    ...entry,
    id: String(entry.id || ''),
    templateId: entry.templateId || null,
    templateName: clampTextLength(
      entry.templateName ||
        entry.name ||
        entry.mealName ||
        entry.title ||
        'Meal',
      DAILY_LOG_LIMITS.maxTemplateNameLength,
      'Meal'
    ),
    category: isAdjustment
      ? ''
      : clampTextLength(
          entry.category || entry.mealType || 'meal',
          DAILY_LOG_LIMITS.maxCategoryLength,
          'meal'
        ) || 'meal',
    foodIconId: isAdjustment
      ? ''
      : normalizeFoodIconId(
          entry.foodIconId ||
            entry.food_icon_id ||
            entry.templateSnapshot?.foodIconId ||
            entry.template_snapshot?.foodIconId ||
            entry.template_snapshot?.food_icon_id ||
            ''
        ),
    foodImage: isAdjustment
      ? null
      : sanitizeFoodImageForWrite(
          entry.foodImage ||
            entry.food_image ||
            entry.templateSnapshot?.foodImage ||
            entry.template_snapshot?.foodImage ||
            entry.template_snapshot?.food_image ||
            null
        ),
    description: isAdjustment
      ? ''
      : cleanMealDescription(
          entry.description || entry.templateSnapshot?.description || entry.template_snapshot?.description || '',
          DAILY_LOG_LIMITS.maxDescriptionLength
        ),
    servings: isAdjustment
      ? 1
      : Math.max(toFiniteNumber(entry.servings ?? entry.portion ?? 1, 1), 0),
    proteinG: isAdjustment
      ? signedTotals.proteinG
      : clampToNonNegative(entry.proteinG ?? entry.protein ?? entry.p_g ?? 0),
    carbsG: isAdjustment
      ? signedTotals.carbsG
      : clampToNonNegative(entry.carbsG ?? entry.carbs ?? entry.c_g ?? 0),
    fatG: isAdjustment
      ? signedTotals.fatG
      : clampToNonNegative(entry.fatG ?? entry.fats ?? entry.f_g ?? 0),
    kcal: isAdjustment
      ? signedTotals.kcal
      : clampToNonNegative(entry.kcal ?? entry.calories ?? 0),
    source,
    autoLogSlotKey: String(
      entry.autoLogSlotKey || entry.auto_log_slot_key || ''
    ).trim(),
    autoLoggedForDayKey: String(
      entry.autoLoggedForDayKey || entry.auto_logged_for_day_key || ''
    ).trim(),
    loggedAt:
      entry.loggedAt ??
      entry.logged_at ??
      entry.createdAt ??
      entry.created_at ??
      entry.updatedAt ??
      entry.updated_at ??
      null,
    templateSnapshot: normalizeTemplateSnapshot(
      entry.templateSnapshot ?? entry.template_snapshot ?? null
    ),
    adjustmentMeta,
  };
}

export function getEntryTotals(entry) {
  const normalizedEntry = normalizeDayEntry(entry);

  if (!normalizedEntry) {
    return buildEmptyDayTotals();
  }

  return {
    proteinG: normalizedEntry.proteinG,
    carbsG: normalizedEntry.carbsG,
    fatG: normalizedEntry.fatG,
    kcal: normalizedEntry.kcal,
  };
}

export function mergeDayTotals(
  baseTotals = {},
  deltaTotals = {},
  direction = 'add'
) {
  const normalizedBase = normalizeDayTotals(baseTotals);
  const normalizedDelta = normalizeSignedDayTotals(deltaTotals);
  const multiplier = direction === 'subtract' ? -1 : 1;

  return {
    proteinG: clampToNonNegative(
      normalizedBase.proteinG + normalizedDelta.proteinG * multiplier
    ),
    carbsG: clampToNonNegative(
      normalizedBase.carbsG + normalizedDelta.carbsG * multiplier
    ),
    fatG: clampToNonNegative(
      normalizedBase.fatG + normalizedDelta.fatG * multiplier
    ),
    kcal: clampToNonNegative(
      normalizedBase.kcal + normalizedDelta.kcal * multiplier
    ),
  };
}

export function buildDaySummary(
  dayId,
  totals = {},
  entryCount = 0,
  overrides = {}
) {
  const normalizedDayId = String(dayId || overrides.id || '').trim();

  return normalizeDaySummary({
    ...overrides,
    id: overrides.id || normalizedDayId,
    dayId: normalizedDayId,
    totals,
    entryCount,
  });
}

export function validateDayEntryInput(entry = {}) {
  const normalizedEntry = normalizeDayEntry(entry);
  const errors = {};
  const isAdjustment = isAdjustmentEntry(normalizedEntry);
  const proteinMagnitude = Math.abs(Number(normalizedEntry.proteinG || 0));
  const carbsMagnitude = Math.abs(Number(normalizedEntry.carbsG || 0));
  const fatMagnitude = Math.abs(Number(normalizedEntry.fatG || 0));
  const calorieMagnitude = Math.abs(Number(normalizedEntry.kcal || 0));

  if (!normalizedEntry.templateName) {
    errors.templateName = 'Entry name is required.';
  }

  if (
    normalizedEntry.servings <= 0 ||
    normalizedEntry.servings > DAILY_LOG_LIMITS.maxServings
  ) {
    errors.servings = `Servings must be between 0 and ${DAILY_LOG_LIMITS.maxServings}.`;
  }

  if (proteinMagnitude > DAILY_LOG_LIMITS.maxMacroGrams) {
    errors.proteinG = `Protein cannot exceed ${DAILY_LOG_LIMITS.maxMacroGrams} g.`;
  }

  if (carbsMagnitude > DAILY_LOG_LIMITS.maxMacroGrams) {
    errors.carbsG = `Carbs cannot exceed ${DAILY_LOG_LIMITS.maxMacroGrams} g.`;
  }

  if (fatMagnitude > DAILY_LOG_LIMITS.maxMacroGrams) {
    errors.fatG = `Fat cannot exceed ${DAILY_LOG_LIMITS.maxMacroGrams} g.`;
  }

  if (calorieMagnitude > DAILY_LOG_LIMITS.maxCalories) {
    errors.kcal = `Calories cannot exceed ${DAILY_LOG_LIMITS.maxCalories}.`;
  }

  if (isAdjustment && !normalizedEntry.adjustmentMeta) {
    errors.adjustmentMeta = 'Adjustment metadata is required.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    firstError: Object.values(errors)[0] || '',
    normalizedEntry,
  };
}

export function sanitizeDayEntryForWrite(entry = {}) {
  const validation = validateDayEntryInput(entry);

  if (!validation.isValid) {
    throw new Error(validation.firstError || 'Daily log entry is invalid.');
  }

  const normalizedEntry = validation.normalizedEntry;
  const source = normalizeEntrySource(normalizedEntry.source);
  const isAdjustment = source === ENTRY_SOURCE_TYPES.ADJUSTMENT;

  return {
    templateId: normalizedEntry.templateId,
    templateName: normalizedEntry.templateName,
    category: normalizedEntry.category,
    foodIconId: normalizedEntry.foodImage ? '' : normalizedEntry.foodIconId || '',
    foodImage: normalizedEntry.foodImage,
    servings: isAdjustment
      ? 1
      : Math.min(normalizedEntry.servings, DAILY_LOG_LIMITS.maxServings),
    proteinG: isAdjustment
      ? clampSignedMagnitude(
          normalizedEntry.proteinG,
          DAILY_LOG_LIMITS.maxMacroGrams
        )
      : Math.min(normalizedEntry.proteinG, DAILY_LOG_LIMITS.maxMacroGrams),
    carbsG: isAdjustment
      ? clampSignedMagnitude(
          normalizedEntry.carbsG,
          DAILY_LOG_LIMITS.maxMacroGrams
        )
      : Math.min(normalizedEntry.carbsG, DAILY_LOG_LIMITS.maxMacroGrams),
    fatG: isAdjustment
      ? clampSignedMagnitude(
          normalizedEntry.fatG,
          DAILY_LOG_LIMITS.maxMacroGrams
        )
      : Math.min(normalizedEntry.fatG, DAILY_LOG_LIMITS.maxMacroGrams),
    kcal: isAdjustment
      ? clampSignedMagnitude(normalizedEntry.kcal, DAILY_LOG_LIMITS.maxCalories)
      : Math.min(normalizedEntry.kcal, DAILY_LOG_LIMITS.maxCalories),
    source,
    autoLogSlotKey: normalizedEntry.autoLogSlotKey || '',
    autoLoggedForDayKey: normalizedEntry.autoLoggedForDayKey || '',
    loggedAt: normalizedEntry.loggedAt,
    templateSnapshot: normalizeTemplateSnapshot(
      normalizedEntry.templateSnapshot
    ),
    adjustmentMeta: normalizeAdjustmentMeta(normalizedEntry.adjustmentMeta),
  };
}

export function buildLoggedEntryFromTemplate(
  template,
  servings = 1,
  overrides = {}
) {
  const safeServings = Math.max(toFiniteNumber(servings, 1), 0);
  const normalizedTemplate = template || {};
  const loggedAt = overrides.loggedAt || new Date();
  const templateSnapshot = buildTemplateSnapshot(normalizedTemplate);
  const source = normalizeEntrySource(
    overrides.source || ENTRY_SOURCE_TYPES.MANUAL
  );

  const entry = normalizeDayEntry({
    id: overrides.id || '',
    templateId: normalizedTemplate.id || null,
    templateName: normalizedTemplate.name || 'Meal',
    category: normalizedTemplate.category || 'uncategorized',
    foodIconId: normalizedTemplate.foodImage ? '' : normalizedTemplate.foodIconId || '',
    foodImage: normalizedTemplate.foodImage,
    description: normalizedTemplate.description || '',
    servings: safeServings,
    proteinG: toFiniteNumber(normalizedTemplate.proteinG || 0) * safeServings,
    carbsG: toFiniteNumber(normalizedTemplate.carbsG || 0) * safeServings,
    fatG: toFiniteNumber(normalizedTemplate.fatG || 0) * safeServings,
    kcal: toFiniteNumber(normalizedTemplate.kcal || 0) * safeServings,
    source,
    autoLogSlotKey: String(overrides.autoLogSlotKey || '').trim(),
    autoLoggedForDayKey: String(overrides.autoLoggedForDayKey || '').trim(),
    templateSnapshot,
    loggedAt,
    createdAt: overrides.createdAt || loggedAt,
    updatedAt: overrides.updatedAt || loggedAt,
  });

  return {
    ...entry,
    ...overrides,
    id: overrides.id || entry.id,
    templateId: entry.templateId,
    templateName: entry.templateName,
    category: entry.category,
    foodIconId: entry.foodImage ? '' : entry.foodIconId || '',
    foodImage: entry.foodImage || null,
    description: entry.description || '',
    servings: entry.servings,
    proteinG: entry.proteinG,
    carbsG: entry.carbsG,
    fatG: entry.fatG,
    kcal: entry.kcal,
    source,
    autoLogSlotKey: String(
      overrides.autoLogSlotKey || entry.autoLogSlotKey || ''
    ).trim(),
    autoLoggedForDayKey: String(
      overrides.autoLoggedForDayKey || entry.autoLoggedForDayKey || ''
    ).trim(),
    templateSnapshot: normalizeTemplateSnapshot(
      overrides.templateSnapshot || entry.templateSnapshot || templateSnapshot
    ),
    loggedAt: overrides.loggedAt || entry.loggedAt,
    createdAt: overrides.createdAt || entry.createdAt,
    updatedAt: overrides.updatedAt || entry.updatedAt,
  };
}

export function buildAdjustmentEntry(targetTotals, baseTotals, overrides = {}) {
  const normalizedTargetTotals = normalizeDayTotals(targetTotals || {});
  const normalizedBaseTotals = normalizeDayTotals(baseTotals || {});
  const deltaTotals = computeAdjustmentDeltaTotals(
    normalizedTargetTotals,
    normalizedBaseTotals
  );
  const loggedAt = overrides.loggedAt || new Date();

  return normalizeDayEntry({
    id: overrides.id || DAILY_ADJUSTMENT_ENTRY_ID,
    templateId: null,
    templateName: overrides.templateName || 'Adjustment',
    category: '',
    servings: 1,
    proteinG: deltaTotals.proteinG,
    carbsG: deltaTotals.carbsG,
    fatG: deltaTotals.fatG,
    kcal: deltaTotals.kcal,
    source: ENTRY_SOURCE_TYPES.ADJUSTMENT,
    loggedAt,
    createdAt: overrides.createdAt || loggedAt,
    updatedAt: overrides.updatedAt || loggedAt,
    adjustmentMeta: {
      targetTotals: normalizedTargetTotals,
      baseTotals: normalizedBaseTotals,
    },
  });
}

export function sortDaySummaries(days, order = 'desc') {
  const normalizedDays = days
    .map((day) => normalizeDaySummary(day))
    .filter(Boolean);

  return normalizedDays.sort((a, b) => {
    const aDay = a.dayId || '';
    const bDay = b.dayId || '';

    if (order === 'asc') {
      return aDay.localeCompare(bDay);
    }

    return bDay.localeCompare(aDay);
  });
}

// FILE: /src/domain/dailyLogs.js
