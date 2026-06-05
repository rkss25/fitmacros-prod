export function buildPresentationModel({
  adaptive = null,
  recommendations = null,
  progress = null,
  targets = null,
  context = null,
} = {}) {
  return {
    smartInsights: buildEngineSmartInsightCards({
      adaptive,
      recommendations,
      progress,
      targets,
      context,
    }),
  };
}

export function buildEngineDashboardSummary({
  totals = {},
  target = {},
  physiology = null,
} = {}) {
  const loggedCalories = Number(totals?.kcal || 0);
  const targetCalories = Number(target?.kcal || 0);

  return {
    remainingCalories: Math.max(targetCalories - loggedCalories, 0),
    intakeRatio:
      targetCalories > 0 ? Math.round((loggedCalories / targetCalories) * 100) : 0,
    bmr: Number(physiology?.bmr || 0),
    tdee: Number(physiology?.tdee || 0),
  };
}

export function buildEngineDashboardProfileSummary({
  profileInfo = {},
  physiology = null,
} = {}) {
  return {
    goal: profileInfo.goal || '',
    weightKg: Number(
      profileInfo.currentWeightKg || profileInfo.weightKg || 0
    ),
    bmr: Number(physiology?.bmr || 0),
    tdee: Number(physiology?.tdee || 0),
  };
}

export function buildEngineDashboardHeroSummary({
  totals = {},
  target = {},
} = {}) {
  return {
    loggedCalories: Number(totals?.kcal || 0),
    targetCalories: Number(target?.kcal || 0),
  };
}

export function buildEngineDashboardMacroSummary({
  totals = {},
  target = {},
} = {}) {
  return {
    kcal: {
      current: toFiniteNonNegativeNumber(totals?.kcal),
      target: toFiniteNonNegativeNumber(target?.kcal),
    },
    protein: {
      current: toFiniteNonNegativeNumber(totals?.proteinG),
      target: toFiniteNonNegativeNumber(target?.proteinG),
    },
    carbs: {
      current: toFiniteNonNegativeNumber(totals?.carbsG),
      target: toFiniteNonNegativeNumber(target?.carbsG),
    },
    fat: {
      current: toFiniteNonNegativeNumber(totals?.fatG),
      target: toFiniteNonNegativeNumber(target?.fatG),
    },
  };
}

const MINUTES_PER_DAY = 1440;
const DEFAULT_SLEEP_WEIGHT = 0.85;
const DEFAULT_SLEEP_WAKE_RESTING_SEGMENTS = Object.freeze([
  { startMinute: 0, endMinute: 360, weight: DEFAULT_SLEEP_WEIGHT },
  { startMinute: 360, endMinute: 1380, weight: 1 },
  { startMinute: 1380, endMinute: MINUTES_PER_DAY, weight: DEFAULT_SLEEP_WEIGHT },
]);
const DEFAULT_ACTIVITY_CURVE_POINTS = Object.freeze([
  { minute: 0, progress: 0 },
  { minute: 360, progress: 0 },
  { minute: 540, progress: 0.12 },
  { minute: 1080, progress: 0.78 },
  { minute: 1380, progress: 1 },
  { minute: MINUTES_PER_DAY, progress: 1 },
]);
const DEFAULT_TEF_CURVE_POINTS = Object.freeze([
  { minute: 0, progress: 0 },
  { minute: 420, progress: 0 },
  { minute: 600, progress: 0.25 },
  { minute: 720, progress: 0.25 },
  { minute: 900, progress: 0.6 },
  { minute: 1080, progress: 0.6 },
  { minute: 1260, progress: 1 },
  { minute: MINUTES_PER_DAY, progress: 1 },
]);
const AVERAGE_BMR_SHARE_OF_TDEE = 0.7;
const TDEE_TEF_SHARE = 0.1;
const MAX_NON_RESTING_TEF_SHARE = 0.35;

function toFiniteNonNegativeNumber(value) {
  const numericValue = Number(value);
  return Number.isFinite(numericValue) ? Math.max(numericValue, 0) : 0;
}

function clamp(value, min = 0, max = 1) {
  return Math.min(Math.max(value, min), max);
}

