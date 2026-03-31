import {
  getActivityMultiplier,
  getAgeFromDateOfBirth,
  normalizeActivityLevelValue,
  normalizeProfileGoalValue,
  normalizeSexValue,
} from '../../domain/profile';
import {
  buildMacroRecommendations,
  getSuggestedCaloriesFromTdee,
} from '../../domain/targets';

const KCAL_PER_KG = 7700;
const DEFAULT_START_WEIGHT = 82;
const DEFAULT_TARGET_WEIGHT = 75;
const DEFAULT_HEIGHT_CM = 175;
const DEFAULT_AGE = 30;
const DEFAULT_WEEKS = 12;

export function buildProjectionScenarioState({ profile = {}, target = null }) {
  const sex = normalizeSexValue(profile?.sex || 'male');
  const age =
    getAgeFromDateOfBirth(profile?.dateOfBirth) ||
    clampNumber(DEFAULT_AGE, 13, 100, 30);
  const heightCm = clampNumber(profile?.heightCm, 100, 260, DEFAULT_HEIGHT_CM);
  const currentWeightKg = clampNumber(
    profile?.currentWeightKg ?? profile?.weightKg,
    25,
    400,
    DEFAULT_START_WEIGHT
  );
  const goal = normalizeProfileGoalValue(
    target?.goal || profile?.goal || 'cut',
    'cut'
  );
  const targetWeightFallback =
    goal === 'gain'
      ? currentWeightKg + 3
      : goal === 'maintain'
      ? currentWeightKg
      : currentWeightKg - 5;

  const targetWeightKg = clampNumber(
    profile?.targetWeightKg ??
      profile?.goalWeightKg ??
      target?.targetWeightKg ??
      targetWeightFallback,
    25,
    400,
    targetWeightFallback
  );

  const activityLevel = normalizeActivityLevelValue(
    profile?.activityLevel || 'moderate',
    'moderate'
  );

  const bmr = calculateMifflinBmr({
    sex,
    age,
    heightCm,
    weightKg: currentWeightKg,
  });
  const tdee = calculateScenarioTdee({ bmr, activityLevel });
  const defaultCalories =
    target?.kcal || getSuggestedCaloriesFromTdee(tdee, goal) || tdee;

  const recommendedMacros = buildMacroRecommendations({
    goal,
    currentWeightKg,
    targetWeightKg,
    suggestedCalories: defaultCalories,
  });

  return {
    sex,
    age,
    heightCm: round(heightCm, 0),
    currentWeightKg: round(currentWeightKg, 1),
    targetWeightKg: round(targetWeightKg, 1),
    activityLevel,
    goal,
    planningMode: 'horizon',
    horizonMode: '12w',
    customWeeks: DEFAULT_WEEKS,
    targetDate: addDaysToIsoDate(DEFAULT_WEEKS * 7),
    calories: Math.round(defaultCalories),
    macroMode: 'grams',
    proteinInput: Math.round(target?.proteinG || recommendedMacros.proteinG),
    carbsInput: Math.round(target?.carbsG || recommendedMacros.carbsG),
    fatInput: Math.round(target?.fatG || recommendedMacros.fatG),
    consistency: 85,
    calorieBias: 0,
    advancedMode: false,
    proteinAdherence: 88,
  };
}

export function simulateNutritionScenario(rawInput = {}) {
  const inputs = normalizeScenarioInput(rawInput);

  const bmr = calculateMifflinBmr({
    sex: inputs.sex,
    age: inputs.age,
    heightCm: inputs.heightCm,
    weightKg: inputs.currentWeightKg,
  });

  const tdee = calculateScenarioTdee({
    bmr,
    activityLevel: inputs.activityLevel,
  });

  const macroPlan = resolveMacroPlan({
    macroMode: inputs.macroMode,
    calories: inputs.calories,
    proteinInput: inputs.proteinInput,
    carbsInput: inputs.carbsInput,
    fatInput: inputs.fatInput,
    currentWeightKg: inputs.currentWeightKg,
    goal: inputs.goal,
  });

  const realisticTrack = runScenarioTrack({
    ...inputs,
    baseTdee: tdee,
    macroPlan,
    consistencyShift: 0,
    biasShift: 0,
    proteinAdherenceShift: 0,
    adaptationMultiplier: 1,
  });

  const bestCaseTrack = runScenarioTrack({
    ...inputs,
    baseTdee: tdee,
    macroPlan,
    consistencyShift: 0.08,
    biasShift: getDirectionalBiasShift(inputs.goal, 'best'),
    proteinAdherenceShift: 0.08,
    adaptationMultiplier: 0.86,
  });

  const worstCaseTrack = runScenarioTrack({
    ...inputs,
    baseTdee: tdee,
    macroPlan,
    consistencyShift: -0.12,
    biasShift: getDirectionalBiasShift(inputs.goal, 'worst'),
    proteinAdherenceShift: -0.12,
    adaptationMultiplier: 1.18,
  });

  const plateau = evaluatePlateauRisk({
    inputs,
    track: realisticTrack,
    macroPlan,
  });

  const adaptiveRecommendation = buildAdaptiveRecommendation({
    inputs,
    baseTdee: tdee,
    realisticTrack,
    macroPlan,
  });

  const targetDatePlan =
    inputs.planningMode === 'targetDate'
      ? solveCaloriesForTargetDate({
          inputs,
          baseTdee: tdee,
          macroPlan,
        })
      : null;

  const sensitivities = buildSensitivityAnalysis({
    inputs,
    baseTdee: tdee,
    macroPlan,
    realisticTrack,
  });

  const insights = buildScenarioInsights({
    inputs,
    baseTdee: tdee,
    macroPlan,
    realisticTrack,
    plateau,
    adaptiveRecommendation,
    targetDatePlan,
    sensitivities,
  });

  const chart = buildChartPayload({
    realisticTrack,
    bestCaseTrack,
    worstCaseTrack,
    targetWeightKg: inputs.targetWeightKg,
  });

  const distanceFromGoal = round(
    Math.abs(realisticTrack.projectedWeight - inputs.targetWeightKg),
    1
  );

  return {
    inputs,
    referenceMetrics: {
      age: inputs.age,
      heightCm: inputs.heightCm,
      currentWeightKg: inputs.currentWeightKg,
      targetWeightKg: inputs.targetWeightKg,
      activityLevel: inputs.activityLevel,
      goal: inputs.goal,
      targetDate: inputs.targetDate,
      horizonWeeks: inputs.horizonWeeks,
      bmr,
      tdee,
    },
    macroPlan,
    metrics: {
      expectedWeeklyChange: realisticTrack.averageWeeklyChange,
      projectedWeightAtHorizon: realisticTrack.projectedWeight,
      distanceFromGoal,
      adaptiveCalories: adaptiveRecommendation.recommendedCalories,
      plateauRisk: plateau.label,
      projectedWeeksToGoal: realisticTrack.weeksToGoal,
      targetLikelyReached: realisticTrack.goalLikelyReached,
      requiredCaloriesForTargetDate: targetDatePlan?.requiredCalories ?? null,
      targetDateRealism: targetDatePlan?.realismLabel ?? null,
    },
    plateau,
    adaptiveRecommendation,
    targetDatePlan,
    sensitivities,
    insights,
    chart,
    checkpoints: realisticTrack.points,
    scenarios: {
      realistic: realisticTrack,
      best: bestCaseTrack,
      worst: worstCaseTrack,
    },
  };
}

