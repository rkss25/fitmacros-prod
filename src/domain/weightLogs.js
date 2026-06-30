import { getTodayKey, isIsoDayKey } from '../lib/utils/date';

const WEIGHT_LOG_LIMITS = Object.freeze({
  minWeightKg: 10,
  maxWeightKg: 700,
  maxSourceLength: 40,
  maxNoteLength: 240,
});

function toFiniteNumber(value, fallback = 0) {
  const numericValue = Number(value);
  return Number.isFinite(numericValue) ? numericValue : fallback;
}

function clampNumber(value, min, max) {
  return Math.min(Math.max(toFiniteNumber(value, min), min), max);
}

function normalizeText(value = '', maxLength = Infinity) {
  return String(value ?? '').trim().slice(0, maxLength);
}

export function normalizeWeightLog(log = null) {
  if (!log || typeof log !== 'object') {
    return null;
  }

  const dayId = normalizeText(log.dayId || log.id || log.date || getTodayKey());
  const weightKg = Math.round(
    clampNumber(log.weightKg ?? log.weight ?? log.currentWeightKg, 0, WEIGHT_LOG_LIMITS.maxWeightKg) * 100
  ) / 100;

  if (!isIsoDayKey(dayId) || weightKg < WEIGHT_LOG_LIMITS.minWeightKg) {
    return null;
  }

  return {
    id: normalizeText(log.id || dayId),
    dayId,
    weightKg,
    source: normalizeText(log.source || 'profile', WEIGHT_LOG_LIMITS.maxSourceLength) || 'profile',
    note: normalizeText(log.note || '', WEIGHT_LOG_LIMITS.maxNoteLength),
    createdAt: log.createdAt || null,
    updatedAt: log.updatedAt || null,
  };
}

export function sanitizeWeightLogForWrite(log = {}) {
  const normalizedLog = normalizeWeightLog(log);

  if (!normalizedLog) {
    throw new Error('Weight log requires a valid day and weight.');
  }

  return {
    dayId: normalizedLog.dayId,
    weightKg: normalizedLog.weightKg,
    source: normalizedLog.source,
    note: normalizedLog.note,
  };
}

export function sortWeightLogs(logs = []) {
  return (Array.isArray(logs) ? logs : [])
    .map((log) => normalizeWeightLog(log))
    .filter(Boolean)
    .sort((left, right) => String(right.dayId).localeCompare(String(left.dayId)));
}

export function getLatestWeightLog(logs = []) {
  return sortWeightLogs(logs)[0] || null;
}

export function shouldPersistWeightLog({
  previousWeightKg = 0,
  nextWeightKg = 0,
  existingLog = null,
} = {}) {
  const nextWeight = Number(nextWeightKg || 0);

  if (!nextWeight || nextWeight < WEIGHT_LOG_LIMITS.minWeightKg) {
    return false;
  }

  if (!existingLog) {
    return true;
  }

  const previousWeight = Number(previousWeightKg || existingLog.weightKg || 0);
  return Math.abs(nextWeight - previousWeight) >= 0.01;
}

export const weightLogLimits = WEIGHT_LOG_LIMITS;