function getValidDate(value) {
  return value instanceof Date && !Number.isNaN(value.getTime()) ? value : new Date();
}

function getMinutesElapsedToday(date) {
  return clamp(
    date.getHours() * 60 + date.getMinutes() + date.getSeconds() / 60,
    0,
    MINUTES_PER_DAY
  );
}

function getWeightedSegmentProgress(minutesElapsed, segments = DEFAULT_SLEEP_WAKE_RESTING_SEGMENTS) {
  const safeMinutesElapsed = clamp(minutesElapsed, 0, MINUTES_PER_DAY);
  const safeSegments = Array.isArray(segments) ? segments : DEFAULT_SLEEP_WAKE_RESTING_SEGMENTS;
  const totalWeightedMinutes = safeSegments.reduce((total, segment) => {
    const startMinute = clamp(Number(segment?.startMinute || 0), 0, MINUTES_PER_DAY);
    const endMinute = clamp(Number(segment?.endMinute || 0), 0, MINUTES_PER_DAY);
    const weight = toFiniteNonNegativeNumber(segment?.weight);
    return total + Math.max(endMinute - startMinute, 0) * weight;
  }, 0);

  if (totalWeightedMinutes <= 0) {
    return 0;
  }

  const elapsedWeightedMinutes = safeSegments.reduce((total, segment) => {
    const startMinute = clamp(Number(segment?.startMinute || 0), 0, MINUTES_PER_DAY);
    const endMinute = clamp(Number(segment?.endMinute || 0), 0, MINUTES_PER_DAY);
    const weight = toFiniteNonNegativeNumber(segment?.weight);
    const elapsedInSegment = clamp(safeMinutesElapsed - startMinute, 0, Math.max(endMinute - startMinute, 0));
    return total + elapsedInSegment * weight;
  }, 0);

  return clamp(elapsedWeightedMinutes / totalWeightedMinutes);
}

function getCurveProgress(minutesElapsed, curvePoints = DEFAULT_ACTIVITY_CURVE_POINTS) {
  const safeMinutesElapsed = clamp(minutesElapsed, 0, MINUTES_PER_DAY);
  const safeCurvePoints = Array.isArray(curvePoints)
    ? curvePoints
        .map((point) => ({
          minute: clamp(Number(point?.minute || 0), 0, MINUTES_PER_DAY),
          progress: clamp(Number(point?.progress || 0)),
        }))
        .sort((a, b) => a.minute - b.minute)
    : [];

  if (!safeCurvePoints.length) {
    return 0;
  }

  const firstPoint = safeCurvePoints[0];
  const lastPoint = safeCurvePoints[safeCurvePoints.length - 1];

  if (safeMinutesElapsed <= firstPoint.minute) {
    return firstPoint.progress;
  }

  if (safeMinutesElapsed >= lastPoint.minute) {
    return lastPoint.progress;
  }

  for (let index = 0; index < safeCurvePoints.length - 1; index += 1) {
    const currentPoint = safeCurvePoints[index];
    const nextPoint = safeCurvePoints[index + 1];

    if (safeMinutesElapsed >= currentPoint.minute && safeMinutesElapsed <= nextPoint.minute) {
      const span = Math.max(nextPoint.minute - currentPoint.minute, 1);
      const segmentProgress = (safeMinutesElapsed - currentPoint.minute) / span;
      return clamp(
        currentPoint.progress + (nextPoint.progress - currentPoint.progress) * segmentProgress
      );
    }
  }

  return lastPoint.progress;
}