function normalizeScenarioInput(input = {}) {
  const planningMode =
    input?.planningMode === 'targetDate' ? 'targetDate' : 'horizon';
  const horizonFromMode = parseWeeksMode(input?.horizonMode);
  const horizonFromDate = getWeeksUntilTargetDate(input?.targetDate);

  return {
    sex: normalizeSexValue(input?.sex || 'male'),
    age: clampNumber(input?.age, 13, 100, DEFAULT_AGE),
    heightCm: clampNumber(input?.heightCm, 100, 260, DEFAULT_HEIGHT_CM),
    currentWeightKg: clampNumber(
      input?.currentWeightKg,
      25,
      400,
      DEFAULT_START_WEIGHT
    ),
    targetWeightKg: clampNumber(
      input?.targetWeightKg,
      25,
      400,
      DEFAULT_TARGET_WEIGHT
    ),
    activityLevel: normalizeActivityLevelValue(
      input?.activityLevel,
      'moderate'
    ),
    goal: normalizeProfileGoalValue(input?.goal || 'cut', 'cut'),
    planningMode,
    horizonMode: input?.horizonMode || '12w',
    customWeeks: clampNumber(input?.customWeeks, 2, 52, DEFAULT_WEEKS),
    targetDate: normalizeTargetDate(input?.targetDate),
    horizonWeeks:
      planningMode === 'targetDate'
        ? horizonFromDate
        : input?.horizonMode === 'custom'
        ? clampNumber(input?.customWeeks, 2, 52, DEFAULT_WEEKS)
        : horizonFromMode,
    calories: clampNumber(input?.calories, 800, 8000, 2200),
    macroMode: input?.macroMode === 'percent' ? 'percent' : 'grams',
    proteinInput: clampNumber(input?.proteinInput, 0, 1000, 160),
    carbsInput: clampNumber(input?.carbsInput, 0, 1000, 180),
    fatInput: clampNumber(input?.fatInput, 0, 1000, 60),
    consistency: percentToRatio(input?.consistency, 85),
    consistencyPercent: clampNumber(input?.consistency, 40, 100, 85),
    calorieBias: clampNumber(input?.calorieBias, -20, 20, 0),
    advancedMode: Boolean(input?.advancedMode),
    proteinAdherence: percentToRatio(input?.proteinAdherence, 88),
    proteinAdherencePercent: clampNumber(input?.proteinAdherence, 40, 100, 88),
  };
}

