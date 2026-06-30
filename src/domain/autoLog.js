import { isIsoDayKey } from '../lib/utils/date';

export const AUTO_LOG_SLOT_STATUS = {
  LOGGED: 'logged',
  DELETED: 'deleted',
};

function normalizeText(value, fallback = '') {
  return String(value ?? fallback).trim();
}

function normalizeDayKeyList(value = [], maxDays = 45) {
  if (!Array.isArray(value)) {
    return [];
  }

  const uniqueDayKeys = Array.from(
    new Set(
      value
        .filter((dayKey) => isIsoDayKey(dayKey))
        .map((dayKey) => String(dayKey).trim())
    )
  ).sort((left, right) => right.localeCompare(left));

  return uniqueDayKeys.slice(0, Math.max(1, Number(maxDays) || 45));
}

export function normalizeAutoLogState(value = {}) {
  return {
    lastAutoLogCheckDayKey: isIsoDayKey(value?.lastAutoLogCheckDayKey)
      ? value.lastAutoLogCheckDayKey
      : '',
    lastEntitlementSyncDayKey: isIsoDayKey(value?.lastEntitlementSyncDayKey)
      ? value.lastEntitlementSyncDayKey
      : '',
    lastPremiumState: value?.lastPremiumState === 'premium'
      ? 'premium'
      : value?.lastPremiumState === 'free'
        ? 'free'
        : '',
    lastTemplateStateSignature: normalizeText(value?.lastTemplateStateSignature),
    lastActiveDayKey: isIsoDayKey(value?.lastActiveDayKey)
      ? value.lastActiveDayKey
      : '',
    pendingDayKeys: normalizeDayKeyList(value?.pendingDayKeys),
    unresolvedDayKeys: normalizeDayKeyList(value?.unresolvedDayKeys),
  };
}

// FILE: /src/domain/autoLog.js
