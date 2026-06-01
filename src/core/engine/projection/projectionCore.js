import { formatGoalLabel, normalizeGoalValue } from '../../../domain/goals';
import { calculateCaloriesFromMacros } from '../../../domain/macros';
import { FAT_MIN_ABSOLUTE_G } from '../governance/thresholds';
import {
  getEngineAgeFromDateOfBirth,
  normalizeEngineActivityLevelValue,
  normalizeEngineProfileInput,
  normalizeEngineTargetInput,
  normalizeEngineSexValue,
} from '../normalization/normalize';
import {
  buildEngineMacroRecommendations,
  getEngineProteinFloor,
  getEngineSuggestedCaloriesFromTdee,
} from '../targets/targets';
import { computeEnginePhysiology } from '../physiology/physiology';
import { buildCorrectionMemory, getCorrectionMemoryForPattern } from '../brainKernel/correctionMemory';
import { getFirmnessBand, getProjectionConfidenceSentence, getStrategicHarmonySentence } from '../brainKernel/confidenceScoring';
import { buildProjectionTradeoffOwner } from '../brainKernel/tradeoffScoring';
import {
  DEFAULT_AGE,
  DEFAULT_HEIGHT_CM,
  DEFAULT_START_WEIGHT,
  DEFAULT_TARGET_WEIGHT,
  DEFAULT_WEEKS,
  KCAL_PER_KG,
  PROJECTION_MAX_CALORIES,
  PROJECTION_MIN_CALORIES,
} from './projectionConstants';
import {
  addDaysToIsoDate,
  capitalizeLabel,
  clampNumber,
  clampRatio,
  formatSignedNumber,
  getProteinRange,
  getWeeksUntilTargetDate,
  normalizeProjectionTodayKey,
  normalizeTargetDate,
  normalizedCaloriesForRisk,
  parseWeeksMode,
  percentToRatio,
  round,
} from './projectionUtils';



function deriveProjectionGoalFromWeights(currentWeightKg, targetWeightKg, fallback = 'maintain') {
  const current = Number(currentWeightKg);
  const target = Number(targetWeightKg);

  if (!Number.isFinite(current) || !Number.isFinite(target)) {
    return fallback || 'maintain';
  }

  const delta = target - current;
  if (Math.abs(delta) < 0.05) return 'maintain';
  return delta < 0 ? 'cut' : 'gain';
}