function resolveMacroPlan({
  macroMode,
  calories,
  proteinInput,
  carbsInput,
  fatInput,
  currentWeightKg,
  goal,
}) {
  const normalizedCalories = clampNumber(calories, 800, 8000, 2200);

  let proteinG = 0;
  let carbsG = 0;
  let fatG = 0;
  let proteinPct = 0;
  let carbsPct = 0;
  let fatPct = 0;

  if (macroMode === 'percent') {
    proteinPct = clampNumber(proteinInput, 0, 100, 30);
    carbsPct = clampNumber(carbsInput, 0, 100, 40);
    fatPct = clampNumber(fatInput, 0, 100, 30);

    proteinG = round((normalizedCalories * (proteinPct / 100)) / 4, 1);
    carbsG = round((normalizedCalories * (carbsPct / 100)) / 4, 1);
    fatG = round((normalizedCalories * (fatPct / 100)) / 9, 1);
  } else {
    proteinG = clampNumber(proteinInput, 0, 1000, 160);
    carbsG = clampNumber(carbsInput, 0, 1000, 180);
    fatG = clampNumber(fatInput, 0, 1000, 60);

    const macroCaloriesFromGrams = proteinG * 4 + carbsG * 4 + fatG * 9;
    proteinPct =
      macroCaloriesFromGrams > 0
        ? round((proteinG * 4 * 100) / macroCaloriesFromGrams, 1)
        : 0;
    carbsPct =
      macroCaloriesFromGrams > 0
        ? round((carbsG * 4 * 100) / macroCaloriesFromGrams, 1)
        : 0;
    fatPct =
      macroCaloriesFromGrams > 0
        ? round((fatG * 9 * 100) / macroCaloriesFromGrams, 1)
        : 0;
  }

  const proteinPerKg =
    currentWeightKg > 0 ? round(proteinG / currentWeightKg, 2) : 0;
  const carbsPerKg =
    currentWeightKg > 0 ? round(carbsG / currentWeightKg, 2) : 0;
  const fatPerKg = currentWeightKg > 0 ? round(fatG / currentWeightKg, 2) : 0;
  const totalPct = round(proteinPct + carbsPct + fatPct, 1);
  const macroCalories = Math.round(proteinG * 4 + carbsG * 4 + fatG * 9);
  const macroCalorieDelta = macroCalories - normalizedCalories;

  const proteinRange = getProteinRange(goal, currentWeightKg);
  const proteinAdequacyScore =
    proteinPerKg <= 0
      ? 0
      : proteinPerKg >= proteinRange.optimalMin &&
        proteinPerKg <= proteinRange.optimalMax
      ? 1
      : proteinPerKg >= proteinRange.floor
      ? 0.82
      : proteinPerKg >= proteinRange.floor - 0.25
      ? 0.66
      : 0.45;

  const fatLowRisk =
    fatPerKg < 0.45 ||
    fatPct < 18 ||
    fatG < Math.max(35, round(currentWeightKg * 0.45, 0));
  const carbLowRisk =
    carbsPerKg < (goal === 'gain' ? 2 : goal === 'maintain' ? 1.5 : 1.35) &&
    normalizedCaloriesForRisk(normalizedCalories, currentWeightKg) < 30;
  const macroAlignmentRisk =
    macroMode === 'percent'
      ? Math.abs(totalPct - 100) > 8
      : Math.abs(macroCalorieDelta) > 100;

  return {
    mode: macroMode,
    calories: normalizedCalories,
    proteinG: round(proteinG, 1),
    carbsG: round(carbsG, 1),
    fatG: round(fatG, 1),
    proteinPct,
    carbsPct,
    fatPct,
    totalPct,
    macroCalories,
    macroCalorieDelta,
    alignmentLabel:
      Math.abs(macroCalorieDelta) <= 40
        ? 'aligned'
        : macroCalorieDelta > 0
        ? 'macro calories above target'
        : 'macro calories below target',
    proteinPerKg,
    carbsPerKg,
    fatPerKg,
    proteinRange,
    proteinAdequacyScore,
    proteinAdequacyLabel:
      proteinAdequacyScore >= 0.95
        ? 'optimal'
        : proteinAdequacyScore >= 0.75
        ? 'acceptable'
        : 'low',
    fatLowRisk,
    carbLowRisk,
    macroAlignmentRisk,
  };
}

function runScenarioTrack({
  currentWeightKg,
  targetWeightKg,
  goal,
  calories,
  consistency,
  calorieBias,
  proteinAdherence,
  horizonWeeks,
  baseTdee,
  macroPlan,
  consistencyShift = 0,
  biasShift = 0,
  proteinAdherenceShift = 0,
  adaptationMultiplier = 1,
}) {
  const effectiveConsistency = clampRatio(
    consistency + consistencyShift,
    0.4,
    1
  );
  const effectiveProteinAdherence = clampRatio(
    proteinAdherence + proteinAdherenceShift,
    0.4,
    1
  );
  const effectiveBias = clampNumber(
    calorieBias + biasShift,
    -20,
    20,
    calorieBias
  );
  const biasRatio = effectiveBias / 100;
  const proteinProtection = clampRatio(
    macroPlan.proteinAdequacyScore * 0.72 + effectiveProteinAdherence * 0.28,
    0.45,
    1.02
  );

  let weight = currentWeightKg;
  let cumulativeEnergyGap = 0;
  let currentTdee = baseTdee;
  let previousWeight = currentWeightKg;
  let reachedWeek = null;

  const points = [];

  for (let week = 0; week <= horizonWeeks; week += 1) {
    const adaptationKcal = calculateAdaptiveTdeeOffset({
      goal,
      week,
      cumulativeEnergyGap,
      startWeightKg: currentWeightKg,
      currentWeightKg: weight,
      adaptationMultiplier,
    });

    if (week > 0) {
      currentTdee = baseTdee + adaptationKcal + (weight - currentWeightKg) * 19;
    }

    const effectiveIntake = getEffectiveIntake({
      calories,
      biasRatio,
      consistencyRatio: effectiveConsistency,
    });

    const rawDailyGap = effectiveIntake - currentTdee;
    const consistencyFriction = 0.9 + effectiveConsistency * 0.1;
    const dailyEnergyGap = rawDailyGap * consistencyFriction;

    const weeklyChange =
      ((dailyEnergyGap * 7) / KCAL_PER_KG) *
      getScaleEfficiency({
        goal,
        proteinProtection,
      });

    const nextWeight = weight + weeklyChange;
    const adaptationPct =
      baseTdee > 0 ? Math.abs(baseTdee - currentTdee) / baseTdee : 0;

    points.push({
      week,
      label: week === 0 ? 'Now' : `Week ${week}`,
      weight: round(weight, 2),
      weeklyChange: round(week === 0 ? 0 : weight - previousWeight, 2),
      projectedNextChange: round(weeklyChange, 2),
      tdee: Math.round(currentTdee),
      effectiveIntake: Math.round(effectiveIntake),
      adaptationPct: round(adaptationPct * 100, 1),
      distanceFromGoal: round(Math.abs(targetWeightKg - weight), 2),
      calorieBiasPct: round(effectiveBias, 1),
    });

    if (
      week > 0 &&
      reachedWeek === null &&
      isGoalReached({
        goal,
        weight,
        targetWeightKg,
      })
    ) {
      reachedWeek = week;
    }

    cumulativeEnergyGap += dailyEnergyGap * 7;
    previousWeight = weight;
    weight = nextWeight;
  }

  const finalPoint = points[points.length - 1];
  const projectedWeight = round(finalPoint?.weight ?? weight, 2);
  const projectedChange = round(projectedWeight - currentWeightKg, 2);
  const averageWeeklyChange =
    horizonWeeks > 0 ? round(projectedChange / horizonWeeks, 2) : 0;

  return {
    points,
    projectedWeight,
    projectedChange,
    averageWeeklyChange,
    weeksToGoal: reachedWeek,
    goalLikelyReached: reachedWeek !== null && reachedWeek <= horizonWeeks,
    horizonWeeks,
    effectiveConsistency,
    effectiveProteinAdherence,
    proteinProtection,
    endingAdaptationPct: round(
      (Math.abs(baseTdee - (finalPoint?.tdee || baseTdee)) / baseTdee || 0) *
        100,
      1
    ),
    endingDailyGap: round(
      (finalPoint?.effectiveIntake || calories) -
        (finalPoint?.tdee || baseTdee),
      0
    ),
  };
}

