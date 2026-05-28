import { getTodayKey, isIsoDayKey } from '../lib/utils/date';
import { normalizeGoalValue } from './goals';

export const PROGRAM_PHASE_TYPES = Object.freeze({
  CUT: 'cut',
  MAINTENANCE: 'maintenance',
  GAIN: 'gain',
  RECOMP: 'recomp',
});

export const PROGRAM_PHASE_STATUSES = Object.freeze({
  ACTIVE: 'active',
  COMPLETED: 'completed',
  ARCHIVED: 'archived',
});

const PROGRAM_PHASE_LIMITS = Object.freeze({
  minWeightKg: 25,
  maxWeightKg: 400,
  minRateKgPerWeek: -2.5,
  maxRateKgPerWeek: 2.5,
  maxStrategyLength: 80,
  maxNotesLength: 240,
});

function normalizeText(value = '', maxLength = Infinity) {
  return String(value ?? '').trim().slice(0, maxLength);
}

function toFiniteNumber(value, fallback = 0) {
  const numericValue = Number(value);
  return Number.isFinite(numericValue) ? numericValue : fallback;
}

function clampNumber(value, min, max) {
  return Math.min(Math.max(toFiniteNumber(value, min), min), max);
}

export function normalizeProgramPhaseType(value = '') {
  const normalizedValue = String(value || '').trim().toLowerCase();

  switch (normalizedValue) {
    case 'cut':
    case 'cutting':
    case 'lose':
    case 'loss':
      return PROGRAM_PHASE_TYPES.CUT;
    case 'gain':
    case 'gaining':
    case 'bulk':
    case 'bulking':
      return PROGRAM_PHASE_TYPES.GAIN;
    case 'recomp':
    case 'recomposition':
      return PROGRAM_PHASE_TYPES.RECOMP;
    case 'maintenance':
    case 'maintain':
    default:
      return PROGRAM_PHASE_TYPES.MAINTENANCE;
  }
}

export function normalizeProgramPhaseStatus(value = '') {
  const normalizedValue = String(value || '').trim().toLowerCase();

  switch (normalizedValue) {
    case PROGRAM_PHASE_STATUSES.COMPLETED:
      return PROGRAM_PHASE_STATUSES.COMPLETED;
    case PROGRAM_PHASE_STATUSES.ARCHIVED:
      return PROGRAM_PHASE_STATUSES.ARCHIVED;
    case PROGRAM_PHASE_STATUSES.ACTIVE:
    default:
      return PROGRAM_PHASE_STATUSES.ACTIVE;
  }
}

export function getProgramPhaseTypeFromGoal(goal = '') {
  switch (normalizeGoalValue(goal)) {
    case 'cut':
      return PROGRAM_PHASE_TYPES.CUT;
    case 'gain':
      return PROGRAM_PHASE_TYPES.GAIN;
    default:
      return PROGRAM_PHASE_TYPES.MAINTENANCE;
  }
}