export function buildEngineProjectionScenarioState({
  profile = {},
  target = null,
} = {}) {
  const normalizedProfile = normalizeEngineProfileInput(profile);
  const normalizedTarget = normalizeEngineTargetInput(target);

  const sex = normalizedProfile.sex || 'male';
  const age =
    getEngineAgeFromDateOfBirth(normalizedProfile.dateOfBirth) ||
    clampNumber(normalizedProfile.age, 13, 100, DEFAULT_AGE);
  const heightCm = clampNumber(
    normalizedProfile.heightCm,
    100,
    260,
    DEFAULT_HEIGHT_CM
  );
  const currentWeightKg = clampNumber(
    normalizedProfile.currentWeightKg,
    25,
    400,
    DEFAULT_START_WEIGHT
  );
  const initialGoal = normalizedTarget?.goal || normalizedProfile.goal || 'cut';
  const targetWeightFallback =
    initialGoal === 'gain'
      ? currentWeightKg + 3
      : initialGoal === 'maintain'
      ? currentWeightKg
      : currentWeightKg - 5;

  const targetWeightKg = clampNumber(
    normalizedProfile.targetWeightKg ||
      normalizedProfile.goalWeightKg ||
      normalizedTarget?.targetWeightKg ||
      targetWeightFallback,
    25,
    400,
    targetWeightFallback
  );
  const goal = deriveProjectionGoalFromWeights(currentWeightKg, targetWeightKg, initialGoal);

  const activityLevel = normalizeEngineActivityLevelValue(
    normalizedProfile.activityLevel || 'moderate',
    'moderate'
  );

  const physiology = computeEnginePhysiology({
    sex,
    dateOfBirth: normalizedProfile.dateOfBirth || '',
    age,
    heightCm,
    currentWeightKg,
    targetWeightKg,
    activityLevel,
    goal,
  });
  const tdee = physiology.tdee || 0;
  const defaultCalories =
    normalizedTarget?.kcal ||
    getEngineSuggestedCaloriesFromTdee(tdee, goal, sex) ||
    tdee;

  const recommendedMacros = buildEngineMacroRecommendations({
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
    proteinInput: Math.round(normalizedTarget?.proteinG || recommendedMacros.proteinG),
    carbsInput: Math.round(normalizedTarget?.carbsG || recommendedMacros.carbsG),
    fatInput: Math.round(normalizedTarget?.fatG || recommendedMacros.fatG),
    consistency: 100,
    calorieBias: 0,
    advancedMode: false,
    proteinAdherence: 88,
  };
}

export function buildEngineProjectionScenarioFieldUpdate({
  previousScenario = {},
  key,
  value,
} = {}) {
  if (!key) {
    return previousScenario;
  }

  if (key === 'birthDate') {
    const computedAge = getEngineAgeFromDateOfBirth(value);

    return {
      ...previousScenario,
      birthDate: value,
      age: computedAge || previousScenario.age,
    };
  }

  return {
    ...previousScenario,
    [key]: value,
  };
}

export function buildEngineProjectionMacroModeState({
  previousScenario = {},
  nextMode,
  macroPlan = {},
} = {}) {
  if (!nextMode || nextMode === previousScenario.macroMode) {
    return previousScenario;
  }

  if (nextMode === 'percent') {
    return {
      ...previousScenario,
      macroMode: 'percent',
      proteinInput: round(macroPlan.proteinPct, 0),
      carbsInput: round(macroPlan.carbsPct, 0),
      fatInput: round(macroPlan.fatPct, 0),
    };
  }

  return {
    ...previousScenario,
    macroMode: 'grams',
    proteinInput: round(macroPlan.proteinG, 0),
    carbsInput: round(macroPlan.carbsG, 0),
    fatInput: round(macroPlan.fatG, 0),
  };
}

export function buildEngineProjectionAdaptiveScenarioState({
  previousScenario = {},
  adaptiveRecommendation = {},
  adaptiveMacroRecommendation = {},
} = {}) {
  const usePercentMode = previousScenario.macroMode === 'percent';

  return {
    ...previousScenario,
    calories: adaptiveRecommendation?.recommendedCalories ?? previousScenario.calories,
    proteinInput: usePercentMode
      ? round(adaptiveMacroRecommendation?.proteinPct, 0)
      : round(adaptiveMacroRecommendation?.proteinG, 0),
    carbsInput: usePercentMode
      ? round(adaptiveMacroRecommendation?.carbsPct, 0)
      : round(adaptiveMacroRecommendation?.carbsG, 0),
    fatInput: usePercentMode
      ? round(adaptiveMacroRecommendation?.fatPct, 0)
      : round(adaptiveMacroRecommendation?.fatG, 0),
  };
}

export function buildEngineProjectionTargetDateScenarioState({
  previousScenario = {},
  targetDatePlan = {},
} = {}) {
  if (!targetDatePlan?.requiredCalories) {
    return previousScenario;
  }

  return {
    ...previousScenario,
    calories: targetDatePlan.requiredCalories,
  };
}

export function normalizeEngineProjectionScenarioInput(input = {}) {
  const planningMode =
    input?.planningMode === 'targetDate' ? 'targetDate' : 'horizon';
  const horizonFromMode = parseWeeksMode(input?.horizonMode);
  const horizonFromDate = getWeeksUntilTargetDate(input?.targetDate);

  return {
    sex: normalizeEngineSexValue(input?.sex || 'male'),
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
    activityLevel: normalizeEngineActivityLevelValue(
      input?.activityLevel,
      'moderate'
    ),
    goal: normalizeGoalValue(input?.goal || 'cut'),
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
    consistency: percentToRatio(input?.consistency, 100),
    consistencyPercent: clampNumber(input?.consistency, 0, 100, 100),
    calorieBias: clampNumber(input?.calorieBias, -100, 100, 0),
    advancedMode: Boolean(input?.advancedMode),
    proteinAdherence: percentToRatio(input?.proteinAdherence, 88),
    proteinAdherencePercent: clampNumber(input?.proteinAdherence, 0, 100, 88),
  };
}

export function resolveEngineProjectionMacroPlan({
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

    const macroCaloriesFromGrams = calculateCaloriesFromMacros({
      proteinG,
      carbsG,
      fatG,
    });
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
  const macroCalories = Math.round(
    calculateCaloriesFromMacros({
      proteinG,
      carbsG,
      fatG,
    })
  );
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


export function getEngineProjectionTimelineLabel({ goal, requiredWeeklyChange }) {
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


export function buildEngineProjectionReportViewModel({
  scenario = {},
  referenceMetrics = {},
  macroPlan = {},
  metrics = {},
  plateau = {},
  insights = [],
  sensitivities = [],
} = {}) {
  const displaySensitivities = sensitivities.map((item) => {
    if (
      item?.id === 'plus-10-consistency' &&
      Number(scenario?.consistency) >= 100
    ) {
      return {
        ...item,
        impact: 'already maxed in this scenario',
        detail:
          'Consistency is already at 100%, so the stronger levers are calories, bias, or target pacing.',
      };
    }

    if (
      item?.id === 'plus-10-protein-adherence' &&
      Number(scenario?.proteinAdherence) >= 100
    ) {
      return {
        ...item,
        impact: 'already maxed in this scenario',
        detail:
          'Protein adherence is already at 100%, so plan quality now depends more on total calories and execution consistency.',
      };
    }

    return item;
  });

  const nextReasons = [...(plateau?.reasons || [])];
  let nextLabel = plateau?.label || 'Not likely yet';

  if (
    Number(scenario?.consistency) >= 95 &&
    Number(scenario?.proteinAdherence) >= 95 &&
    macroPlan?.proteinAdequacyLabel !== 'low'
  ) {
    nextLabel =
      nextLabel === 'High plateau risk' ? 'Moderate risk' : 'Not likely yet';

    if (!nextReasons.length) {
      nextReasons.push(
        'Execution quality is very strong, so plateau risk is being driven more by calories and adaptation than by behaviour.'
      );
    }
  }

  if (Number(scenario?.proteinAdherence) < 75) {
    nextReasons.unshift(
      'Protein adherence is low enough to weaken recovery and lean-mass retention even if scale weight keeps moving.'
    );
  }

  const displayPlateau = {
    ...plateau,
    label: nextLabel,
    reasons: Array.from(new Set(nextReasons)),
  };

  const consistencySensitivity = displaySensitivities.find(
    (item) => item?.id === 'plus-10-consistency'
  );
  const proteinSensitivity = displaySensitivities.find(
    (item) => item?.id === 'plus-10-protein-adherence'
  );
  const biasSensitivity = displaySensitivities.find(
    (item) => item?.id === 'bias-correction'
  );

  const displayInsights = insights.map((item) => {
    if (item?.title !== 'Trade-off') {
      return item;
    }

    if (
      Number(scenario?.consistency) >= 100 &&
      Number(scenario?.proteinAdherence) >= 100
    ) {
      return {
        ...item,
        body: `${
          biasSensitivity?.label || 'Bias correction'
        } now matters more because execution quality is already near max.`,
      };
    }

    if (Number(scenario?.consistency) <= Number(scenario?.proteinAdherence)) {
      return {
        ...item,
        body: `${consistencySensitivity?.label || '+10% consistency'} ${String(
          consistencySensitivity?.impact ||
            'changes the projection meaningfully'
        ).toLowerCase()}. In many cases, better execution beats a harsher calorie target.`,
      };
    }

    return {
      ...item,
      body: `${proteinSensitivity?.label || '+10% protein adherence'} ${String(
        proteinSensitivity?.impact || 'changes plan quality meaningfully'
      ).toLowerCase()}. When scale speed is close, protein execution often improves plan quality more than pushing calories lower.`,
    };
  });

  return {
    displaySensitivities,
    displayPlateau,
    displayInsights,
    methodology: buildEngineProjectionMethodologyItems({
      scenario,
      referenceMetrics,
      macroPlan,
      metrics,
    }),
  };
}


function buildEngineProjectionMethodologyItems({
  scenario = {},
  referenceMetrics = {},
  macroPlan = {},
  metrics = {},
} = {}) {
  const tdee = Math.round(Number(referenceMetrics?.tdee || 0));
  const calories = Math.round(Number(metrics?.averageAdaptiveIntake || scenario?.calories || 0));
  const balance = Number(metrics?.averageDailyBalance ?? (calories - tdee));
  const weeklyChange = Number(metrics?.expectedWeeklyChange || 0);
  const horizonWeeks = Number(referenceMetrics?.horizonWeeks || scenario?.horizonWeeks || 0);
  const planType = formatGoalLabel(scenario?.goal) || 'Plan';
  const balanceLabel = Math.abs(balance) < 5
    ? 'near maintenance'
    : balance < 0
      ? `${Math.abs(balance)} kcal below TDEE`
      : `${balance} kcal above TDEE`;
  const weightDirection = Math.abs(weeklyChange) < 0.01
    ? 'roughly stable weight'
    : weeklyChange < 0
      ? `${Math.abs(round(weeklyChange, 2))} kg/week average loss`
      : `${round(weeklyChange, 2)} kg/week average gain`;

  return [
    {
      title: 'Starting point',
      body: `The path starts at ${referenceMetrics?.currentWeightKg ?? '—'} kg and compares it with a ${referenceMetrics?.targetWeightKg ?? '—'} kg target. Your profile gives the model an estimated ${tdee || '—'} kcal TDEE to work from.`,
    },
    {
      title: 'Adaptive intake path',
      body: `The weekly path recalculates intake as projected TDEE changes. The average adaptive intake is about ${calories || '—'} kcal/day, with an average balance that is ${balanceLabel}.`,
    },
    {
      title: 'Execution settings',
      body: `Consistency (${Math.round(Number(scenario?.consistency || 0))}%), calorie bias (${formatSignedNumber(Number(scenario?.calorieBias || 0))}%), and protein adherence (${Math.round(Number(scenario?.proteinAdherence || 0))}%) shape how cleanly the adaptive path is likely to translate into scale movement.`,
    },
    {
      title: 'Path comparison',
      body: `Baseline follows the entered setup without adaptive correction. Sustainable applies a safer target-focused adjustment. Adaptive is the strongest practical route toward the selected target within the chosen horizon.`,
    },
    {
      title: 'Macro support',
      body: `Protein is ${macroPlan?.proteinPerKg ?? '—'} g/kg with a ${String(macroPlan?.proteinAdequacyLabel || 'baseline')} support signal. At this setup, the average weight trend is ${weightDirection}.`,
    },
  ];
}

export function buildEngineProjectionReportDocumentModel({
  scenario = {},
  referenceMetrics = {},
  macroPlan = {},
  metrics = {},
  adaptiveRecommendation = {},
  plateau = {},
  targetDatePlan = null,
  sensitivities = [],
  insights = [],
  checkpoints = [],
} = {}) {
  const reportViewModel = buildEngineProjectionReportViewModel({
    scenario,
    referenceMetrics,
    macroPlan,
    metrics,
    plateau,
    insights,
    sensitivities,
  });

  return {
    title: 'fitmacros Projection Report',
    planLabel: formatGoalLabel(scenario?.goal) || 'Plan',
    planningMeta:
      scenario?.planningMode === 'targetDate'
        ? {
            type: 'targetDate',
            value: scenario?.targetDate || '',
          }
        : {
            type: 'horizon',
            value: `${Number(referenceMetrics?.horizonWeeks || 0)} week horizon`,
          },
    metrics: {
      averageAdaptiveIntake: metrics?.averageAdaptiveIntake ?? null,
      averageDailyBalance: metrics?.averageDailyBalance ?? null,
    },
    summaryTiles: [
      {
        label: 'TDEE',
        value: `${Math.round(Number(referenceMetrics?.tdee || 0))} kcal`,
      },
      {
        label: 'Balance',
        value: `${formatSignedNumber(metrics?.averageDailyBalance ?? ((scenario?.calories || 0) - (referenceMetrics?.tdee || 0)))} kcal`,
      },
      {
        label: 'Weight',
        value: `${formatSignedNumber(metrics?.expectedWeeklyChange)} kg/wk`,
      },
      {
        label: 'Start Weight',
        value: `${referenceMetrics?.currentWeightKg} kg`,
      },
      {
        label: 'Target Weight',
        value: `${referenceMetrics?.targetWeightKg} kg`,
      },
      {
        label: 'Projected',
        value: `${metrics?.projectedWeightAtHorizon} kg`,
      },
    ],
    methodology: buildEngineProjectionMethodologyItems({
      scenario,
      referenceMetrics,
      macroPlan,
      metrics,
    }),
    referenceTiles: [
      {
        label: 'Current → target',
        value: `${referenceMetrics?.currentWeightKg} kg → ${referenceMetrics?.targetWeightKg} kg`,
      },
      {
        label: 'BMR / TDEE',
        value: `${referenceMetrics?.bmr} / ${referenceMetrics?.tdee} kcal`,
      },
      {
        label: 'Adaptive intake',
        value: `${metrics?.averageAdaptiveIntake ?? scenario?.calories} kcal avg`,
      },
      {
        label: 'Protein / carbs / fat',
        value: `${macroPlan?.proteinG} g / ${macroPlan?.carbsG} g / ${macroPlan?.fatG} g`,
      },
      {
        label: 'Consistency',
        value: `${Math.round(Number(scenario?.consistency || 0))}%`,
      },
      {
        label: 'Protein adherence',
        value: `${Math.round(Number(scenario?.proteinAdherence || 0))}%`,
      },
    ],
    coachInsights: reportViewModel.displayInsights,
    sensitivities: reportViewModel.displaySensitivities,
    feasibility: {
      plateau: reportViewModel.displayPlateau,
      targetDatePlan,
      adaptiveRecommendation: {
        recommendedCalories: adaptiveRecommendation?.recommendedCalories,
        macroAdjustmentSummary: adaptiveRecommendation?.macroAdjustmentSummary || '',
      },
    },
    checkpoints: checkpoints.map((point) => ({
      label: point?.label,
      weight: point?.weight,
      weeklyChange: formatSignedNumber(point?.weeklyChange),
      tdee: point?.tdee,
      adaptiveIntake: point?.adaptiveIntake ?? point?.effectiveIntake,
      effectiveIntake: point?.effectiveIntake,
      dailyBalance: point?.dailyBalance,
      distanceFromGoal: point?.distanceFromGoal,
    })),
  };
}

export function buildEngineProjectionMacroAdjustmentSummary({
  macroPlan,
  suggestedMacros,
}) {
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



export function buildEngineProjectionCoreResult({
  inputs,
  bmr,
  tdee,
  realisticTrack,
  adaptiveRecommendation,
  plateau,
  targetDatePlan,
}) {
  const distanceFromGoal = round(
    Math.abs((realisticTrack?.projectedWeight ?? 0) - (inputs?.targetWeightKg ?? 0)),
    1
  );

  return {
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
    metrics: {
      expectedWeeklyChange: realisticTrack.averageWeeklyChange,
      projectedWeightAtHorizon: realisticTrack.projectedWeight,
      distanceFromGoal,
      adaptiveCalories: realisticTrack.points?.[1]?.adaptiveIntake ?? adaptiveRecommendation.recommendedCalories,
      averageAdaptiveIntake: getAveragePointValue(realisticTrack.points, 'adaptiveIntake'),
      averageDailyBalance: getAveragePointValue(realisticTrack.points, 'dailyBalance'),
      plateauRisk: plateau.label,
      projectedWeeksToGoal: realisticTrack.weeksToGoal,
      targetLikelyReached: realisticTrack.goalLikelyReached,
      requiredCaloriesForTargetDate: targetDatePlan?.requiredCalories ?? null,
      targetDateRealism: targetDatePlan?.realismLabel ?? null,
    },
  };
}


function getAveragePointValue(points = [], key) {
  const values = (Array.isArray(points) ? points : [])
    .filter((point) => Number(point?.week || 0) > 0)
    .map((point) => Number(point?.[key]))
    .filter((value) => Number.isFinite(value));

  if (!values.length) return null;
  return Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
}

export function buildEngineProjectionInsights({
  inputs,
  macroPlan,
  realisticTrack,
  plateau,
  adaptiveRecommendation,
  targetDatePlan,
  sensitivities = [],
  historyDays = [],
}) {
  const insights = [];
  const activeTarget = { kcal: inputs.calories, proteinG: macroPlan.proteinG, carbsG: macroPlan.carbsG, fatG: macroPlan.fatG, goal: inputs.goal };
  const correctionMemoryMap = buildCorrectionMemory({ loggedDays: historyDays, activeTarget });
  const correctionMemory = getCorrectionMemoryForPattern(correctionMemoryMap, 'protein-carb-crowding')
    || getCorrectionMemoryForPattern(correctionMemoryMap, 'fat-carb-crowding')
    || getCorrectionMemoryForPattern(correctionMemoryMap, 'weekend-break');

  insights.push({
    title: 'Scenario read',
    tone: 'default',
    body: getEngineProjectionScenarioRead({
      goal: inputs.goal,
      weeklyChange: realisticTrack.averageWeeklyChange,
      consistency: realisticTrack.effectiveConsistency,
      calorieBias: inputs.calorieBias,
      proteinAdherence: inputs.proteinAdherence,
    }),
  });

  const ownerCards = [];

  const projectionOutlookParts = [];
  let projectionOutlookTone = 'default';

  if (
    inputs.planningMode === 'targetDate' &&
    targetDatePlan?.requiredCalories
  ) {
    projectionOutlookParts.push(
      `To target ${inputs.targetWeightKg} kg by ${inputs.targetDate}, the simulator estimates about ${targetDatePlan.requiredCalories} kcal/day. ${targetDatePlan.detail}`
    );
    if (
      targetDatePlan.realismLabel === 'Aggressive' ||
      targetDatePlan.realismLabel === 'Very aggressive'
    ) {
      projectionOutlookTone = 'warning';
    }
  }

  const averageAdaptiveIntake = getAveragePointValue(realisticTrack.points, 'adaptiveIntake');
  const averageDailyBalance = getAveragePointValue(realisticTrack.points, 'dailyBalance');
  const balanceText = Number.isFinite(Number(averageDailyBalance))
    ? `${formatSignedNumber(averageDailyBalance)} kcal/day average balance`
    : 'an adaptive energy balance';

  if (!realisticTrack.goalLikelyReached) {
    projectionOutlookParts.push(
      `The adaptive weekly path gets the projection within about ${adaptiveRecommendation.projectedMissKg} kg of the target over ${inputs.horizonWeeks} weeks. The remaining gap suggests the selected timeline is tight unless the horizon is extended or the plan becomes more aggressive.`
    );
    projectionOutlookTone = 'warning';
  } else if (realisticTrack.weeksToGoal !== null) {
    projectionOutlookParts.push(
      `The adaptive weekly path is likely to reach the target in about ${realisticTrack.weeksToGoal} weeks if execution stays close to this scenario.`
    );
    if (projectionOutlookTone !== 'warning') {
      projectionOutlookTone = 'success';
    }
  }

  if (averageAdaptiveIntake) {
    projectionOutlookParts.push(
      `Average adaptive intake is about ${averageAdaptiveIntake} kcal/day with ${balanceText}, recalculated as projected TDEE changes.`
    );
  }

  if (projectionOutlookParts.length) {
    const firmnessBand = getFirmnessBand({ correctionMemory });
    const confidenceSentence = getProjectionConfidenceSentence({ firmnessBand, correctionMemory });
    const harmonySentence = getStrategicHarmonySentence({ firmnessBand, strategy: projectionOutlookTone === 'warning' ? 'fragile' : 'preferred' });
    ownerCards.push({
      title: 'Projection outlook',
      tone: projectionOutlookTone,
      body: `${projectionOutlookParts.join(' ')}${correctionMemory?.note ? ` ${correctionMemory.note}` : ''}${confidenceSentence ? ` ${confidenceSentence}` : ''}${harmonySentence ? ` ${harmonySentence}` : ''}`,
      rank: 100,
    });
  }

  const macroSupportParts = [];
  let macroSupportTone = 'success';

  if (macroPlan.proteinAdequacyScore < 0.75) {
    macroSupportParts.push(
      `Protein is below the preferred range for this goal at ${macroPlan.proteinPerKg} g/kg. ${adaptiveRecommendation.macroAdjustmentSummary}`
    );
    macroSupportTone = 'warning';
  } else {
    macroSupportParts.push(
      `Protein is in a workable range at ${macroPlan.proteinPerKg} g/kg, which supports better plan quality and lean-mass retention.`
    );
  }

  if (macroPlan.fatLowRisk) {
    macroSupportParts.push(
      `Fat is running low at ${macroPlan.fatG} g/day (${macroPlan.fatPct}% of macro calories). This can make the plan harder to sustain and is not ideal hormonally.`
    );
    macroSupportTone = 'warning';
  }

  if (macroPlan.carbLowRisk) {
    macroSupportParts.push(
      `Carbs are relatively low at ${macroPlan.carbsPerKg} g/kg. That can reduce training performance and make the plan feel flatter than the scale trend suggests.`
    );
    macroSupportTone = 'warning';
  }

  if (macroSupportParts.length) {
    ownerCards.push({
      title: 'Macro support',
      tone: macroSupportTone,
      body: macroSupportParts.join(' '),
      rank: macroSupportTone === 'warning' ? 90 : 70,
    });
  }

  const tradeoffFirmnessBand = getFirmnessBand({ correctionMemory });
  const tradeoffOwner = buildProjectionTradeoffOwner({
    plateau,
    sensitivities,
    harmonySentence: getStrategicHarmonySentence({
      firmnessBand: tradeoffFirmnessBand,
      strategy: plateau.label === 'High plateau risk' ? 'fragile' : 'preferred',
    }),
  });
  ownerCards.push(tradeoffOwner);

  ownerCards
    .sort((left, right) => right.rank - left.rank)
    .forEach(({ title, tone, body }) => {
      insights.push({ title, tone, body });
    });

  return insights.slice(0, 4);
}

export function buildEngineProjectionChartPayload({
  realisticTrack,
  bestCaseTrack,
  worstCaseTrack,
  targetWeightKg,
}) {
  const points = realisticTrack.points.map((point, index) => {
    const adaptiveWeight = point.weight;
    const sustainableWeight = bestCaseTrack.points[index]?.weight ?? point.weight;
    const baselineWeight = worstCaseTrack.points[index]?.weight ?? point.weight;

    return {
      week: point.week,
      label: point.label,
      adaptiveWeight,
      sustainableWeight,
      baselineWeight,
      realisticWeight: adaptiveWeight,
      bestWeight: sustainableWeight,
      worstWeight: baselineWeight,
      targetWeight: targetWeightKg,
      adaptationPct: point.adaptationPct,
    };
  });

  const weights = points.flatMap((point) => [
    point.adaptiveWeight,
    point.sustainableWeight,
    point.baselineWeight,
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


export function buildEngineProjectionGuidanceInput({
  scenario = {},
  savedProfile = {},
  todayKey = null,
  historyDays = [],
} = {}) {
  const normalizedTodayKey = normalizeProjectionTodayKey(todayKey);
  const normalizedScenario = normalizeEngineProjectionScenarioInput({
    sex: scenario?.sex || savedProfile?.sex || 'male',
    age:
      getEngineAgeFromDateOfBirth(scenario?.birthDate || savedProfile?.dateOfBirth) ||
      savedProfile?.age,
    heightCm: scenario?.heightCm ?? savedProfile?.heightCm,
    currentWeightKg:
      scenario?.currentWeightKg ??
      savedProfile?.currentWeightKg ??
      savedProfile?.weightKg,
    targetWeightKg:
      scenario?.targetWeightKg ??
      savedProfile?.targetWeightKg ??
      savedProfile?.goalWeightKg ??
      savedProfile?.currentWeightKg ??
      savedProfile?.weightKg,
    activityLevel: scenario?.activityLevel || savedProfile?.activityLevel || 'moderate',
    goal: scenario?.goal || savedProfile?.goal || 'maintain',
    calories: scenario?.calories,
    macroMode: scenario?.macroMode,
    proteinInput: scenario?.proteinInput,
    carbsInput: scenario?.carbsInput,
    fatInput: scenario?.fatInput,
  });

  const profile = {
    ...savedProfile,
    dateOfBirth: scenario?.birthDate || savedProfile?.dateOfBirth || '',
    sex: normalizedScenario.sex,
    heightCm: round(normalizedScenario.heightCm, 0),
    currentWeightKg: round(normalizedScenario.currentWeightKg, 1),
    targetWeightKg: round(normalizedScenario.targetWeightKg, 1),
    activityLevel: normalizedScenario.activityLevel,
    goal: normalizedScenario.goal,
  };

  const activeTarget = {
    goal: normalizedScenario.goal,
    kcal: Math.max(round(normalizedScenario.calories, 0), 0),
    proteinG: 0,
    carbsG: 0,
    fatG: 0,
    source: 'projection_scenario',
    effectiveDate: normalizedTodayKey,
  };

  if (normalizedScenario.macroMode === 'percent') {
    activeTarget.proteinG = Math.max(
      round((activeTarget.kcal * normalizedScenario.proteinInput) / 100 / 4, 0),
      0
    );
    activeTarget.carbsG = Math.max(
      round((activeTarget.kcal * normalizedScenario.carbsInput) / 100 / 4, 0),
      0
    );
    activeTarget.fatG = Math.max(
      round((activeTarget.kcal * normalizedScenario.fatInput) / 100 / 9, 0),
      0
    );
  } else {
    activeTarget.proteinG = Math.max(round(normalizedScenario.proteinInput, 0), 0);
    activeTarget.carbsG = Math.max(round(normalizedScenario.carbsInput, 0), 0);
    activeTarget.fatG = Math.max(round(normalizedScenario.fatInput, 0), 0);
  }

  return {
    profile,
    activeTarget,
    dateRange: {
      startDate: normalizedTodayKey,
      endDate: normalizedTodayKey,
    },
    todayKey: normalizedTodayKey,
    dailyLogs: Array.isArray(historyDays) ? historyDays : [],
    weightHistory: [],
  };
}

export function buildEngineProjectionAppliedMacroPlan({
  goal,
  calories,
  currentWeightKg,
  suggestedMacros = {},
}) {
  const normalizedGoal = normalizeGoalValue(goal || 'maintain');
  const normalizedCalories = clampNumber(calories, 0, 8000, 0);
  const proteinFloorGrams = getEngineProteinFloor(
    normalizedGoal,
    currentWeightKg
  );
  const prioritisedProteinG = Math.max(
    Number(suggestedMacros?.proteinG || 0),
    proteinFloorGrams
  );
  const preservedFatG = Math.max(
    Number(suggestedMacros?.fatG || 0),
    FAT_MIN_ABSOLUTE_G
  );
  const remainingCalories = Math.max(
    normalizedCalories - prioritisedProteinG * 4 - preservedFatG * 9,
    0
  );
  const carbsG = round(remainingCalories / 4, 0);

  return {
    proteinG: round(prioritisedProteinG, 0),
    carbsG,
    fatG: round(preservedFatG, 0),
    proteinPct:
      normalizedCalories > 0
        ? round((prioritisedProteinG * 4 * 100) / normalizedCalories, 1)
        : 0,
    carbsPct:
      normalizedCalories > 0
        ? round((carbsG * 4 * 100) / normalizedCalories, 1)
        : 0,
    fatPct:
      normalizedCalories > 0
        ? round((preservedFatG * 9 * 100) / normalizedCalories, 1)
        : 0,
  };
}

export function buildEngineProjectionAdaptiveRecommendation({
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

  const dailyGapNeeded = (signedWeeklyChange * 7700) / 7;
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

  const suggestedMacros = buildEngineMacroRecommendations({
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
    timelineLabel: getEngineProjectionTimelineLabel({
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
    macroAdjustmentSummary: buildEngineProjectionMacroAdjustmentSummary({
      macroPlan,
      suggestedMacros,
    }),
  };
}

export function getEngineProjectionScenarioRead({
  goal,
  weeklyChange,
  consistency,
  calorieBias,
  proteinAdherence,
}) {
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
  const proteinAdherenceRatio = Number.isFinite(Number(proteinAdherence))
    ? Number(proteinAdherence)
    : 0.88;
  const proteinAdherenceText =
    proteinAdherenceRatio >= 0.9
      ? 'Protein execution is supportive.'
      : proteinAdherenceRatio >= 0.75
      ? 'Protein execution is workable but still worth watching.'
      : 'Protein execution is a weak point and can reduce recovery quality.';

  if (goal === 'maintain') {
    return `This looks like a maintenance path with ${consistencyText} ${biasText}. The setup is mostly about keeping intake steady and watching for drift rather than chasing speed. ${proteinAdherenceText}`;
  }

  if (goal === 'cut') {
    if (magnitude < 0.2) {
      return `This is a light cut with ${consistencyText} ${biasText}. It should feel manageable, but the scale may move slowly enough that patience matters. ${proteinAdherenceText}`;
    }

    if (magnitude < 0.5) {
      return `This is a balanced cut with ${consistencyText} ${biasText}. It gives the plan enough pressure to move while still leaving room for recovery. ${proteinAdherenceText}`;
    }

    return `This is an aggressive cut with ${consistencyText} ${biasText}. It can move quickly, but the margin for low recovery or missed days is smaller. ${proteinAdherenceText}`;
  }

  if (magnitude < 0.15) {
    return `This is a lean-gain path with ${consistencyText} ${biasText}. It favours control and cleaner weight gain over speed. ${proteinAdherenceText}`;
  }

  if (magnitude < 0.3) {
    return `This is a controlled gain with ${consistencyText} ${biasText}. It is assertive enough to progress without pushing the surplus too hard. ${proteinAdherenceText}`;
  }

  return `This is a fast gain path with ${consistencyText} ${biasText}. It may reach the scale target sooner, but the risk of gaining faster than intended is higher. ${proteinAdherenceText}`;
}

export function describeEngineProjectionTimelineImpact({ base, variant }) {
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

export function getEngineProjectionTargetDateRealism({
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

export function buildEngineProjectionTargetDateDetail({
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

export function solveEngineProjectionTargetDatePlan({
  inputs,
  baseTdee,
  macroPlan,
  trackBuilder,
}) {
  const availableWeeks = inputs?.horizonWeeks;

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

  if (typeof trackBuilder !== 'function') {
    return {
      requiredCalories: null,
      realismLabel: 'Unknown',
      gapFromGoalKg: null,
      weeksAvailable: availableWeeks,
      detail: 'Target-date analysis requires a projection track builder.',
      requiredTrack: null,
    };
  }

  let low = PROJECTION_MIN_CALORIES;
  let high = PROJECTION_MAX_CALORIES;
  let bestCalories = inputs.calories;
  let bestTrack = null;
  let smallestGap = Number.POSITIVE_INFINITY;

  for (let index = 0; index < 26; index += 1) {
    const mid = Math.round((low + high) / 2);

    const trialTrack = trackBuilder({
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
    } else if (projectedWeight > targetWeight) {
      high = mid;
    } else {
      low = mid;
    }
  }

  const realismLabel = getEngineProjectionTargetDateRealism({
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
    detail: buildEngineProjectionTargetDateDetail({
      goal: inputs.goal,
      requiredCalories: bestCalories,
      gapFromGoalKg: smallestGap,
      realismLabel,
    }),
    requiredTrack: bestTrack,
  };
}

export function evaluateEngineProjectionPlateauRisk({
  inputs,
  track,
  macroPlan,
}) {
  const reasons = [];
  let score = 0;

  const effectiveGap = Math.abs(track?.endingDailyGap || 0);

  if (inputs.goal !== 'maintain' && effectiveGap < 200) {
    reasons.push(
      'Effective calorie gap is too small to create strong momentum.'
    );
    score += 2;
  }

  if ((track?.effectiveConsistency || 0) < 0.76) {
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

  if ((track?.endingAdaptationPct || 0) >= 4.5) {
    reasons.push('Adaptive metabolism is likely to reduce momentum over time.');
    score += 1;
  }

  if ((macroPlan?.proteinAdequacyScore || 0) < 0.75 && inputs.goal === 'cut') {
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

export function buildEngineProjectionSensitivityAnalysis({
  inputs,
  baseTdee,
  macroPlan,
  realisticTrack,
  trackBuilder,
}) {
  if (typeof trackBuilder !== 'function') {
    return [];
  }

  const plus100 = trackBuilder({
    ...inputs,
    baseTdee,
    macroPlan,
    calories: inputs.calories + 100,
    consistencyShift: 0,
    biasShift: 0,
    proteinAdherenceShift: 0,
    adaptationMultiplier: 1,
  });

  const minus100 = trackBuilder({
    ...inputs,
    baseTdee,
    macroPlan,
    calories: Math.max(800, inputs.calories - 100),
    consistencyShift: 0,
    biasShift: 0,
    proteinAdherenceShift: 0,
    adaptationMultiplier: 1,
  });

  const plusConsistency = trackBuilder({
    ...inputs,
    baseTdee,
    macroPlan,
    consistency: Math.min(1, inputs.consistency + 0.1),
    consistencyShift: 0,
    biasShift: 0,
    proteinAdherenceShift: 0,
    adaptationMultiplier: 0.95,
  });

  const improveBias = trackBuilder({
    ...inputs,
    baseTdee,
    macroPlan,
    calorieBias: clampNumber(
      inputs.goal === 'cut'
        ? inputs.calorieBias - 5
        : inputs.goal === 'gain'
        ? inputs.calorieBias + 5
        : 0,
      -100,
      100,
      0
    ),
    consistencyShift: 0,
    biasShift: 0,
    proteinAdherenceShift: 0,
    adaptationMultiplier: 1,
  });

  const plusProteinAdherence = trackBuilder({
    ...inputs,
    baseTdee,
    macroPlan,
    proteinAdherence: Math.min(1, inputs.proteinAdherence + 0.1),
    consistencyShift: 0,
    biasShift: 0,
    proteinAdherenceShift: 0,
    adaptationMultiplier: 0.98,
  });

  return [
    {
      id: 'plus-100',
      label: '+100 kcal',
      impact: describeEngineProjectionTimelineImpact({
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
      impact: describeEngineProjectionTimelineImpact({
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
      impact: describeEngineProjectionTimelineImpact({
        base: realisticTrack,
        variant: plusConsistency,
      }),
      detail:
        'Often improves outcomes more safely than forcing a harsher intake.',
    },
    {
      id: 'plus-10-protein-adherence',
      label: '+10% protein adherence',
      impact: describeEngineProjectionTimelineImpact({
        base: realisticTrack,
        variant: plusProteinAdherence,
      }),
      detail:
        'Improves the quality of the projection by supporting recovery, lean-mass retention, and scale reliability.',
    },
    {
      id: 'bias-correction',
      label:
        inputs.goal === 'cut'
          ? 'Reduce overeating bias'
          : inputs.goal === 'gain'
          ? 'Reduce under-eating bias'
          : 'Neutralise bias',
      impact: describeEngineProjectionTimelineImpact({
        base: realisticTrack,
        variant: improveBias,
      }),
      detail:
        'Correcting directional bias can matter more than changing target calories.',
    },
  ];
}


export function getEngineProjectionDirectionalBiasShift(goal, mode) {
  if (goal === 'cut') {
    return mode === 'best' ? -4 : 6;
  }

  if (goal === 'gain') {
    return mode === 'best' ? 4 : -6;
  }

  return mode === 'best' ? 0 : 3;
}

export function runEngineProjectionScenarioTrack({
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
  pathMode = 'adaptive',
}) {
  const effectiveConsistency = clampRatio(
    consistency + consistencyShift,
    0,
    1
  );
  const effectiveProteinAdherence = clampRatio(
    proteinAdherence + proteinAdherenceShift,
    0,
    1
  );
  const effectiveBias = clampNumber(
    calorieBias + biasShift,
    -100,
    100,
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

    const consistencyFriction = 0.9 + effectiveConsistency * 0.1;
    const scaleEfficiency = getScaleEfficiency({
      goal,
      proteinProtection,
    });
    const adaptiveIntake = getAdaptiveWeeklyIntake({
      goal,
      calories,
      weight,
      targetWeightKg,
      currentTdee,
      week,
      horizonWeeks,
      biasRatio,
      consistencyRatio: effectiveConsistency,
      consistencyFriction,
      scaleEfficiency,
      baseTdee,
      adaptationMultiplier,
      pathMode,
    });
    const effectiveIntake = getEffectiveIntake({
      calories: adaptiveIntake,
      biasRatio,
      consistencyRatio: effectiveConsistency,
    });

    const rawDailyGap = effectiveIntake - currentTdee;
    const dailyEnergyGap = rawDailyGap * consistencyFriction;

    const weeklyChange = ((dailyEnergyGap * 7) / KCAL_PER_KG) * scaleEfficiency;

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
      adaptiveIntake: Math.round(adaptiveIntake),
      dailyBalance: Math.round(effectiveIntake - currentTdee),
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


function getAdaptiveWeeklyIntake({
  goal,
  calories,
  weight,
  targetWeightKg,
  currentTdee,
  week,
  horizonWeeks,
  biasRatio,
  consistencyRatio,
  consistencyFriction,
  scaleEfficiency,
  baseTdee,
  adaptationMultiplier = 1,
  pathMode = 'adaptive',
}) {
  const preferredCalories = clampNumber(
    calories,
    PROJECTION_MIN_CALORIES,
    PROJECTION_MAX_CALORIES,
    baseTdee || 2000
  );
  const remainingWeeks = Math.max(1, Number(horizonWeeks || 0) - Number(week || 0));
  const remainingKg = Number(targetWeightKg) - Number(weight);

  if (pathMode === 'baseline') {
    return clampNumber(
      preferredCalories,
      getPracticalMinCalories({ goal, currentTdee, baseTdee, pathMode }),
      getPracticalMaxCalories({ goal, currentTdee, baseTdee, pathMode }),
      preferredCalories
    );
  }

  if (!Number.isFinite(remainingKg) || Math.abs(remainingKg) < 0.03 || goal === 'maintain') {
    return clampNumber(
      preferredCalories,
      getPracticalMinCalories({ goal, currentTdee, baseTdee, pathMode }),
      getPracticalMaxCalories({ goal, currentTdee, baseTdee, pathMode }),
      preferredCalories
    );
  }

  const modePressure = pathMode === 'sustainable' ? 0.72 : 1;
  const scenarioPressure = clampNumber((1 + (1 - Number(adaptationMultiplier || 1)) * 0.55) * modePressure, 0.56, 1.16);
  const desiredWeeklyChange = getBoundedAdaptiveWeeklyChange({
    goal,
    currentWeightKg: Number(weight),
    requiredWeeklyChange: (remainingKg / remainingWeeks) * scenarioPressure,
  });
  const effectiveScaleEfficiency = Math.max(0.35, Number(scaleEfficiency) || 1);
  const effectiveConsistencyFriction = Math.max(0.45, Number(consistencyFriction) || 1);
  const desiredDailyEnergyGap =
    ((desiredWeeklyChange / effectiveScaleEfficiency) * KCAL_PER_KG) / 7;
  const rawDailyGap = desiredDailyEnergyGap / effectiveConsistencyFriction;
  const biasDenominator = Math.max(0.35, 1 + Number(biasRatio || 0) * Number(consistencyRatio || 0));
  const plannedIntake = (Number(currentTdee) + rawDailyGap) / biasDenominator;

  return Math.round(
    clampNumber(
      plannedIntake,
      getPracticalMinCalories({ goal, currentTdee, baseTdee, pathMode }),
      getPracticalMaxCalories({ goal, currentTdee, baseTdee, pathMode }),
      preferredCalories
    )
  );
}

function getBoundedAdaptiveWeeklyChange({ goal, currentWeightKg, requiredWeeklyChange }) {
  const weight = Math.max(1, Number(currentWeightKg) || DEFAULT_START_WEIGHT);

  if (goal === 'cut') {
    const maxLoss = Math.min(1.05, Math.max(0.28, weight * 0.012));
    return clampNumber(requiredWeeklyChange, -maxLoss, -0.03, -0.35);
  }

  if (goal === 'gain') {
    const maxGain = Math.min(0.5, Math.max(0.12, weight * 0.006));
    return clampNumber(requiredWeeklyChange, 0.03, maxGain, 0.2);
  }

  return clampNumber(requiredWeeklyChange, -0.12, 0.12, 0);
}

function getPracticalMinCalories({ goal, currentTdee, baseTdee }) {
  const tdee = Math.max(Number(currentTdee) || 0, Number(baseTdee) || 0, 1200);
  if (goal === 'cut') {
    return Math.round(Math.max(PROJECTION_MIN_CALORIES, Math.min(1800, tdee * 0.55)));
  }
  return PROJECTION_MIN_CALORIES;
}

function getPracticalMaxCalories({ goal, currentTdee, baseTdee }) {
  const tdee = Math.max(Number(currentTdee) || 0, Number(baseTdee) || 0, 2000);
  if (goal === 'gain') {
    return Math.round(Math.min(PROJECTION_MAX_CALORIES, tdee + 950));
  }
  if (goal === 'maintain') {
    return Math.round(Math.min(PROJECTION_MAX_CALORIES, tdee + 450));
  }
  return PROJECTION_MAX_CALORIES;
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

function isGoalReached({ goal, weight, targetWeightKg }) {
  if (goal === 'cut') {
    return weight <= targetWeightKg;
  }

  if (goal === 'gain') {
    return weight >= targetWeightKg;
  }

  return Math.abs(weight - targetWeightKg) <= 0.4;
}


export function buildEngineProjectionScenarioBundle({
  inputs,
  baseTdee,
  macroPlan,
}) {
  const baseline = runEngineProjectionScenarioTrack({
    ...inputs,
    baseTdee,
    macroPlan,
    consistencyShift: 0,
    biasShift: 0,
    proteinAdherenceShift: 0,
    adaptationMultiplier: 1,
    pathMode: 'baseline',
  });

  const sustainable = runEngineProjectionScenarioTrack({
    ...inputs,
    baseTdee,
    macroPlan,
    consistencyShift: 0,
    biasShift: 0,
    proteinAdherenceShift: 0.04,
    adaptationMultiplier: 1.08,
    pathMode: 'sustainable',
  });

  const adaptive = runEngineProjectionScenarioTrack({
    ...inputs,
    baseTdee,
    macroPlan,
    consistencyShift: 0,
    biasShift: 0,
    proteinAdherenceShift: 0,
    adaptationMultiplier: 1,
    pathMode: 'adaptive',
  });

  return {
    baseline,
    sustainable,
    adaptive,
    realistic: adaptive,
    best: sustainable,
    worst: baseline,
    checkpoints: adaptive.points,
  };
}


export function buildEngineProjectionDeterministicPayload(rawInput = {}) {
  const inputs = normalizeEngineProjectionScenarioInput(rawInput);

  const physiology = computeEnginePhysiology({
    sex: inputs.sex,
    dateOfBirth: '',
    age: inputs.age,
    heightCm: inputs.heightCm,
    currentWeightKg: inputs.currentWeightKg,
    targetWeightKg: inputs.targetWeightKg,
    activityLevel: inputs.activityLevel,
    goal: inputs.goal,
  });

  const bmr = physiology.bmr || 0;
  const tdee = physiology.tdee || 0;

  const macroPlan = resolveEngineProjectionMacroPlan({
    macroMode: inputs.macroMode,
    calories: inputs.calories,
    proteinInput: inputs.proteinInput,
    carbsInput: inputs.carbsInput,
    fatInput: inputs.fatInput,
    currentWeightKg: inputs.currentWeightKg,
    goal: inputs.goal,
  });

  const scenarioBundle = buildEngineProjectionScenarioBundle({
    inputs,
    baseTdee: tdee,
    macroPlan,
  });

  const realisticTrack = scenarioBundle.realistic;

  const plateau = evaluateEngineProjectionPlateauRisk({
    inputs,
    track: realisticTrack,
    macroPlan,
  });

  const adaptiveRecommendation = buildEngineProjectionAdaptiveRecommendation({
    inputs,
    baseTdee: tdee,
    realisticTrack,
    macroPlan,
  });

  const targetDatePlan =
    inputs.planningMode === 'targetDate'
      ? solveEngineProjectionTargetDatePlan({
          inputs,
          baseTdee: tdee,
          macroPlan,
          trackBuilder: runEngineProjectionScenarioTrack,
        })
      : null;

  const sensitivities = buildEngineProjectionSensitivityAnalysis({
    inputs,
    baseTdee: tdee,
    macroPlan,
    realisticTrack,
    trackBuilder: runEngineProjectionScenarioTrack,
  });

  const coreResult = buildEngineProjectionCoreResult({
    inputs,
    bmr,
    tdee,
    realisticTrack,
    adaptiveRecommendation,
    plateau,
    targetDatePlan,
  });

  return {
    inputs,
    bmr,
    tdee,
    macroPlan,
    plateau,
    adaptiveRecommendation,
    targetDatePlan,
    sensitivities,
    checkpoints: scenarioBundle.checkpoints,
    scenarios: {
      baseline: scenarioBundle.baseline,
      sustainable: scenarioBundle.sustainable,
      adaptive: scenarioBundle.adaptive,
      realistic: scenarioBundle.realistic,
      best: scenarioBundle.best,
      worst: scenarioBundle.worst,
    },
    ...coreResult,
  };
}



export function buildEngineProjectionSimulationOutput(rawInput = {}) {
  const deterministic = buildEngineProjectionDeterministicPayload(rawInput);

  const {
    inputs,
    macroPlan,
    plateau,
    adaptiveRecommendation,
    targetDatePlan,
    sensitivities,
    checkpoints,
    scenarios,
  } = deterministic;

  const realisticTrack = scenarios.realistic;
  const bestCaseTrack = scenarios.best;
  const worstCaseTrack = scenarios.worst;

  const insights = buildEngineProjectionInsights({
    inputs,
    macroPlan,
    realisticTrack,
    plateau,
    adaptiveRecommendation,
    targetDatePlan,
    sensitivities,
    historyDays: Array.isArray(rawInput.historyDays) ? rawInput.historyDays : [],
  });

  const chart = buildEngineProjectionChartPayload({
    realisticTrack,
    bestCaseTrack,
    worstCaseTrack,
    targetWeightKg: inputs.targetWeightKg,
  });

  return {
    ...deterministic,
    insights,
    chart,
    checkpoints,
    scenarios,
  };
}

export function computeProjection() {
  return null;
}