function buildAdaptiveRecommendation({
  inputs,
  baseTdee,
  realisticTrack,
  macroPlan,
}) {
  const distanceToGoal = Math.abs(
    inputs.currentWeightKg - inputs.targetWeightKg
  );
  const horizonWeeks = inputs.horizonWeeks;
  const requiredWeeklyChange =
    horizonWeeks > 0 ? distanceToGoal / horizonWeeks : 0;

  const realisticWeeklyTarget =
    inputs.goal === 'cut'
      ? clampNumber(requiredWeeklyChange, 0.2, 0.7, 0.4)
      : inputs.goal === 'gain'
      ? clampNumber(requiredWeeklyChange, 0.08, 0.35, 0.2)
      : 0.03;

  const signedWeeklyChange =
    inputs.goal === 'cut'
      ? -realisticWeeklyTarget
      : inputs.goal === 'gain'
      ? realisticWeeklyTarget
      : 0;

  const consistencySupport = clampRatio(inputs.consistency * 0.96, 0.5, 0.98);

  const dailyGapNeeded = (signedWeeklyChange * KCAL_PER_KG) / 7;
  const plannedGapNeeded = dailyGapNeeded / consistencySupport;
  const adaptationBuffer =
    inputs.goal === 'cut' ? -55 : inputs.goal === 'gain' ? 35 : 0;

  const recommendedCalories = Math.round(
    clampNumber(
      baseTdee + plannedGapNeeded + adaptationBuffer,
      1000,
      7000,
      inputs.calories
    )
  );

  const deltaFromCurrent = recommendedCalories - inputs.calories;
  const projectedMissKg = round(
    Math.abs(realisticTrack.projectedWeight - inputs.targetWeightKg),
    1
  );

  const suggestedMacros = buildMacroRecommendations({
    goal: inputs.goal,
    currentWeightKg: inputs.currentWeightKg,
    targetWeightKg: inputs.targetWeightKg,
    suggestedCalories: recommendedCalories,
  });

  return {
    recommendedCalories,
    deltaFromCurrent,
    projectedMissKg,
    suggestedTargetAtHorizon: round(realisticTrack.projectedWeight, 1),
    timelineLabel: getTimelineLabel({
      goal: inputs.goal,
      requiredWeeklyChange,
    }),
    suggestedMacros: {
      proteinG: suggestedMacros.proteinG,
      carbsG: suggestedMacros.carbsG,
      fatG: suggestedMacros.fatG,
      proteinPct: round(
        (suggestedMacros.proteinG * 4 * 100) / recommendedCalories,
        1
      ),
      carbsPct: round(
        (suggestedMacros.carbsG * 4 * 100) / recommendedCalories,
        1
      ),
      fatPct: round((suggestedMacros.fatG * 9 * 100) / recommendedCalories, 1),
    },
    macroAdjustmentSummary: buildMacroAdjustmentSummary({
      macroPlan,
      suggestedMacros,
    }),
  };
}

