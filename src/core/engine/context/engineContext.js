import { enumerateDayKeys } from '../../../lib/utils/date';
import { normalizeEngineTargetInput } from '../normalization/normalize';
import {
  getExpectedEnergyStateForProgramPhase,
  getExpectedWeightTrendForProgramPhase,
  getProgramPhaseLabel,
} from '../programPhase/phaseInterpretation';

function toSafeNumber(value, fallback = 0) {
  const numericValue = Number(value);
  return Number.isFinite(numericValue) ? numericValue : fallback;
}

function toWholeNumber(value, fallback = 0) {
  return Math.max(Math.round(toSafeNumber(value, fallback)), 0);
}

function normalizeDayKey(value = '') {
  return String(value || '').trim();
}

function getDurationDays(startDayKey = '', endDayKey = '') {
  const start = normalizeDayKey(startDayKey);
  const end = normalizeDayKey(endDayKey);

  if (!start || !end || end < start) {
    return 0;
  }

  return enumerateDayKeys(start, end).length;
}

function buildEmptyRangeContext() {
  return {
    startDate: '',
    endDate: '',
    requestedStartDate: '',
    requestedEndDate: '',
    totalDays: 0,
    loggedDays: 0,
    skippedDays: 0,
    coverage: 0,
    confidence: 'none',
    rangeLabel: '',
    isTrimmedToFirstLoggedDay: false,
    firstLoggedDayId: '',
    targetSnapshotCoveragePercent: 0,
    physiologySnapshotCoveragePercent: 0,
  };
}

export function buildEngineTargetContext({ targets = null, activeTarget = null, rangeContext = null } = {}) {
  const normalizedActiveTarget = normalizeEngineTargetInput(targets?.active || activeTarget || null);
  const normalizedRecommendedTarget = normalizeEngineTargetInput(targets?.recommended || null);
  const snapshotCoveragePercent = toWholeNumber(rangeContext?.targetSnapshotCoveragePercent);
  const hasHistoricalSnapshots = snapshotCoveragePercent > 0;

  return {
    active: normalizedActiveTarget,
    recommended: normalizedRecommendedTarget,
    source: String(normalizedActiveTarget?.source || '').trim(),
    effectiveFromDayKey: String(
      normalizedActiveTarget?.effectiveFromDayKey || normalizedActiveTarget?.effectiveDate || ''
    ).trim(),
    averageTargetKcal: toWholeNumber(targets?.behavior?.averageTargetKcal || targets?.averageTargetKcal || 0),
    hasActiveTarget: Boolean(normalizedActiveTarget?.kcal),
    hasRecommendedTarget: Boolean(normalizedRecommendedTarget?.kcal),
    hasHistoricalSnapshots,
    snapshotCoveragePercent,
    resolutionStrategy: hasHistoricalSnapshots ? 'daily_snapshot_with_active_fallback' : 'active_target_fallback',
  };
}

export function buildEngineProgramPhaseContext({ programPhase = null, todayKey = '' } = {}) {
  const activePhase = programPhase?.active || null;
  const normalizedTodayKey = normalizeDayKey(todayKey);
  const startDayKey = normalizeDayKey(activePhase?.startDayKey);
  const endDayKey = normalizeDayKey(activePhase?.endDayKey);
  const durationEndDayKey = endDayKey || normalizedTodayKey;
  const durationDaysSoFar = startDayKey && durationEndDayKey
    ? getDurationDays(startDayKey, durationEndDayKey)
    : 0;

  return {
    active: activePhase,
    phaseId: String(activePhase?.phaseId || activePhase?.id || '').trim(),
    phaseType: String(activePhase?.phaseType || '').trim(),
    status: String(activePhase?.status || '').trim(),
    startDayKey,
    endDayKey,
    targetId: String(activePhase?.targetId || '').trim(),
    durationDaysSoFar,
    phaseLabel: activePhase ? getProgramPhaseLabel(activePhase.phaseType) : '',
    expectedEnergyState: activePhase ? getExpectedEnergyStateForProgramPhase(activePhase.phaseType) : '',
    expectedWeightTrend: activePhase ? getExpectedWeightTrendForProgramPhase(activePhase.phaseType) : '',
    hasActivePhase: Boolean(programPhase?.hasActivePhase && activePhase),
    confidence: activePhase ? 'high' : 'none',
  };
}

export function buildEngineBrainContext({
  behavior = null,
  targets = null,
  activeTarget = null,
  programPhase = null,
  todayKey = '',
} = {}) {
  const rangeContext = {
    ...buildEmptyRangeContext(),
    ...(behavior?.rangeContext || {}),
  };

  return {
    range: rangeContext,
    target: buildEngineTargetContext({ targets, activeTarget, rangeContext }),
    programPhase: buildEngineProgramPhaseContext({ programPhase, todayKey }),
  };
}
