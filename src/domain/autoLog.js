import { normalizeTemplateInput } from './templates';
import {
  addDaysToDayKey,
  enumerateDayKeys,
  getTodayKey,
  getWeekdayFromDayKey,
  isIsoDayKey,
} from '../lib/utils/date';

export const AUTO_LOG_SLOT_STATUS = {
  LOGGED: 'logged',
  DELETED: 'deleted',
};

export const AUTO_LOG_PREMIUM_STATE = {
  PREMIUM: 'premium',
  FREE: 'free',
};

export const AUTO_LOG_MAX_RECONCILIATION_DAYS = 45;

function normalizeText(value, fallback = '') {
  return String(value ?? fallback).trim();
}

function buildTemplateStateFingerprintPart(template = {}) {
  const normalizedTemplate = normalizeRecurringTemplate(template);

  if (!normalizedTemplate) {
    return '';
  }

  const recurringLog = normalizedTemplate.recurringLog || {};
  const daysOfWeek = Array.isArray(recurringLog.daysOfWeek)
    ? [...recurringLog.daysOfWeek].sort((left, right) => left - right)
    : [];

  return JSON.stringify({
    id: normalizedTemplate.id,
    defaultServings: Number(normalizedTemplate.defaultServings || 1),
    recurringLog: {
      enabled: Boolean(recurringLog.enabled),
      isInfinite: recurringLog.isInfinite !== false,
      startDate: recurringLog.startDate || '',
      endDate: recurringLog.isInfinite ? '' : recurringLog.endDate || '',
      daysOfWeek,
    },
    templateSnapshot: {
      name: normalizedTemplate.name || '',
      category: normalizedTemplate.category || '',
      proteinG: Number(normalizedTemplate.proteinG || 0),
      carbsG: Number(normalizedTemplate.carbsG || 0),
      fatG: Number(normalizedTemplate.fatG || 0),
      kcal: Number(normalizedTemplate.kcal || 0),
    },
  });
}

export function buildAutoLogTemplateStateSignature(templates = []) {
  const recurringTemplateFingerprints = templates
    .map((template) => buildTemplateStateFingerprintPart(template))
    .filter(Boolean)
    .sort();

  return recurringTemplateFingerprints.join('|');
}

export function normalizeAutoLogState(value = {}) {
  const lastAutoLogCheckDayKey = isIsoDayKey(value?.lastAutoLogCheckDayKey)
    ? value.lastAutoLogCheckDayKey
    : '';
  const lastEntitlementSyncDayKey = isIsoDayKey(
    value?.lastEntitlementSyncDayKey
  )
    ? value.lastEntitlementSyncDayKey
    : '';
  const lastPremiumState =
    value?.lastPremiumState === AUTO_LOG_PREMIUM_STATE.PREMIUM
      ? AUTO_LOG_PREMIUM_STATE.PREMIUM
      : value?.lastPremiumState === AUTO_LOG_PREMIUM_STATE.FREE
      ? AUTO_LOG_PREMIUM_STATE.FREE
      : '';
  const lastTemplateStateSignature = normalizeText(
    value?.lastTemplateStateSignature
  );

  return {
    lastAutoLogCheckDayKey,
    lastEntitlementSyncDayKey,
    lastPremiumState,
    lastTemplateStateSignature,
  };
}

export function buildAutoLogSlotKey(templateId, dayId) {
  const safeTemplateId = normalizeText(templateId);
  const safeDayId = normalizeText(dayId);

  if (!safeTemplateId || !safeDayId) {
    return '';
  }

  return `${safeTemplateId}__${safeDayId}`;
}

export function buildAutoLogSlotPayload(slot = {}) {
  const slotKey = normalizeText(slot.slotKey || slot.id);
  const templateId = normalizeText(slot.templateId);
  const dayId = isIsoDayKey(slot.dayId) ? slot.dayId : '';
  const status =
    slot.status === AUTO_LOG_SLOT_STATUS.DELETED
      ? AUTO_LOG_SLOT_STATUS.DELETED
      : AUTO_LOG_SLOT_STATUS.LOGGED;
  const entryId = normalizeText(slot.entryId);

  return {
    slotKey,
    templateId,
    dayId,
    status,
    entryId,
  };
}

export function normalizeRecurringTemplate(template = {}) {
  if (!template?.id) {
    return null;
  }

  const normalizedTemplate = normalizeTemplateInput(template);
  const recurringLog = normalizedTemplate.recurringLog;

  if (!recurringLog?.enabled) {
    return null;
  }

  return {
    ...template,
    ...normalizedTemplate,
    id: String(template.id).trim(),
  };
}