function solveCaloriesForTargetDate({ inputs, baseTdee, macroPlan }) {
  const availableWeeks = inputs.horizonWeeks;

  if (!availableWeeks || availableWeeks < 1) {
    return {
      requiredCalories: null,
      realismLabel: 'Invalid date',
      gapFromGoalKg: null,
      weeksAvailable: availableWeeks,
      detail: 'Choose a target date at least one week ahead.',
      requiredTrack: null,
    };
  }

  let low = 900;
  let high = 7000;
  let bestCalories = inputs.calories;
  let bestTrack = null;
  let smallestGap = Number.POSITIVE_INFINITY;

  for (let index = 0; index < 26; index += 1) {
    const mid = Math.round((low + high) / 2);

    const trialTrack = runScenarioTrack({
      ...inputs,
      calories: mid,
      baseTdee,
      macroPlan,
      consistencyShift: 0,
      biasShift: 0,
      proteinAdherenceShift: 0,
      adaptationMultiplier: 1,
    });

    const projectedWeight = trialTrack.projectedWeight;
    const targetWeight = inputs.targetWeightKg;
    const gap = Math.abs(projectedWeight - targetWeight);

    if (gap < smallestGap) {
      smallestGap = gap;
      bestCalories = mid;
      bestTrack = trialTrack;
    }

    if (inputs.goal === 'cut') {
      if (projectedWeight > targetWeight) {
        high = mid;
      } else {
        low = mid;
      }
    } else if (inputs.goal === 'gain') {
      if (projectedWeight < targetWeight) {
        low = mid;
      } else {
        high = mid;
      }
    } else {
      if (projectedWeight > targetWeight) {
        high = mid;
      } else {
        low = mid;
      }
    }
  }

  const realismLabel = getTargetDateRealism({
    goal: inputs.goal,
    currentCalories: inputs.calories,
    requiredCalories: bestCalories,
    baseTdee,
    track: bestTrack,
  });

  return {
    requiredCalories: bestCalories,
    realismLabel,
    gapFromGoalKg: round(smallestGap, 1),
    weeksAvailable: availableWeeks,
    detail: buildTargetDateDetail({
      goal: inputs.goal,
      requiredCalories: bestCalories,
      gapFromGoalKg: smallestGap,
      realismLabel,
    }),
    requiredTrack: bestTrack,
  };
}

function evaluatePlateauRisk({ inputs, track, macroPlan }) {
  const reasons = [];
  let score = 0;

  const effectiveGap = Math.abs(track.endingDailyGap);

  if (inputs.goal !== 'maintain' && effectiveGap < 200) {
    reasons.push(
      'Effective calorie gap is too small to create strong momentum.'
    );
    score += 2;
  }

  if (track.effectiveConsistency < 0.76) {
    reasons.push(
      'Execution reliability is low enough to weaken the intended plan.'
    );
    score += 2;
  }

  if (
    (inputs.goal === 'cut' && inputs.calorieBias > 5) ||
    (inputs.goal === 'gain' && inputs.calorieBias < -5)
  ) {
    reasons.push('Your calorie bias is working against the selected goal.');
    score += 2;
  }

  if (track.endingAdaptationPct >= 4.5) {
    reasons.push('Adaptive metabolism is likely to reduce momentum over time.');
    score += 1;
  }

  if (macroPlan.proteinAdequacyScore < 0.75 && inputs.goal === 'cut') {
    reasons.push('Protein is underpowered for a cut, reducing plan quality.');
    score += 1;
  }

  const label =
    score >= 5
      ? 'High plateau risk'
      : score >= 2
      ? 'Moderate risk'
      : 'Not likely yet';

  return {
    label,
    score,
    reasons,
  };
}

function buildSensitivityAnalysis({
  inputs,
  baseTdee,
  macroPlan,
  realisticTrack,
}) {
  const plus100 = runScenarioTrack({
    ...inputs,
    baseTdee,
    macroPlan,
    calories: inputs.calories + 100,
    consistencyShift: 0,
    biasShift: 0,
    proteinAdherenceShift: 0,
    adaptationMultiplier: 1,
  });

  const minus100 = runScenarioTrack({
    ...inputs,
    baseTdee,
    macroPlan,
    calories: Math.max(800, inputs.calories - 100),
    consistencyShift: 0,
    biasShift: 0,
    proteinAdherenceShift: 0,
    adaptationMultiplier: 1,
  });

  const plusConsistency = runScenarioTrack({
    ...inputs,
    baseTdee,
    macroPlan,
    consistency: Math.min(1, inputs.consistency + 0.1),
    consistencyShift: 0,
    biasShift: 0,
    proteinAdherenceShift: 0,
    adaptationMultiplier: 0.95,
  });

  const improveBias = runScenarioTrack({
    ...inputs,
    baseTdee,
    macroPlan,
    calorieBias: clampNumber(
      inputs.goal === 'cut'
        ? inputs.calorieBias - 5
        : inputs.goal === 'gain'
        ? inputs.calorieBias + 5
        : 0,
      -20,
      20,
      0
    ),
    consistencyShift: 0,
    biasShift: 0,
    proteinAdherenceShift: 0,
    adaptationMultiplier: 1,
  });

  return [
    {
      id: 'plus-100',
      label: '+100 kcal',
      impact: describeTimelineImpact({
        base: realisticTrack,
        variant: plus100,
      }),
      detail:
        inputs.goal === 'cut'
          ? 'Usually slows a cut or increases the remaining gap.'
          : inputs.goal === 'gain'
          ? 'Usually speeds a gain, but control gets looser.'
          : 'Pushes the plan slightly above maintenance.',
    },
    {
      id: 'minus-100',
      label: '−100 kcal',
      impact: describeTimelineImpact({
        base: realisticTrack,
        variant: minus100,
      }),
      detail:
        inputs.goal === 'cut'
          ? 'Usually improves speed, but sustainability matters.'
          : inputs.goal === 'gain'
          ? 'Usually slows the rate of gain.'
          : 'Pulls the plan slightly below maintenance.',
    },
    {
      id: 'plus-10-consistency',
      label: '+10% consistency',
      impact: describeTimelineImpact({
        base: realisticTrack,
        variant: plusConsistency,
      }),
      detail:
        'Often improves outcomes more safely than forcing a harsher intake.',
    },
    {
      id: 'bias-correction',
      label:
        inputs.goal === 'cut'
          ? 'Reduce overeating bias'
          : inputs.goal === 'gain'
          ? 'Reduce under-eating bias'
          : 'Neutralise bias',
      impact: describeTimelineImpact({
        base: realisticTrack,
        variant: improveBias,
      }),
      detail:
        'Correcting directional bias can matter more than changing target calories.',
    },
  ];
}

