import { normalizeProgramPhaseType, PROGRAM_PHASE_TYPES } from '../../../domain/programPhases';
import { normalizeGoalValue } from '../../../domain/goals';

const ENERGY_BALANCE_THRESHOLD_KCAL = 75;
const CONTROLLED_RECOMP_BALANCE_KCAL = 250;

function toFiniteNumber(value, fallback = 0) {
  const numericValue = Number(value);
  return Number.isFinite(numericValue) ? numericValue : fallback;
}

function round(value, precision = 0) {
  const factor = 10 ** precision;
  return Math.round(toFiniteNumber(value) * factor) / factor;
}

function hasActiveProgramPhase(programPhaseContext = null) {
  return Boolean(programPhaseContext?.hasActivePhase && programPhaseContext?.phaseType);
}

export function getProgramPhaseLabel(phaseType = '') {
  const normalizedType = normalizeProgramPhaseType(phaseType);

  if (normalizedType === PROGRAM_PHASE_TYPES.CUT) return 'cut';
  if (normalizedType === PROGRAM_PHASE_TYPES.GAIN) return 'gain';
  if (normalizedType === PROGRAM_PHASE_TYPES.RECOMP) return 'recomp';
  return 'maintenance';
}

export function getProgramPhaseAnalysisGoal(phaseType = '', fallbackGoal = 'maintain') {
  const normalizedType = normalizeProgramPhaseType(phaseType || fallbackGoal);

  if (normalizedType === PROGRAM_PHASE_TYPES.CUT) return 'cut';
  if (normalizedType === PROGRAM_PHASE_TYPES.GAIN) return 'gain';
  return 'maintain';
}

export function getActiveProgramPhaseType(programPhaseContext = null) {
  if (!hasActiveProgramPhase(programPhaseContext)) {
    return '';
  }

  return normalizeProgramPhaseType(programPhaseContext.phaseType);
}

export function getEffectiveAnalysisGoal({ programPhaseContext = null, activeTarget = null, fallbackGoal = '' } = {}) {
  const phaseType = getActiveProgramPhaseType(programPhaseContext);

  if (phaseType) {
    return getProgramPhaseAnalysisGoal(phaseType);
  }

  return normalizeGoalValue(fallbackGoal || activeTarget?.goal || 'maintain');
}

export function getExpectedEnergyStateForProgramPhase(phaseType = '') {
  const normalizedType = normalizeProgramPhaseType(phaseType);

  if (normalizedType === PROGRAM_PHASE_TYPES.CUT) return 'deficit';
  if (normalizedType === PROGRAM_PHASE_TYPES.GAIN) return 'surplus';
  if (normalizedType === PROGRAM_PHASE_TYPES.RECOMP) return 'controlled_balance';
  return 'near_maintenance';
}

export function getExpectedWeightTrendForProgramPhase(phaseType = '') {
  const normalizedType = normalizeProgramPhaseType(phaseType);

  if (normalizedType === PROGRAM_PHASE_TYPES.CUT) return 'down';
  if (normalizedType === PROGRAM_PHASE_TYPES.GAIN) return 'up';
  return 'flat';
}

export function classifyEnergyBalance(balanceKcal = 0, thresholdKcal = ENERGY_BALANCE_THRESHOLD_KCAL) {
  const numericBalance = round(balanceKcal, 0);
  const threshold = Math.max(round(thresholdKcal, 0), 0);

  if (numericBalance <= -threshold) return 'deficit';
  if (numericBalance >= threshold) return 'surplus';
  return 'near_maintenance';
}

function getEnergyNoun(energyState = '') {
  if (energyState === 'deficit') return 'deficit';
  if (energyState === 'surplus') return 'surplus';
  return 'near-maintenance intake';
}

export function evaluateProgramPhaseEnergyAlignment({ phaseType = '', energyBalanceKcal = 0 } = {}) {
  const normalizedType = normalizeProgramPhaseType(phaseType);
  const expectedEnergyState = getExpectedEnergyStateForProgramPhase(normalizedType);
  const energyState = classifyEnergyBalance(energyBalanceKcal);
  const absBalance = Math.abs(round(energyBalanceKcal, 0));

  let alignment = 'watch';

  if (normalizedType === PROGRAM_PHASE_TYPES.CUT) {
    alignment = energyState === 'deficit' ? 'aligned' : energyState === 'surplus' ? 'misaligned' : 'watch';
  } else if (normalizedType === PROGRAM_PHASE_TYPES.GAIN) {
    alignment = energyState === 'surplus' ? 'aligned' : energyState === 'deficit' ? 'misaligned' : 'watch';
  } else if (normalizedType === PROGRAM_PHASE_TYPES.MAINTENANCE) {
    alignment = energyState === 'near_maintenance' ? 'aligned' : 'watch';
  } else if (normalizedType === PROGRAM_PHASE_TYPES.RECOMP) {
    alignment = absBalance <= CONTROLLED_RECOMP_BALANCE_KCAL ? 'aligned' : 'watch';
  }

  const tone = alignment === 'aligned' ? 'positive' : alignment === 'misaligned' ? 'warning' : 'info';

  return {
    phaseType: normalizedType,
    expectedEnergyState,
    energyState,
    energyBalanceKcal: round(energyBalanceKcal, 0),
    alignment,
    tone,
  };
}

