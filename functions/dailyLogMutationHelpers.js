const crypto = require('crypto');

const DAILY_ADJUSTMENT_ENTRY_ID = 'daily-adjustment';
const MANUAL_LOG_ENTRY_ID_PREFIX = 'fm_log_';
const DAILY_LOG_SCHEMA_VERSION = 1;
const DAILY_LOG_SUMMARY_SCOPE = 'daily_log_summary';
const DAILY_LOG_ENTRY_SCOPE = 'daily_log_entry';
const AUTO_LOG_SLOT_SCOPE = 'auto_log_slot';
const HISTORY_PAGE_SIZE_DEFAULT = 30;
const HISTORY_PAGE_SIZE_MAX = 120;
const FREE_HISTORY_DAYS = 7;

const ENTRY_SOURCE_TYPES = Object.freeze({
  MANUAL: 'manual',
  QUICK_LOG: 'quick_log',
  QUICK_ADD: 'quick_add',
  AUTO_LOG: 'auto_log',
  ADJUSTMENT: 'adjustment',
});

function normalizeText(value, fallback = '') {
  return String(value ?? fallback).trim();
}

function toFiniteNumber(value, fallback = 0) {
  const numericValue = Number(value);
  return Number.isFinite(numericValue) ? numericValue : fallback;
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

function clampTextLength(value, maxLength, fallback = '') {
  return normalizeText(value, fallback).slice(0, maxLength);
}

function normalizeClientActionId(value) {
  return normalizeText(value).replace(/[^a-zA-Z0-9:_-]+/g, '_').slice(0, 160);
}

function hashString(value) {
  return crypto.createHash('sha256').update(String(value || '')).digest('hex').slice(0, 24);
}

function buildManualLogIdempotencyKey({ uid, dayId, source, clientActionId }) {
  const safeClientActionId = normalizeClientActionId(clientActionId);
  if (!safeClientActionId) return '';
  return [
    'daily-log-manual-write',
    normalizeText(uid),
    normalizeText(dayId),
    normalizeText(source || 'manual'),
    safeClientActionId,
  ].join('::');
}

function buildManualLogEntryId(idempotencyKey) {
  const safeKey = normalizeText(idempotencyKey);
  return safeKey ? `${MANUAL_LOG_ENTRY_ID_PREFIX}${hashString(safeKey)}` : '';
}

function normalizeEntrySource(value) {
  const normalizedValue = normalizeText(value).toLowerCase();
  return Object.values(ENTRY_SOURCE_TYPES).includes(normalizedValue)
    ? normalizedValue
    : ENTRY_SOURCE_TYPES.MANUAL;
}

function normalizeSignedDayTotals(totals = {}) {
  return {
    proteinG: roundMacroValue(totals.proteinG ?? totals.protein ?? totals.p_g ?? totals.totalProtein ?? 0),
    carbsG: roundMacroValue(totals.carbsG ?? totals.carbs ?? totals.c_g ?? totals.totalCarbs ?? 0),
    fatG: roundMacroValue(totals.fatG ?? totals.fats ?? totals.f_g ?? totals.totalFat ?? 0),
    kcal: roundMacroValue(totals.kcal ?? totals.calories ?? totals.kcalTotal ?? totals.totalKcal ?? 0),
  };
}

function normalizeDayTotals(totals = {}) {
  const signed = normalizeSignedDayTotals(totals);
  return {
    proteinG: clampToNonNegative(signed.proteinG),
    carbsG: clampToNonNegative(signed.carbsG),
    fatG: clampToNonNegative(signed.fatG),
    kcal: clampToNonNegative(signed.kcal),
  };
}

function computeAdjustmentDeltaTotals(targetTotals = {}, baseTotals = {}) {
  const target = normalizeDayTotals(targetTotals);
  const base = normalizeDayTotals(baseTotals);
  return {
    proteinG: roundMacroValue(target.proteinG - base.proteinG),
    carbsG: roundMacroValue(target.carbsG - base.carbsG),
    fatG: roundMacroValue(target.fatG - base.fatG),
    kcal: roundMacroValue(target.kcal - base.kcal),
  };
}

function isZeroDayTotals(totals = {}) {
  const normalized = normalizeSignedDayTotals(totals);
  return normalized.proteinG === 0 && normalized.carbsG === 0 && normalized.fatG === 0 && normalized.kcal === 0;
}

function mergeDayTotals(baseTotals = {}, deltaTotals = {}, direction = 'add') {
  const base = normalizeDayTotals(baseTotals);
  const delta = normalizeSignedDayTotals(deltaTotals);
  const multiplier = direction === 'subtract' ? -1 : 1;
  return {
    proteinG: clampToNonNegative(base.proteinG + delta.proteinG * multiplier),
    carbsG: clampToNonNegative(base.carbsG + delta.carbsG * multiplier),
    fatG: clampToNonNegative(base.fatG + delta.fatG * multiplier),
    kcal: clampToNonNegative(base.kcal + delta.kcal * multiplier),
  };
}

function normalizeDateValue(value) {
  if (!value) return null;
  if (value instanceof Date) return value.toISOString();
  if (typeof value?.toDate === 'function') return value.toDate().toISOString();
  if (typeof value === 'string') return value;
  return value;
}

function sanitizeFoodImage(value = null) {
  if (!value || typeof value !== 'object') return null;
  const url = normalizeText(value.url || value.downloadURL || value.src || '');
  const storagePath = normalizeText(value.storagePath || value.path || '');
  if (!url && !storagePath) return null;
  return {
    url: url.slice(0, 4096),
    storagePath: storagePath.slice(0, 512),
    contentType: normalizeText(value.contentType || value.mimeType || '').slice(0, 120),
    width: Math.max(0, Math.round(toFiniteNumber(value.width, 0))),
    height: Math.max(0, Math.round(toFiniteNumber(value.height, 0))),
    sizeBytes: Math.max(0, Math.round(toFiniteNumber(value.sizeBytes, 0))),
  };
}

function normalizeRecurringLog(value = null) {
  if (!value || typeof value !== 'object') {
    return {
      enabled: false,
      isInfinite: true,
      startDate: '',
      endDate: '',
      daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
      timingMode: 'category_default',
      scheduledMinuteOfDay: null,
    };
  }
  const isCustomTime = value.timingMode === 'custom_time';
  const scheduledMinute = Number(value.scheduledMinuteOfDay);
  return {
    enabled: Boolean(value.enabled),
    isInfinite: value.isInfinite !== false,
    startDate: normalizeText(value.startDate).slice(0, 20),
    endDate: value.isInfinite === false ? normalizeText(value.endDate).slice(0, 20) : '',
    daysOfWeek: Array.isArray(value.daysOfWeek)
      ? value.daysOfWeek.map((entry) => Number(entry)).filter((entry) => Number.isInteger(entry) && entry >= 0 && entry <= 6)
      : [0, 1, 2, 3, 4, 5, 6],
    timingMode: isCustomTime ? 'custom_time' : 'category_default',
    scheduledMinuteOfDay: isCustomTime && Number.isInteger(scheduledMinute)
      ? Math.min(Math.max(scheduledMinute, 0), 1439)
      : null,
  };
}

function normalizeTemplateSnapshot(template = {}) {
  if (!template || typeof template !== 'object') return null;
  const name = clampTextLength(template.name || template.templateName || template.mealName || 'Meal', 80, 'Meal');
  if (!name) return null;
  const foodImage = sanitizeFoodImage(template.foodImage || template.food_image || null);
  return {
    name,
    category: clampTextLength(template.category || template.mealType || 'meal', 40, 'meal') || 'meal',
    favorite: Boolean(template.favorite),
    foodIconId: foodImage ? '' : normalizeText(template.foodIconId || template.food_icon_id || '').slice(0, 80),
    foodImage,
    description: normalizeText(template.description || '').slice(0, 2000),
    defaultServings: Math.max(toFiniteNumber(template.defaultServings ?? template.servings ?? 1, 1), 0),
    proteinG: clampToNonNegative(template.proteinG ?? template.protein ?? 0),
    carbsG: clampToNonNegative(template.carbsG ?? template.carbs ?? 0),
    fatG: clampToNonNegative(template.fatG ?? template.fats ?? 0),
    kcal: clampToNonNegative(template.kcal ?? template.calories ?? 0),
    recurringLog: normalizeRecurringLog(template.recurringLog),
  };
}

function normalizeAdjustmentMeta(meta = null) {
  if (!meta || typeof meta !== 'object') return null;
  return {
    targetTotals: normalizeDayTotals(meta.targetTotals || {}),
    baseTotals: normalizeDayTotals(meta.baseTotals || {}),
  };
}

function normalizeDailyContextSnapshot(contextSnapshot = null) {
  if (!contextSnapshot || typeof contextSnapshot !== 'object') return null;
  const target = contextSnapshot.targetSnapshot || contextSnapshot.target || null;
  const physiology = contextSnapshot.physiologySnapshot || contextSnapshot.physiology || null;
  const targetSnapshot = target && typeof target === 'object'
    ? {
        targetId: normalizeText(target.targetId || target.id).slice(0, 120),
        goal: normalizeText(target.goal).slice(0, 40),
        proteinG: clampToNonNegative(target.proteinG ?? target.protein ?? 0),
        carbsG: clampToNonNegative(target.carbsG ?? target.carbs ?? 0),
        fatG: clampToNonNegative(target.fatG ?? target.fats ?? 0),
        kcal: clampToNonNegative(target.kcal ?? target.calories ?? 0),
        currentWeightKg: clampToNonNegative(target.currentWeightKg ?? target.weightKg ?? 0),
        targetWeightKg: clampToNonNegative(target.targetWeightKg ?? target.goalWeightKg ?? 0),
        effectiveFromDayKey: normalizeText(target.effectiveFromDayKey || target.dayId).slice(0, 20),
      }
    : null;
  const physiologySnapshot = physiology && typeof physiology === 'object'
    ? {
        bmr: clampToNonNegative(physiology.bmr ?? 0),
        tdee: clampToNonNegative(physiology.tdee ?? 0),
        currentWeightKg: clampToNonNegative(physiology.currentWeightKg ?? physiology.weightKg ?? 0),
        activityLevel: normalizeText(physiology.activityLevel).slice(0, 40),
        goal: normalizeText(physiology.goal).slice(0, 40),
      }
    : null;
  const normalized = {
    ...(targetSnapshot?.targetId && targetSnapshot?.goal && targetSnapshot?.kcal ? { targetSnapshot } : {}),
    ...(physiologySnapshot?.tdee ? { physiologySnapshot } : {}),
  };
  return Object.keys(normalized).length > 0 ? normalized : null;
}

function normalizeDayEntry(entry = {}) {
  if (!entry || typeof entry !== 'object') return null;
  const source = normalizeEntrySource(entry.source ?? entry.entrySource ?? ENTRY_SOURCE_TYPES.MANUAL);
  const isAdjustment = source === ENTRY_SOURCE_TYPES.ADJUSTMENT;
  const signedTotals = normalizeSignedDayTotals(entry);
  const foodImage = isAdjustment ? null : sanitizeFoodImage(entry.foodImage || entry.food_image || entry.templateSnapshot?.foodImage || null);
  return {
    id: normalizeText(entry.id),
    templateId: normalizeText(entry.templateId || '') || null,
    templateName: clampTextLength(entry.templateName || entry.name || entry.mealName || entry.title || 'Meal', 80, 'Meal'),
    category: isAdjustment ? '' : (clampTextLength(entry.category || entry.mealType || 'meal', 40, 'meal') || 'meal'),
    foodIconId: isAdjustment || foodImage ? '' : normalizeText(entry.foodIconId || entry.food_icon_id || entry.templateSnapshot?.foodIconId || '').slice(0, 80),
    foodImage,
    description: isAdjustment ? '' : normalizeText(entry.description || entry.templateSnapshot?.description || '').slice(0, 2000),
    servings: isAdjustment ? 1 : Math.max(toFiniteNumber(entry.servings ?? entry.portion ?? 1, 1), 0),
    proteinG: isAdjustment ? signedTotals.proteinG : clampToNonNegative(entry.proteinG ?? entry.protein ?? 0),
    carbsG: isAdjustment ? signedTotals.carbsG : clampToNonNegative(entry.carbsG ?? entry.carbs ?? 0),
    fatG: isAdjustment ? signedTotals.fatG : clampToNonNegative(entry.fatG ?? entry.fats ?? 0),
    kcal: isAdjustment ? signedTotals.kcal : clampToNonNegative(entry.kcal ?? entry.calories ?? 0),
    source,
    autoLogSlotKey: normalizeText(entry.autoLogSlotKey || entry.auto_log_slot_key),
    autoLoggedForDayKey: normalizeText(entry.autoLoggedForDayKey || entry.auto_logged_for_day_key),
    loggedAt: normalizeDateValue(entry.loggedAt ?? entry.logged_at ?? entry.createdAt ?? entry.created_at ?? null),
    templateSnapshot: normalizeTemplateSnapshot(entry.templateSnapshot || entry.template_snapshot || null),
    adjustmentMeta: normalizeAdjustmentMeta(entry.adjustmentMeta || entry.adjustment_meta || null),
  };
}

function validateAndSanitizeDayEntry(entry = {}) {
  const normalized = normalizeDayEntry(entry);
  if (!normalized?.templateName) throw new Error('Daily log entry name is required.');
  const isAdjustment = normalized.source === ENTRY_SOURCE_TYPES.ADJUSTMENT;
  if (normalized.servings <= 0 || normalized.servings > 100) {
    throw new Error('Servings must be between 0 and 100.');
  }
  const limit = 5000;
  const calorieLimit = 50000;
  if (Math.abs(Number(normalized.proteinG || 0)) > limit || Math.abs(Number(normalized.carbsG || 0)) > limit || Math.abs(Number(normalized.fatG || 0)) > limit) {
    throw new Error('Macro values are too large.');
  }
  if (Math.abs(Number(normalized.kcal || 0)) > calorieLimit) throw new Error('Calories are too large.');
  if (isAdjustment && !normalized.adjustmentMeta) throw new Error('Adjustment metadata is required.');
  return {
    templateId: normalized.templateId,
    templateName: normalized.templateName,
    category: normalized.category,
    foodIconId: normalized.foodImage ? '' : normalized.foodIconId || '',
    foodImage: normalized.foodImage,
    description: normalized.description || '',
    servings: isAdjustment ? 1 : Math.min(normalized.servings, 100),
    proteinG: isAdjustment ? clampSignedMagnitude(normalized.proteinG, limit) : Math.min(normalized.proteinG, limit),
    carbsG: isAdjustment ? clampSignedMagnitude(normalized.carbsG, limit) : Math.min(normalized.carbsG, limit),
    fatG: isAdjustment ? clampSignedMagnitude(normalized.fatG, limit) : Math.min(normalized.fatG, limit),
    kcal: isAdjustment ? clampSignedMagnitude(normalized.kcal, calorieLimit) : Math.min(normalized.kcal, calorieLimit),
    source: normalized.source,
    autoLogSlotKey: normalized.autoLogSlotKey || '',
    autoLoggedForDayKey: normalized.autoLoggedForDayKey || '',
    templateSnapshot: normalized.templateSnapshot,
    adjustmentMeta: normalized.adjustmentMeta,
  };
}

function buildLoggedEntryFromTemplate(template, servings = 1, overrides = {}) {
  const snapshot = normalizeTemplateSnapshot(template || {}) || normalizeTemplateSnapshot({ name: 'Meal' });
  const safeServings = Math.max(toFiniteNumber(servings, 1), 0);
  return validateAndSanitizeDayEntry({
    id: overrides.id || '',
    templateId: normalizeText(template?.id || '') || null,
    templateName: snapshot.name,
    category: snapshot.category,
    foodIconId: snapshot.foodImage ? '' : snapshot.foodIconId || '',
    foodImage: snapshot.foodImage,
    description: snapshot.description || '',
    servings: safeServings,
    proteinG: snapshot.proteinG * safeServings,
    carbsG: snapshot.carbsG * safeServings,
    fatG: snapshot.fatG * safeServings,
    kcal: snapshot.kcal * safeServings,
    source: normalizeEntrySource(overrides.source || ENTRY_SOURCE_TYPES.MANUAL),
    autoLogSlotKey: normalizeText(overrides.autoLogSlotKey || ''),
    autoLoggedForDayKey: normalizeText(overrides.autoLoggedForDayKey || ''),
    templateSnapshot: snapshot,
    loggedAt: overrides.loggedAt || new Date(),
  });
}

function buildAdjustmentEntry(targetTotals, baseTotals) {
  const normalizedTargetTotals = normalizeDayTotals(targetTotals || {});
  const normalizedBaseTotals = normalizeDayTotals(baseTotals || {});
  const deltaTotals = computeAdjustmentDeltaTotals(normalizedTargetTotals, normalizedBaseTotals);
  return validateAndSanitizeDayEntry({
    id: DAILY_ADJUSTMENT_ENTRY_ID,
    templateId: null,
    templateName: 'Adjustment',
    category: '',
    servings: 1,
    proteinG: deltaTotals.proteinG,
    carbsG: deltaTotals.carbsG,
    fatG: deltaTotals.fatG,
    kcal: deltaTotals.kcal,
    source: ENTRY_SOURCE_TYPES.ADJUSTMENT,
    adjustmentMeta: {
      targetTotals: normalizedTargetTotals,
      baseTotals: normalizedBaseTotals,
    },
  });
}

function getEntryTotals(entry = {}) {
  const normalized = normalizeDayEntry(entry) || {};
  return {
    proteinG: normalized.proteinG || 0,
    carbsG: normalized.carbsG || 0,
    fatG: normalized.fatG || 0,
    kcal: normalized.kcal || 0,
  };
}

function buildDaySummary(dayId, totals = {}, entryCount = 0, options = {}) {
  const safeDayId = normalizeDayKey(dayId || options.id || '');
  return {
    id: safeDayId,
    dayId: safeDayId,
    totals: normalizeDayTotals(totals),
    entryCount: Math.max(0, Math.round(toFiniteNumber(entryCount, 0))),
    ...(normalizeDailyContextSnapshot(options.contextSnapshot || null) ? { contextSnapshot: normalizeDailyContextSnapshot(options.contextSnapshot || null) } : {}),
    schemaVersion: DAILY_LOG_SCHEMA_VERSION,
    writeScope: DAILY_LOG_SUMMARY_SCOPE,
    createdAt: normalizeDateValue(options.createdAt) || null,
    updatedAt: normalizeDateValue(options.updatedAt) || null,
  };
}

function buildDailyLogSummaryPayload(dayId, totals, entryCount, contextSnapshot = null) {
  return {
    dayId: normalizeDayKey(dayId),
    totals: normalizeDayTotals(totals),
    entryCount: Math.max(0, Math.round(toFiniteNumber(entryCount, 0))),
    ...(normalizeDailyContextSnapshot(contextSnapshot) ? { contextSnapshot: normalizeDailyContextSnapshot(contextSnapshot) } : {}),
    schemaVersion: DAILY_LOG_SCHEMA_VERSION,
    writeScope: DAILY_LOG_SUMMARY_SCOPE,
  };
}

function buildDailyLogEntryPayload(entry) {
  const normalized = validateAndSanitizeDayEntry(entry);
  return {
    templateId: normalized.templateId || null,
    templateName: normalized.templateName,
    category: normalized.category,
    foodIconId: normalized.foodImage ? '' : normalized.foodIconId || '',
    foodImage: normalized.foodImage,
    description: normalized.description || '',
    servings: normalized.servings,
    proteinG: normalized.proteinG,
    carbsG: normalized.carbsG,
    fatG: normalized.fatG,
    kcal: normalized.kcal,
    source: normalized.source,
    autoLogSlotKey: normalized.autoLogSlotKey || '',
    autoLoggedForDayKey: normalized.autoLoggedForDayKey || '',
    templateSnapshot: normalized.templateSnapshot || null,
    ...(normalized.adjustmentMeta ? { adjustmentMeta: normalized.adjustmentMeta } : {}),
    schemaVersion: DAILY_LOG_SCHEMA_VERSION,
    writeScope: DAILY_LOG_ENTRY_SCOPE,
  };
}

function buildAutoLogSlotPayload(slot = {}) {
  return {
    templateId: normalizeText(slot.templateId).slice(0, 140),
    dayId: normalizeDayKey(slot.dayId),
    status: normalizeText(slot.status || 'deleted').slice(0, 40),
    entryId: normalizeText(slot.entryId).slice(0, 160),
    schemaVersion: DAILY_LOG_SCHEMA_VERSION,
    writeScope: AUTO_LOG_SLOT_SCOPE,
  };
}

function normalizeDayKey(value) {
  const text = normalizeText(value);
  return /^\d{4}-\d{2}-\d{2}$/.test(text) ? text : '';
}

function getUtcDayKey(date = new Date()) {
  const safeDate = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(safeDate.getTime())) return new Date().toISOString().slice(0, 10);
  return safeDate.toISOString().slice(0, 10);
}