export function buildEngineDashboardBurnEstimate({
  physiology = null,
  target = null,
  now = new Date(),
} = {}) {
  const date = getValidDate(now);
  const minutesElapsed = getMinutesElapsedToday(date);
  const targetCalories = toFiniteNonNegativeNumber(target?.kcal);
  const physiologyBmr = toFiniteNonNegativeNumber(physiology?.bmr);
  const targetBmr = toFiniteNonNegativeNumber(target?.bmr);
  const physiologyTdee = toFiniteNonNegativeNumber(physiology?.tdee);
  const targetTdee = toFiniteNonNegativeNumber(target?.tdee);
  const resolvedTdee = physiologyTdee || targetTdee || targetCalories;
  const fallbackBmr =
    resolvedTdee > 0 ? Math.round(resolvedTdee * AVERAGE_BMR_SHARE_OF_TDEE) : 0;
  const resolvedBmr = physiologyBmr || targetBmr || fallbackBmr;
  const bmr = Math.round(resolvedBmr);
  const tdee = Math.round(Math.max(resolvedTdee, resolvedBmr));
  const nonRestingPool = Math.max(tdee - bmr, 0);
  const tefPool = Math.round(Math.min(tdee * TDEE_TEF_SHARE, nonRestingPool * MAX_NON_RESTING_TEF_SHARE));
  const activityPool = Math.max(nonRestingPool - tefPool, 0);
  const restingProgress = getWeightedSegmentProgress(minutesElapsed);
  const activityProgress = getCurveProgress(minutesElapsed, DEFAULT_ACTIVITY_CURVE_POINTS);
  const tefProgress = getCurveProgress(minutesElapsed, DEFAULT_TEF_CURVE_POINTS);
  const restingBurnEstimate = bmr * restingProgress;
  const activityBurnEstimate = activityPool * activityProgress;
  const tefBurnEstimate = tefPool * tefProgress;
  const estimatedBurnedCalories = Math.round(
    clamp(restingBurnEstimate + activityBurnEstimate + tefBurnEstimate, 0, tdee)
  );

  return {
    estimatedBurnedCalories,
    activeBurnEstimate: estimatedBurnedCalories,
    dailyBurnEstimate: tdee,
    dailyActiveBurnEstimate: activityPool,
    restingBurnEstimate: Math.round(restingBurnEstimate),
    activityBurnEstimate: Math.round(activityBurnEstimate),
    tefBurnEstimate: Math.round(tefBurnEstimate),
    restingPool: bmr,
    activityPool,
    tefPool,
    nonRestingPool,
    minutesElapsed,
    restingProgress,
    activityProgress,
    tefProgress,
    bmr,
    tdee,
  };
}

function getAlignmentTitle(label) {
  if (label === 'well_aligned') return 'Targets are aligned';
  if (label === 'slightly_misaligned') return 'Targets are slightly off recommendation';
  if (label === 'materially_misaligned') return 'Targets are materially off recommendation';
  if (label === 'strongly_misaligned') return 'Targets need alignment cleanup';
  return 'Target alignment';
}

function getAlignmentTone(label) {
  if (label === 'well_aligned') return 'positive';
  if (label === 'slightly_misaligned') return 'info';
  if (label === 'materially_misaligned') return 'warning';
  if (label === 'strongly_misaligned') return 'warning';
  return 'neutral';
}

function formatDirection(direction) {
  if (direction === 'higher') return 'higher';
  if (direction === 'lower') return 'lower';
  return 'aligned';
}

function buildTargetAlignmentDescription(alignment = null) {
  const overall = alignment?.overall || null;
  if (!overall?.label) {
    return 'Target alignment is not available yet.';
  }

  const parts = [];
  const components = [
    ['calories', alignment?.calories],
    ['protein', alignment?.protein],
    ['carbs', alignment?.carbs],
    ['fat', alignment?.fat],
  ].filter(([, component]) => component?.status && component?.direction !== 'aligned');

  if (overall.label === 'well_aligned') {
    return 'Your active daily targets are staying close to the engine recommendation.';
  }

  if (components.length) {
    const summary = components
      .slice(0, 3)
      .map(([label, component]) => `${label} is ${formatDirection(component.direction)}`)
      .join(', ');
    parts.push(`The main drift is that ${summary}.`);
  }

  if (Array.isArray(alignment?.warnings) && alignment.warnings.length) {
    if (alignment.warnings.includes('macro_kcal_mismatch_gt_10')) {
      parts.push('Macro calories do not match the stated calorie target cleanly.');
    }
    if (alignment.warnings.includes('protein_below_floor')) {
      parts.push('Protein is below the floor for the current setup.');
    }
    if (alignment.warnings.includes('fat_below_minimum')) {
      parts.push('Fat is below the minimum safeguard.');
    }
  }

  if (!parts.length) {
    parts.push('The current active targets are drifting away from the engine recommendation.');
  }

  return parts.join(' ');
}