export function evaluateProgramPhaseWeightTrend({ phaseType = '', weightTrend = null } = {}) {
  const normalizedType = normalizeProgramPhaseType(phaseType);
  const expectedDirection = getExpectedWeightTrendForProgramPhase(normalizedType);

  if (!weightTrend?.ready || !weightTrend?.direction) {
    return {
      phaseType: normalizedType,
      expectedDirection,
      direction: null,
      alignment: 'unknown',
      tone: 'info',
    };
  }

  const direction = weightTrend.direction;
  const maintenanceAligned = expectedDirection === 'flat' && ['flat', 'slight_down', 'slight_up'].includes(direction);
  const alignment = direction === expectedDirection || maintenanceAligned ? 'aligned' : 'misaligned';

  return {
    phaseType: normalizedType,
    expectedDirection,
    direction,
    alignment,
    tone: alignment === 'aligned' ? 'positive' : 'warning',
  };
}

export function buildProgramPhaseEnergySentence({ phaseType = '', energyAlignment = null } = {}) {
  if (!phaseType || !energyAlignment) return '';

  const label = getProgramPhaseLabel(phaseType);
  const balance = Math.abs(round(energyAlignment.energyBalanceKcal, 0));
  const noun = getEnergyNoun(energyAlignment.energyState);

  if (energyAlignment.alignment === 'aligned') {
    if (phaseType === PROGRAM_PHASE_TYPES.RECOMP) {
      return `For the active recomp phase, the calorie balance is controlled enough that protein consistency can drive the quality of the phase.`;
    }

    return `For the active ${label} phase, the current ${noun}${balance ? ` of about ${balance} kcal/day` : ''} is aligned with the phase intent.`;
  }

  if (energyAlignment.alignment === 'misaligned') {
    return `For the active ${label} phase, the current ${noun}${balance ? ` of about ${balance} kcal/day` : ''} is working against the phase intent.`;
  }

  if (phaseType === PROGRAM_PHASE_TYPES.RECOMP) {
    return 'For the active recomp phase, keep calories controlled and prioritize protein consistency rather than chasing fast scale movement.';
  }

  return `For the active ${label} phase, the current ${noun}${balance ? ` of about ${balance} kcal/day` : ''} is worth watching before making a larger adjustment.`;
}

export function buildProgramPhaseWeightTrendSentence({ phaseType = '', trendAlignment = null } = {}) {
  if (!phaseType || !trendAlignment || trendAlignment.alignment === 'unknown') return '';

  const label = getProgramPhaseLabel(phaseType);

  if (trendAlignment.alignment === 'aligned') {
    if (phaseType === PROGRAM_PHASE_TYPES.CUT) return 'The weight trend is moving down, which supports the cut phase.';
    if (phaseType === PROGRAM_PHASE_TYPES.GAIN) return 'The weight trend is moving up, which supports the gain phase.';
    if (phaseType === PROGRAM_PHASE_TYPES.RECOMP) return 'The weight trend is controlled, which is acceptable for a recomp phase.';
    return 'The weight trend is stable, which supports the maintenance phase.';
  }

  return `The weight trend is not matching the active ${label} phase yet, so avoid treating one signal in isolation.`;
}

export function buildProgramPhaseInterpretation({
  programPhaseContext = null,
  activeTarget = null,
  averageIntakeKcal = null,
  tdee = null,
  weightTrend = null,
} = {}) {
  const phaseType = getActiveProgramPhaseType(programPhaseContext);

  if (!phaseType) {
    return {
      hasActivePhase: false,
      phaseType: '',
      phaseLabel: '',
      analysisGoal: normalizeGoalValue(activeTarget?.goal || 'maintain'),
      energy: null,
      weightTrend: null,
      energySentence: '',
      weightTrendSentence: '',
    };
  }

  const resolvedTdee = toFiniteNumber(tdee, 0);
  const intakeKcal = toFiniteNumber(averageIntakeKcal ?? activeTarget?.kcal, 0);
  const energyBalanceKcal = resolvedTdee > 0 && intakeKcal > 0 ? intakeKcal - resolvedTdee : 0;
  const energy = resolvedTdee > 0 && intakeKcal > 0
    ? evaluateProgramPhaseEnergyAlignment({ phaseType, energyBalanceKcal })
    : null;
  const trend = evaluateProgramPhaseWeightTrend({ phaseType, weightTrend });

  return {
    hasActivePhase: true,
    phaseType,
    phaseLabel: getProgramPhaseLabel(phaseType),
    analysisGoal: getProgramPhaseAnalysisGoal(phaseType),
    energy,
    weightTrend: trend,
    energySentence: buildProgramPhaseEnergySentence({ phaseType, energyAlignment: energy }),
    weightTrendSentence: buildProgramPhaseWeightTrendSentence({ phaseType, trendAlignment: trend }),
  };
}