function addDaysToDayKey(dayKey, offset) {
  const safeDayKey = normalizeDayKey(dayKey) || getUtcDayKey();
  const date = new Date(`${safeDayKey}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + Number(offset || 0));
  return getUtcDayKey(date);
}

function normalizeHistoryPageSize(pageSize) {
  const numericValue = Number(pageSize);
  if (!Number.isFinite(numericValue) || numericValue <= 0) return HISTORY_PAGE_SIZE_DEFAULT;
  return Math.min(Math.round(numericValue), HISTORY_PAGE_SIZE_MAX);
}

function resolveHistoryAccessWindow({ serverAccess = {}, todayKey = getUtcDayKey(), requestedStartDayKey = '', requestedEndDayKey = '' } = {}) {
  const safeTodayKey = normalizeDayKey(todayKey) || getUtcDayKey();
  if (serverAccess?.hasFullAccess) {
    return {
      startDayKey: normalizeDayKey(requestedStartDayKey) || '',
      endDayKey: normalizeDayKey(requestedEndDayKey) || '',
      limited: false,
      freeWindowStartDayKey: '',
      todayKey: safeTodayKey,
    };
  }

  const freeWindowStartDayKey = addDaysToDayKey(safeTodayKey, -(FREE_HISTORY_DAYS - 1));
  const requestedStart = normalizeDayKey(requestedStartDayKey);
  const requestedEnd = normalizeDayKey(requestedEndDayKey);
  return {
    startDayKey: requestedStart && requestedStart > freeWindowStartDayKey ? requestedStart : freeWindowStartDayKey,
    endDayKey: requestedEnd && requestedEnd < safeTodayKey ? requestedEnd : safeTodayKey,
    limited: true,
    freeWindowStartDayKey,
    todayKey: safeTodayKey,
  };
}

function assertCanAccessDay(dayId, serverAccess = {}, todayKey = getUtcDayKey()) {
  const safeDayId = normalizeDayKey(dayId);
  if (!safeDayId) {
    const error = new Error('Daily log day is invalid.');
    error.status = 400;
    error.code = 'daily_log_invalid_day';
    throw error;
  }
  if (serverAccess?.hasFullAccess) return safeDayId;
  const startDayKey = addDaysToDayKey(todayKey, -(FREE_HISTORY_DAYS - 1));
  if (safeDayId < startDayKey || safeDayId > todayKey) {
    const error = new Error('Free history is limited to the most recent 7 days.');
    error.status = 403;
    error.code = 'daily_log_history_limit_reached';
    throw error;
  }
  return safeDayId;
}

function serializeTimestampValue(value) {
  if (!value) return null;
  if (value instanceof Date) return value.toISOString();
  if (typeof value?.toDate === 'function') return value.toDate().toISOString();
  if (typeof value === 'object' && Number.isFinite(Number(value.seconds))) {
    return new Date(Number(value.seconds) * 1000).toISOString();
  }
  return value;
}

function serializeDailyLogSummary(id, data = {}) {
  if (!data || typeof data !== 'object') return null;
  return buildDaySummary(data.dayId || id, data.totals || {}, data.entryCount || 0, {
    id: data.dayId || id,
    contextSnapshot: data.contextSnapshot || null,
    createdAt: serializeTimestampValue(data.createdAt),
    updatedAt: serializeTimestampValue(data.updatedAt),
  });
}

function serializeDailyLogEntry(id, data = {}) {
  if (!data || typeof data !== 'object') return null;
  const normalized = normalizeDayEntry({ id, ...data });
  if (!normalized?.id) return null;
  return {
    ...normalized,
    id: normalized.id,
    schemaVersion: Number(data.schemaVersion || DAILY_LOG_SCHEMA_VERSION),
    writeScope: normalizeText(data.writeScope || DAILY_LOG_ENTRY_SCOPE),
    loggedAt: serializeTimestampValue(data.loggedAt || normalized.loggedAt),
    createdAt: serializeTimestampValue(data.createdAt),
    updatedAt: serializeTimestampValue(data.updatedAt),
  };
}

module.exports = {
  AUTO_LOG_SLOT_SCOPE,
  DAILY_ADJUSTMENT_ENTRY_ID,
  DAILY_LOG_ENTRY_SCOPE,
  DAILY_LOG_SCHEMA_VERSION,
  DAILY_LOG_SUMMARY_SCOPE,
  ENTRY_SOURCE_TYPES,
  FREE_HISTORY_DAYS,
  HISTORY_PAGE_SIZE_DEFAULT,
  HISTORY_PAGE_SIZE_MAX,
  assertCanAccessDay,
  buildAdjustmentEntry,
  buildAutoLogSlotPayload,
  buildDailyLogEntryPayload,
  buildDailyLogSummaryPayload,
  buildDaySummary,
  buildLoggedEntryFromTemplate,
  buildManualLogEntryId,
  buildManualLogIdempotencyKey,
  computeAdjustmentDeltaTotals,
  getEntryTotals,
  getUtcDayKey,
  isZeroDayTotals,
  mergeDayTotals,
  normalizeClientActionId,
  normalizeDailyContextSnapshot,
  normalizeDayKey,
  normalizeDayTotals,
  normalizeEntrySource,
  normalizeHistoryPageSize,
  resolveHistoryAccessWindow,
  serializeDailyLogEntry,
  serializeDailyLogSummary,
};