function buildScenarioInsights({
  inputs,
  baseTdee,
  macroPlan,
  realisticTrack,
  plateau,
  adaptiveRecommendation,
  targetDatePlan,
  sensitivities,
}) {
  const insights = [];

  insights.push({
    title: 'Scenario read',
    tone: 'default',
    body: getScenarioRead({
      goal: inputs.goal,
      weeklyChange: realisticTrack.averageWeeklyChange,
      consistency: realisticTrack.effectiveConsistency,
      calorieBias: inputs.calorieBias,
    }),
  });

  if (
    inputs.planningMode === 'targetDate' &&
    targetDatePlan?.requiredCalories
  ) {
    insights.push({
      title: 'Target date',
      tone:
        targetDatePlan.realismLabel === 'Aggressive' ||
        targetDatePlan.realismLabel === 'Very aggressive'
          ? 'warning'
          : 'default',
      body: `To target ${inputs.targetWeightKg} kg by ${inputs.targetDate}, the simulator estimates about ${targetDatePlan.requiredCalories} kcal/day. ${targetDatePlan.detail}`,
    });
  }

  if (!realisticTrack.goalLikelyReached) {
    insights.push({
      title: 'Goal outlook',
      tone: 'warning',
      body: `At your current setup, you are likely to miss the target by about ${adaptiveRecommendation.projectedMissKg} kg over ${inputs.horizonWeeks} weeks.`,
    });
  } else if (realisticTrack.weeksToGoal !== null) {
    insights.push({
      title: 'Goal outlook',
      tone: 'success',
      body: `At your current setup, the target is likely reachable in about ${realisticTrack.weeksToGoal} weeks if behaviour stays close to this scenario.`,
    });
  }

  if (adaptiveRecommendation.deltaFromCurrent !== 0) {
    const deltaText =
      adaptiveRecommendation.deltaFromCurrent > 0
        ? `raise intake by ${Math.abs(
            adaptiveRecommendation.deltaFromCurrent
          )} kcal`
        : `reduce intake by ${Math.abs(
            adaptiveRecommendation.deltaFromCurrent
          )} kcal`;

    insights.push({
      title: 'Adaptive recommendation',
      tone: 'default',
      body: `For a more balanced ${adaptiveRecommendation.timelineLabel.replace(
        /-/g,
        ' '
      )} timeline, the simulator recommends ${
        adaptiveRecommendation.recommendedCalories
      } kcal/day. That means ${deltaText}.`,
    });
  }

  if (macroPlan.proteinAdequacyScore < 0.75) {
    insights.push({
      title: 'Protein quality',
      tone: 'warning',
      body: `Protein is below the preferred range for this goal at ${macroPlan.proteinPerKg} g/kg. ${adaptiveRecommendation.macroAdjustmentSummary}`,
    });
  } else {
    insights.push({
      title: 'Protein quality',
      tone: 'success',
      body: `Protein is in a workable range at ${macroPlan.proteinPerKg} g/kg, which supports better plan quality and lean-mass retention.`,
    });
  }

  if (macroPlan.fatLowRisk) {
    insights.push({
      title: 'Fat floor warning',
      tone: 'warning',
      body: `Fat is running low at ${macroPlan.fatG} g/day (${macroPlan.fatPct}% of macro calories). This can make the plan harder to sustain and is not ideal hormonally.`,
    });
  }

  if (macroPlan.carbLowRisk) {
    insights.push({
      title: 'Carb availability',
      tone: 'warning',
      body: `Carbs are relatively low at ${macroPlan.carbsPerKg} g/kg. That can reduce training performance and make the plan feel flatter than the scale trend suggests.`,
    });
  }

  insights.push({
    title: 'Plateau watch',
    tone: plateau.label === 'High plateau risk' ? 'warning' : 'default',
    body:
      plateau.reasons[0] ||
      (plateau.label === 'Not likely yet'
        ? 'No major plateau signal stands out yet inside the selected setup.'
        : `Plateau risk is ${plateau.label.toLowerCase()} in this scenario.`),
  });

  if (sensitivities[2]) {
    insights.push({
      title: 'Trade-off',
      tone: 'default',
      body: `${
        sensitivities[2].label
      } ${sensitivities[2].impact.toLowerCase()} In many cases, better execution beats an overly aggressive calorie target.`,
    });
  }

  return insights.slice(0, 7);
}

function buildChartPayload({
  realisticTrack,
  bestCaseTrack,
  worstCaseTrack,
  targetWeightKg,
}) {
  const points = realisticTrack.points.map((point, index) => ({
    week: point.week,
    label: point.label,
    realisticWeight: point.weight,
    bestWeight: bestCaseTrack.points[index]?.weight ?? point.weight,
    worstWeight: worstCaseTrack.points[index]?.weight ?? point.weight,
    targetWeight: targetWeightKg,
    adaptationPct: point.adaptationPct,
  }));

  const weights = points.flatMap((point) => [
    point.realisticWeight,
    point.bestWeight,
    point.worstWeight,
    point.targetWeight,
  ]);
  const min = Math.min(...weights);
  const max = Math.max(...weights);
  const padding = Math.max(0.8, (max - min) * 0.18);

  return {
    points,
    yMin: round(Math.floor((min - padding) * 2) / 2, 1),
    yMax: round(Math.ceil((max + padding) * 2) / 2, 1),
  };
}

function calculateMifflinBmr({ sex, age, heightCm, weightKg }) {
  if (!age || !heightCm || !weightKg) {
    return 0;
  }

  if (normalizeSexValue(sex) === 'female') {
    return Math.round(10 * weightKg + 6.25 * heightCm - 5 * age - 161);
  }

  return Math.round(10 * weightKg + 6.25 * heightCm - 5 * age + 5);
}