export function isTemplateAutoLogDueOnDay(template, dayId) {
  const normalizedTemplate = normalizeRecurringTemplate(template);
  const safeDayId = isIsoDayKey(dayId) ? dayId : '';

  if (!normalizedTemplate || !safeDayId) {
    return false;
  }

  const recurringLog = normalizedTemplate.recurringLog;
  const startDate = recurringLog.startDate;
  const endDate = recurringLog.isInfinite ? '' : recurringLog.endDate;
  const daysOfWeek = Array.isArray(recurringLog.daysOfWeek)
    ? recurringLog.daysOfWeek
    : [];
  const weekday = getWeekdayFromDayKey(safeDayId);

  if (!startDate || safeDayId < startDate) {
    return false;
  }

  if (endDate && safeDayId > endDate) {
    return false;
  }

  return daysOfWeek.includes(weekday);
}


export function resolveEffectiveAutoLogReconciliationDays(
  maxDays = AUTO_LOG_MAX_RECONCILIATION_DAYS,
  effectiveHistoryDays = Infinity
) {
  const safeMaxDays = Number.isFinite(Number(maxDays))
    ? Math.max(Number(maxDays), 1)
    : AUTO_LOG_MAX_RECONCILIATION_DAYS;
  const safeHistoryDays = Number.isFinite(Number(effectiveHistoryDays))
    ? Math.max(Number(effectiveHistoryDays), 1)
    : Infinity;

  return Number.isFinite(safeHistoryDays)
    ? Math.min(safeMaxDays, safeHistoryDays)
    : safeMaxDays;
}

export function resolveAutoLogBackfillDayKeys(
  autoLogInput,
  todayKey = getTodayKey(),
  maxDays = AUTO_LOG_MAX_RECONCILIATION_DAYS,
  options = {}
) {
  const safeTodayKey = isIsoDayKey(todayKey) ? todayKey : getTodayKey();
  const autoLogState = normalizeAutoLogState(
    typeof autoLogInput === 'string'
      ? { lastAutoLogCheckDayKey: autoLogInput }
      : autoLogInput
  );
  const isPremium = Boolean(options?.isPremium);
  const effectiveHistoryDays = resolveEffectiveAutoLogReconciliationDays(
    maxDays,
    options?.effectiveHistoryDays
  );
  const templateStateSignature = normalizeText(options?.templateStateSignature);
  const didTemplateStateChange =
    templateStateSignature !== autoLogState.lastTemplateStateSignature;

  if (!isPremium) {
    return [];
  }

  if (
    autoLogState.lastPremiumState !== AUTO_LOG_PREMIUM_STATE.PREMIUM ||
    didTemplateStateChange
  ) {
    return [safeTodayKey];
  }

  if (!isIsoDayKey(autoLogState.lastAutoLogCheckDayKey)) {
    return [safeTodayKey];
  }

  if (autoLogState.lastAutoLogCheckDayKey >= safeTodayKey) {
    return [];
  }

  const startDayKey = addDaysToDayKey(autoLogState.lastAutoLogCheckDayKey, 1);

  return enumerateDayKeys(startDayKey, safeTodayKey, {
    maxDays: effectiveHistoryDays,
  });
}

export function buildAutoLogPlan(templates = [], dayKeys = []) {
  const recurringTemplates = templates
    .map((template) => normalizeRecurringTemplate(template))
    .filter(Boolean);

  return recurringTemplates.flatMap((template) =>
    dayKeys
      .filter((dayKey) => isTemplateAutoLogDueOnDay(template, dayKey))
      .map((dayKey) => ({
        template,
        dayId: dayKey,
        slotKey: buildAutoLogSlotKey(template.id, dayKey),
      }))
      .filter((item) => item.slotKey)
  );
}

export function buildAutoLogCheckpointPatch(
  todayKey = getTodayKey(),
  extras = {}
) {
  const normalizedExtras = normalizeAutoLogState(extras);
  const nextPremiumState =
    normalizedExtras.lastPremiumState === AUTO_LOG_PREMIUM_STATE.PREMIUM
      ? AUTO_LOG_PREMIUM_STATE.PREMIUM
      : AUTO_LOG_PREMIUM_STATE.FREE;

  return normalizeAutoLogState({
    ...normalizedExtras,
    lastAutoLogCheckDayKey:
      nextPremiumState === AUTO_LOG_PREMIUM_STATE.PREMIUM
        ? todayKey
        : normalizedExtras.lastAutoLogCheckDayKey,
    lastEntitlementSyncDayKey: todayKey,
    lastPremiumState: nextPremiumState,
    lastTemplateStateSignature: normalizedExtras.lastTemplateStateSignature,
  });
}

// FILE: /src/domain/autoLog.js