export function normalizeProgramPhase(phase = null) {
  if (!phase || typeof phase !== 'object') {
    return null;
  }

  const startDayKey = normalizeText(
    phase.startDayKey || phase.effectiveFromDayKey || phase.date || getTodayKey()
  );
  const endDayKey = normalizeText(phase.endDayKey || '');
  const phaseType = normalizeProgramPhaseType(phase.phaseType || phase.type || phase.goal);
  const status = normalizeProgramPhaseStatus(phase.status);
  const targetWeightKg = toFiniteNumber(phase.targetWeightKg, 0);
  const targetRateKgPerWeek = toFiniteNumber(phase.targetRateKgPerWeek, 0);

  if (!isIsoDayKey(startDayKey)) {
    return null;
  }

  if (endDayKey && (!isIsoDayKey(endDayKey) || endDayKey < startDayKey)) {
    return null;
  }

  return {
    id: normalizeText(phase.id || phase.phaseId || `${startDayKey}-${phaseType}`),
    phaseId: normalizeText(phase.phaseId || phase.id || `${startDayKey}-${phaseType}`),
    phaseType,
    status,
    startDayKey,
    endDayKey,
    targetWeightKg:
      targetWeightKg > 0
        ? clampNumber(
            targetWeightKg,
            PROGRAM_PHASE_LIMITS.minWeightKg,
            PROGRAM_PHASE_LIMITS.maxWeightKg
          )
        : 0,
    targetRateKgPerWeek:
      targetRateKgPerWeek === 0
        ? 0
        : clampNumber(
            targetRateKgPerWeek,
            PROGRAM_PHASE_LIMITS.minRateKgPerWeek,
            PROGRAM_PHASE_LIMITS.maxRateKgPerWeek
          ),
    calorieStrategy: normalizeText(
      phase.calorieStrategy || '',
      PROGRAM_PHASE_LIMITS.maxStrategyLength
    ),
    notes: normalizeText(phase.notes || '', PROGRAM_PHASE_LIMITS.maxNotesLength),
    targetId: normalizeText(phase.targetId || ''),
    createdAt: phase.createdAt || null,
    updatedAt: phase.updatedAt || null,
  };
}

export function sanitizeProgramPhaseForWrite(phase = {}) {
  const normalizedPhase = normalizeProgramPhase(phase);

  if (!normalizedPhase) {
    throw new Error('Program phase requires a valid type and start date.');
  }

  return {
    phaseType: normalizedPhase.phaseType,
    status: normalizedPhase.status,
    startDayKey: normalizedPhase.startDayKey,
    endDayKey: normalizedPhase.endDayKey,
    targetWeightKg: normalizedPhase.targetWeightKg,
    targetRateKgPerWeek: normalizedPhase.targetRateKgPerWeek,
    calorieStrategy: normalizedPhase.calorieStrategy,
    notes: normalizedPhase.notes,
    targetId: normalizedPhase.targetId,
  };
}

export function sortProgramPhases(phases = []) {
  return (Array.isArray(phases) ? phases : [])
    .map((phase) => normalizeProgramPhase(phase))
    .filter(Boolean)
    .sort((left, right) => {
      const startCompare = String(right.startDayKey).localeCompare(String(left.startDayKey));
      return startCompare || String(right.createdAt || '').localeCompare(String(left.createdAt || ''));
    });
}

export function resolveProgramPhaseForDay(phases = [], dayKey = getTodayKey()) {
  const normalizedDayKey = normalizeText(dayKey || getTodayKey());
  const sortedPhases = sortProgramPhases(phases);

  if (!isIsoDayKey(normalizedDayKey)) {
    return sortedPhases.find((phase) => phase.status === PROGRAM_PHASE_STATUSES.ACTIVE) || null;
  }

  return (
    sortedPhases.find((phase) => {
      if (phase.status !== PROGRAM_PHASE_STATUSES.ACTIVE) {
        return false;
      }

      if (phase.startDayKey > normalizedDayKey) {
        return false;
      }

      return !phase.endDayKey || phase.endDayKey >= normalizedDayKey;
    }) || null
  );
}

export function buildProgramPhaseFromTarget(target = {}, options = {}) {
  const effectiveFromDayKey =
    normalizeText(options.startDayKey || target.effectiveFromDayKey || getTodayKey()) || getTodayKey();
  const phaseType = normalizeProgramPhaseType(
    options.phaseType || getProgramPhaseTypeFromGoal(target.goal)
  );

  return sanitizeProgramPhaseForWrite({
    phaseType,
    status: PROGRAM_PHASE_STATUSES.ACTIVE,
    startDayKey: effectiveFromDayKey,
    endDayKey: '',
    targetWeightKg: target.targetWeightKg || 0,
    targetRateKgPerWeek: options.targetRateKgPerWeek || 0,
    calorieStrategy: options.calorieStrategy || '',
    notes: options.notes || '',
    targetId: target.targetId || target.id || '',
  });
}

export const programPhaseLimits = PROGRAM_PHASE_LIMITS;