function calculateScenarioTdee({ bmr, activityLevel }) {
  return Math.max(Math.round(bmr * getActivityMultiplier(activityLevel)), 0);
}

function getEffectiveIntake({ calories, biasRatio, consistencyRatio }) {
  const directionalOffset = calories * biasRatio * consistencyRatio;
  return calories + directionalOffset;
}

function calculateAdaptiveTdeeOffset({
  goal,
  week,
  cumulativeEnergyGap,
  startWeightKg,
  currentWeightKg,
  adaptationMultiplier,
}) {
  const weightDelta = currentWeightKg - startWeightKg;

  if (goal === 'cut') {
    const deficit = Math.abs(Math.min(cumulativeEnergyGap, 0));
    const rawOffset = Math.min(
      180,
      deficit / 4300 + week * 3 + Math.max(0, -weightDelta) * 20
    );
    return -rawOffset * adaptationMultiplier;
  }

  if (goal === 'gain') {
    const surplus = Math.max(cumulativeEnergyGap, 0);
    const rawOffset = Math.min(
      90,
      surplus / 6500 + week * 1.5 + Math.max(0, weightDelta) * 8
    );
    return rawOffset * adaptationMultiplier;
  }

  return weightDelta * 6;
}

function getScaleEfficiency({ goal, proteinProtection }) {
  if (goal === 'maintain') {
    return 1;
  }

  if (goal === 'cut') {
    return clampRatio(0.97 + proteinProtection * 0.04, 0.95, 1.02);
  }

  return clampRatio(0.99 + proteinProtection * 0.02, 0.97, 1.02);
}

function getProteinRange(goal, currentWeightKg) {
  const referenceWeight = Math.max(Number(currentWeightKg || 0), 1);

  if (goal === 'cut') {
    return {
      floor: 1.8,
      optimalMin: 2,
      optimalMax: 2.4,
      recommendedGramsMin: round(referenceWeight * 2, 0),
      recommendedGramsMax: round(referenceWeight * 2.4, 0),
    };
  }

  if (goal === 'gain') {
    return {
      floor: 1.6,
      optimalMin: 1.8,
      optimalMax: 2.2,
      recommendedGramsMin: round(referenceWeight * 1.8, 0),
      recommendedGramsMax: round(referenceWeight * 2.2, 0),
    };
  }

  return {
    floor: 1.6,
    optimalMin: 1.7,
    optimalMax: 2,
    recommendedGramsMin: round(referenceWeight * 1.7, 0),
    recommendedGramsMax: round(referenceWeight * 2, 0),
  };
}

function getTimelineLabel({ goal, requiredWeeklyChange }) {
  if (goal === 'maintain') {
    return 'maintenance-focused';
  }

  if (goal === 'cut') {
    if (requiredWeeklyChange < 0.25) return 'gentle';
    if (requiredWeeklyChange < 0.5) return 'moderate';
    return 'aggressive';
  }

  if (requiredWeeklyChange < 0.15) return 'lean-gain';
  if (requiredWeeklyChange < 0.28) return 'controlled-gain';
  return 'aggressive-gain';
}

function buildMacroAdjustmentSummary({ macroPlan, suggestedMacros }) {
  const adjustments = [];

  if (macroPlan.proteinG < suggestedMacros.proteinG) {
    adjustments.push(
      `Move protein closer to ${suggestedMacros.proteinG} g/day`
    );
  }

  if (macroPlan.fatLowRisk) {
    adjustments.push(`Keep fat closer to ${suggestedMacros.fatG} g/day`);
  }

  if (macroPlan.carbLowRisk) {
    adjustments.push(
      `Use carbs more strategically around ${suggestedMacros.carbsG} g/day`
    );
  }

  return adjustments.length
    ? `${adjustments.join('. ')}.`
    : 'Your current macro split is close to the recommended balance.';
}

function getScenarioRead({ goal, weeklyChange, consistency, calorieBias }) {
  const magnitude = Math.abs(weeklyChange);
  const consistencyText =
    consistency >= 0.9
      ? 'strong execution'
      : consistency >= 0.78
      ? 'workable execution'
      : 'fragile execution';

  const biasText =
    calorieBias > 3
      ? 'with an overeating bias'
      : calorieBias < -3
      ? 'with an undereating bias'
      : 'with neutral intake drift';

  if (goal === 'maintain') {
    return `This reads like a maintenance scenario with ${consistencyText} ${biasText}. Weight should stay relatively steady unless behaviour drifts further.`;
  }

  if (goal === 'cut') {
    if (magnitude < 0.2) {
      return `This is a very light cut with ${consistencyText} ${biasText}. It may feel sustainable, but progress is likely to be slow.`;
    }

    if (magnitude < 0.5) {
      return `This is a moderate cut with ${consistencyText} ${biasText}. It balances speed and sustainability well.`;
    }

    return `This is an aggressive cut with ${consistencyText} ${biasText}. It can move faster, but recovery and adherence become more fragile.`;
  }

  if (magnitude < 0.15) {
    return `This is a lean gain setup with ${consistencyText} ${biasText}. It favours control over speed.`;
  }

  if (magnitude < 0.3) {
    return `This is a controlled gain setup with ${consistencyText} ${biasText}. It is assertive without being overly pushy.`;
  }

  return `This is a fast gain setup with ${consistencyText} ${biasText}. It may reach the scale target sooner, but control gets harder.`;
}