export function buildEngineTargetAlignmentInsightCards({ targets = null } = {}) {
  const alignment = targets?.alignment || null;
  const overall = alignment?.overall || null;

  if (!overall?.label) {
    return [];
  }

  return [
    {
      id: 'target-alignment',
      title: getAlignmentTitle(overall.label),
      description: buildTargetAlignmentDescription(alignment),
      tone: getAlignmentTone(overall.label),
    },
  ];
}

export function buildEngineSmartInsightCards({
  adaptive = null,
  recommendations = null,
  progress = null,
  targets = null,
  context = null,
} = {}) {
  return [
    ...buildEngineTargetAlignmentInsightCards({ targets }),
    ...buildEngineAdaptiveInsightCards({
      adaptive,
      recommendations,
      progress,
      context,
    }),
  ];
}

function getRecommendationTitle(type) {
  if (type === 'fix_target_first') return 'Repair target setup';
  if (type === 'improve_logging_first') return 'Improve logging first';
  if (type === 'consider_raising_calories') return 'Consider raising calories';
  if (type === 'consider_lowering_calories') return 'Consider lowering calories';
  if (type === 'consider_revised_recommendation') return 'Revisit your target setup';
  if (type === 'keep_current_target') return 'Current target looks reasonable';
  return 'Adaptive guidance';
}

function getRecommendationTone(type) {
  if (type === 'keep_current_target') return 'positive';
  if (type === 'improve_logging_first') return 'info';
  if (type === 'fix_target_first') return 'warning';
  if (type === 'consider_raising_calories') return 'warning';
  if (type === 'consider_lowering_calories') return 'warning';
  if (type === 'consider_revised_recommendation') return 'neutral';
  return 'neutral';
}

function buildWeightTrendDescription(weightTrend = null) {
  if (!weightTrend?.ready) {
    return 'Weight trend is not ready yet. Add more recent weigh-ins to unlock trend-based adaptive guidance.';
  }

  const directionLabel = weightTrend.direction || 'flat';
  const deltaKg = Number(weightTrend.deltaKg || 0);
  const sign = deltaKg > 0 ? '+' : '';

  return `Recent 7-day average is ${directionLabel} versus the prior 7 days (${sign}${deltaKg} kg).`;
}

export function buildEngineAdaptiveInsightCards({
  adaptive = null,
  recommendations = null,
  progress = null,
} = {}) {
  const cards = [];
  const recommendation = recommendations?.primary || adaptive?.recommendation || null;
  const suggestedAdjustment = recommendations?.suggestedAdjustment || adaptive?.suggestedAdjustment || null;
  const confidence = recommendation?.confidence || adaptive?.targetAnalysis?.confidence || null;
  const weightTrend = progress?.weightTrend || adaptive?.targetAnalysis?.weightTrend || null;
  const phaseInterpretation = adaptive?.targetAnalysis?.programPhase || null;
  const phaseSentence = phaseInterpretation?.energySentence || '';

  if (recommendation?.type) {
    let description = recommendation.rationale || 'Adaptive guidance is available for the current target setup.';
    if (phaseSentence) {
      description = `${description} ${phaseSentence}`;
    }
    if (confidence?.label) {
      description = `${description} Confidence: ${String(confidence.label).replaceAll('_', ' ')}.`;
    }
    cards.push({
      id: 'adaptive-recommendation',
      title: getRecommendationTitle(recommendation.type),
      description,
      tone: getRecommendationTone(recommendation.type),
    });
  }

  if (suggestedAdjustment?.changes?.kcal) {
    cards.push({
      id: 'adaptive-suggested-adjustment',
      title: 'Suggested adjustment',
      description: `${suggestedAdjustment.reason} Suggested calories: ${suggestedAdjustment.changes.kcal} kcal.`,
      tone: 'info',
    });
  }

  if (weightTrend) {
    cards.push({
      id: 'weight-trend-readiness',
      title: weightTrend.ready ? 'Weight trend signal' : 'Weight trend not ready',
      description: buildWeightTrendDescription(weightTrend),
      tone: weightTrend.ready ? 'info' : 'neutral',
    });
  }

  return cards;
}
