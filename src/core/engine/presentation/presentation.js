export function buildPresentationModel({
  adaptive = null,
  recommendations = null,
  progress = null,
  targets = null,
} = {}) {
  return {
    smartInsights: buildEngineSmartInsightCards({
      adaptive,
      recommendations,
      progress,
      targets,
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


export function buildEngineDashboardBurnEstimate({
  physiology = null,
  target = null,
  now = new Date(),
} = {}) {
  const bmr = Number(physiology?.bmr || target?.bmr || 0);
  const tdee = Number(physiology?.tdee || target?.tdee || 0);
  const targetCalories = Number(target?.kcal || 0);
  const activeBurnPool = Math.max(tdee - bmr, 0);
  const fallbackBurnPool = Math.max(Math.round(targetCalories * 0.16), 0);
  const dailyActiveBurnEstimate = activeBurnPool > 0 ? activeBurnPool : fallbackBurnPool;
  const date = now instanceof Date && !Number.isNaN(now.getTime()) ? now : new Date();
  const minutesElapsed = date.getHours() * 60 + date.getMinutes();
  const dayProgress = Math.min(Math.max(minutesElapsed / 1440, 0), 1);

  return {
    activeBurnEstimate: Math.round(dailyActiveBurnEstimate * dayProgress),
    dailyActiveBurnEstimate: Math.round(dailyActiveBurnEstimate),
    dayProgress,
    bmr,
    tdee,
  };
}

export function buildEngineDashboardMacroSummary({
  totals = {},
  target = {},
} = {}) {
  return {
    kcal: {
      current: Number(totals?.kcal || 0),
      target: Number(target?.kcal || 0),
    },
    protein: {
      current: Number(totals?.proteinG || 0),
      target: Number(target?.proteinG || 0),
    },
    carbs: {
      current: Number(totals?.carbsG || 0),
      target: Number(target?.carbsG || 0),
    },
    fat: {
      current: Number(totals?.fatG || 0),
      target: Number(target?.fatG || 0),
    },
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
} = {}) {
  return [
    ...buildEngineTargetAlignmentInsightCards({ targets }),
    ...buildEngineAdaptiveInsightCards({
      adaptive,
      recommendations,
      progress,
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

  if (recommendation?.type) {
    let description = recommendation.rationale || 'Adaptive guidance is available for the current target setup.';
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