function describeTimelineImpact({ base, variant }) {
  if (base.weeksToGoal === null && variant.weeksToGoal === null) {
    const delta = round(
      Math.abs(base.projectedWeight - variant.projectedWeight),
      1
    );
    return `changes the horizon outcome by about ${delta} kg`;
  }

  if (base.weeksToGoal === null && variant.weeksToGoal !== null) {
    return `could make the goal reachable in about ${variant.weeksToGoal} weeks`;
  }

  if (base.weeksToGoal !== null && variant.weeksToGoal === null) {
    return 'likely pushes the goal outside the current setup';
  }

  const deltaWeeks = (variant.weeksToGoal || 0) - (base.weeksToGoal || 0);

  if (deltaWeeks === 0) {
    return 'barely changes the projected timeline';
  }

  if (deltaWeeks > 0) {
    return `adds about ${Math.abs(deltaWeeks)} week${
      Math.abs(deltaWeeks) === 1 ? '' : 's'
    } to goal`;
  }

  return `cuts about ${Math.abs(deltaWeeks)} week${
    Math.abs(deltaWeeks) === 1 ? '' : 's'
  } from goal`;
}

function isGoalReached({ goal, weight, targetWeightKg }) {
  if (goal === 'cut') {
    return weight <= targetWeightKg;
  }

  if (goal === 'gain') {
    return weight >= targetWeightKg;
  }

  return Math.abs(weight - targetWeightKg) <= 0.4;
}

function normalizedCaloriesForRisk(calories, currentWeightKg) {
  return currentWeightKg > 0 ? round(calories / currentWeightKg, 1) : 0;
}

function parseWeeksMode(value) {
  switch (value) {
    case '4w':
      return 4;
    case '8w':
      return 8;
    case '12w':
      return 12;
    case 'custom':
      return DEFAULT_WEEKS;
    default:
      return DEFAULT_WEEKS;
  }
}

function getDirectionalBiasShift(goal, mode) {
  if (goal === 'cut') {
    return mode === 'best' ? -4 : 6;
  }

  if (goal === 'gain') {
    return mode === 'best' ? 4 : -6;
  }

  return mode === 'best' ? 0 : 3;
}

function getWeeksUntilTargetDate(targetDate) {
  const normalized = normalizeTargetDate(targetDate);
  const today = new Date();
  const target = new Date(`${normalized}T00:00:00`);
  const diffMs = target.getTime() - today.setHours(0, 0, 0, 0);
  const weeks = Math.ceil(diffMs / (1000 * 60 * 60 * 24 * 7));
  return clampNumber(weeks, 1, 52, DEFAULT_WEEKS);
}

function normalizeTargetDate(value) {
  if (!value) {
    return addDaysToIsoDate(DEFAULT_WEEKS * 7);
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return addDaysToIsoDate(DEFAULT_WEEKS * 7);
  }

  return parsed.toISOString().slice(0, 10);
}

function addDaysToIsoDate(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

function getTargetDateRealism({
  goal,
  currentCalories,
  requiredCalories,
  baseTdee,
  track,
}) {
  if (!track) {
    return 'Unknown';
  }

  const calorieDelta = Math.abs(requiredCalories - currentCalories);

  if (goal === 'cut') {
    if (
      requiredCalories < Math.max(1200, baseTdee - 900) ||
      calorieDelta > 550
    ) {
      return 'Very aggressive';
    }
    if (requiredCalories < baseTdee - 650 || calorieDelta > 300) {
      return 'Aggressive';
    }
    return 'Realistic';
  }

  if (goal === 'gain') {
    if (requiredCalories > baseTdee + 750 || calorieDelta > 500) {
      return 'Very aggressive';
    }
    if (requiredCalories > baseTdee + 450 || calorieDelta > 250) {
      return 'Aggressive';
    }
    return 'Realistic';
  }

  return Math.abs(track.projectedWeight - track.points[0].weight) > 1.2
    ? 'Aggressive'
    : 'Realistic';
}

function buildTargetDateDetail({
  goal,
  requiredCalories,
  gapFromGoalKg,
  realismLabel,
}) {
  if (gapFromGoalKg > 0.6) {
    return `Even at about ${requiredCalories} kcal/day, the selected date still leaves a gap of roughly ${round(
      gapFromGoalKg,
      1
    )} kg.`;
  }

  if (realismLabel === 'Very aggressive') {
    return 'This deadline-driven intake is likely hard to sustain and may not be the best balance of speed and quality.';
  }

  if (realismLabel === 'Aggressive') {
    return 'This looks possible, but it asks for a tighter plan than the balanced recommendation.';
  }

  return goal === 'maintain'
    ? 'This date is workable with a fairly tight maintenance range.'
    : 'This target date looks workable without forcing an extreme intake.';
}

function percentToRatio(value, fallback = 85) {
  const normalized = Number(value);
  if (!Number.isFinite(normalized)) {
    return fallback / 100;
  }

  if (normalized <= 1) {
    return clampRatio(normalized);
  }

  return clampRatio(normalized / 100);
}

function clampRatio(value, min = 0.45, max = 1) {
  const normalized = Number(value);
  if (!Number.isFinite(normalized)) {
    return min;
  }

  return Math.min(max, Math.max(min, normalized));
}

function clampNumber(value, min, max, fallback) {
  const normalized = Number(value);
  if (!Number.isFinite(normalized)) {
    return fallback;
  }

  return Math.min(max, Math.max(min, normalized));
}

function round(value, decimals = 0) {
  const factor = 10 ** decimals;
  return Math.round(Number(value || 0) * factor) / factor;
}

// FILE: /src/features/projection/projectionEngine.js
