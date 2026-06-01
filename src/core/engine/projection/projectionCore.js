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



export const ENGINE_PROJECTION_PATHS = [
  {
    id: 'baseline',
    label: 'Baseline',
    description: 'Uses the entered calorie and macro setup without target-seeking optimization.',
    tone: 'warning',
    chartKey: 'baselineWeight',
  },
  {
    id: 'sustainable',
    label: 'Sustainable',
    description: 'Uses a safer target-focused adjustment that prioritizes recovery and lower pressure.',
    tone: 'premium',
    chartKey: 'sustainableWeight',
  },
  {
    id: 'adaptive',
    label: 'Adaptive',
    description: 'Recalculates weekly intake to get as close as practical to the selected target.',
    tone: 'success',
    chartKey: 'adaptiveWeight',
  },
];

const PROJECTION_MOVEMENT_WEIGHTS = Object.freeze({
  calorieBias: 0.4,
  activityBias: 0.25,
  execution: 0.25,
  proteinBias: 0.05,
  recoveryQuality: 0.05,
});

const PROJECTION_QUALITY_WEIGHTS = Object.freeze({
  execution: 0.3,
  recoveryQuality: 0.3,
  proteinBias: 0.2,
  calorieBias: 0.1,
  activityBias: 0.1,
});

export function getEngineProjectionRecoveryQualityLabel(value) {
  const percent = clampNumber(value, 0, 100, 70);
  if (percent < 25) return 'Poor';
  if (percent < 50) return 'Limited';
  if (percent < 75) return 'Solid';
  return 'Strong';
}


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
    activityBias: 0,
    advancedMode: false,
    proteinBias: 0,
    recoveryQuality: 70,
    // Compatibility aliases retained while the simulator migrates UI wording.
    proteinAdherence: 100,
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
    calorieBias: clampNumber(input?.calorieBias, -25, 25, 0),
    activityBias: clampNumber(input?.activityBias, -25, 25, 0),
    advancedMode: Boolean(input?.advancedMode),
    proteinBias: clampNumber(
      input?.proteinBias ?? (input?.proteinAdherence !== undefined ? Number(input.proteinAdherence) - 100 : 0),
      -25,
      25,
      0
    ),
    proteinBiasPercent: clampNumber(
      input?.proteinBias ?? (input?.proteinAdherence !== undefined ? Number(input.proteinAdherence) - 100 : 0),
      -25,
      25,
      0
    ),
    recoveryQuality: percentToRatio(input?.recoveryQuality, 70),
    recoveryQualityPercent: clampNumber(input?.recoveryQuality, 0, 100, 70),
    proteinAdherence: percentToRatio(input?.proteinAdherence, 100),
    proteinAdherencePercent: clampNumber(input?.proteinAdherence, 0, 100, 100),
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



function getScenarioProteinBiasPercent(scenario = {}) {
  if (scenario?.proteinBias !== undefined) {
    return clampNumber(scenario.proteinBias, -25, 25, 0);
  }
  if (scenario?.proteinAdherence !== undefined) {
    return clampNumber(Number(scenario.proteinAdherence) - 100, -25, 25, 0);
  }
  return 0;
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
          'Execution is already at 100%, so the stronger levers are calories, bias, or target pacing.',
      };
    }

    if (
      item?.id === 'plus-10-protein-bias' || item?.id === 'plus-10-protein-adherence' &&
      getScenarioProteinBiasPercent(scenario) >= 0
    ) {
      return {
        ...item,
        impact: 'already maxed in this scenario',
        detail:
          'Protein bias is already at 100%, so plan quality now depends more on total calories and execution consistency.',
      };
    }

    return item;
  });

  const nextReasons = [...(plateau?.reasons || [])];
  let nextLabel = plateau?.label || 'Not likely yet';

  if (
    Number(scenario?.consistency) >= 95 &&
    getScenarioProteinBiasPercent(scenario) >= -5 &&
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

  if (getScenarioProteinBiasPercent(scenario) < -10) {
    nextReasons.unshift(
      'Protein bias is low enough to weaken recovery and lean-mass retention even if scale weight keeps moving.'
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
    (item) => item?.id === 'plus-10-protein-bias' || item?.id === 'plus-10-protein-adherence'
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
      getScenarioProteinBiasPercent(scenario) >= 0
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
      body: `${proteinSensitivity?.label || '+10% protein bias'} ${String(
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
      body: `Execution (${Math.round(Number(scenario?.consistency || 0))}%), calorie bias (${formatSignedNumber(Number(scenario?.calorieBias || 0))}%), activity bias (${formatSignedNumber(Number(scenario?.activityBias || 0))}%), protein bias (${formatSignedNumber(Number(scenario?.proteinBias || 0))}%), and recovery quality (${getEngineProjectionRecoveryQualityLabel(scenario?.recoveryQuality)} · ${Math.round(Number(scenario?.recoveryQuality || 0))}%) shape how cleanly the adaptive path translates into scale movement and plan confidence.`,
    },
    {
      title: 'Scenario range',
      body: `Baseline follows the entered setup without target-seeking correction. Sustainable uses a safer target-focused adjustment. Adaptive recalculates weekly intake to get as close as practical to the selected target.`,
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
  const pathComparison = Array.isArray(metrics?.pathComparison) ? metrics.pathComparison : [];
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
      pathComparison,
    },
    pathDefinitions: ENGINE_PROJECTION_PATHS,
    pathComparison,
    coachPathRead: buildEngineProjectionCoachPathRead(pathComparison),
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
        label: 'Execution',
        value: `${Math.round(Number(scenario?.consistency || 0))}%`,
      },
      {
        label: 'Activity bias',
        value: `${formatSignedNumber(Number(scenario?.activityBias || 0))}%`,
      },
      {
        label: 'Protein bias',
        value: `${formatSignedNumber(getScenarioProteinBiasPercent(scenario))}%`,
      },
      {
        label: 'Recovery quality',
        value: `${getEngineProjectionRecoveryQualityLabel(scenario?.recoveryQuality)} · ${Math.round(Number(scenario?.recoveryQuality || 0))}%`,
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
  pathComparison = [],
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
      pathComparison,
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
      consistency: realisticTrack.effectiveExecution,
      calorieBias: inputs.calorieBias,
      proteinBias: inputs.proteinBias,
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
  baselineTrack,
  sustainableTrack,
  adaptiveTrack,
  realisticTrack,
  bestCaseTrack,
  worstCaseTrack,
  targetWeightKg,
}) {
  const baseline = baselineTrack || worstCaseTrack || realisticTrack;
  const sustainable = sustainableTrack || bestCaseTrack || realisticTrack;
  const adaptive = adaptiveTrack || realisticTrack;
  const points = adaptive.points.map((point, index) => {
    const adaptiveWeight = point.weight;
    const sustainableWeight = sustainable.points[index]?.weight ?? adaptiveWeight;
    const baselineWeight = baseline.points[index]?.weight ?? adaptiveWeight;
    return {
      week: point.week,
      label: point.label,
      baselineWeight,
      sustainableWeight,
      adaptiveWeight,
      realisticWeight: adaptiveWeight,
      bestWeight: sustainableWeight,
      worstWeight: baselineWeight,
      targetWeight: targetWeightKg,
      adaptationPct: point.adaptationPct,
    };
  });

  const weights = points.flatMap((point) => [
    point.baselineWeight,
    point.sustainableWeight,
    point.adaptiveWeight,
    point.targetWeight,
  ]);
  const min = Math.min(...weights);
  const max = Math.max(...weights);
  const padding = Math.max(0.8, (max - min) * 0.18);

  return {
    points,
    paths: ENGINE_PROJECTION_PATHS,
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
  proteinBias = 0,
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
  const proteinBiasPercent = clampNumber(proteinBias, -25, 25, 0);
  const proteinBiasText =
    proteinBiasPercent >= 8
      ? 'Protein support is strong.'
      : proteinBiasPercent >= -10
      ? 'Protein support is workable but still worth watching.'
      : 'Protein support is weak and can reduce recovery quality.';

  if (goal === 'maintain') {
    return `This looks like a maintenance path with ${consistencyText} ${biasText}. The setup is mostly about keeping intake steady and watching for drift rather than chasing speed. ${proteinBiasText}`;
  }

  if (goal === 'cut') {
    if (magnitude < 0.2) {
      return `This is a light cut with ${consistencyText} ${biasText}. It should feel manageable, but the scale may move slowly enough that patience matters. ${proteinBiasText}`;
    }

    if (magnitude < 0.5) {
      return `This is a balanced cut with ${consistencyText} ${biasText}. It gives the plan enough pressure to move while still leaving room for recovery. ${proteinBiasText}`;
    }

    return `This is an aggressive cut with ${consistencyText} ${biasText}. It can move quickly, but the margin for low recovery or missed days is smaller. ${proteinBiasText}`;
  }

  if (magnitude < 0.15) {
    return `This is a lean-gain path with ${consistencyText} ${biasText}. It favours control and cleaner weight gain over speed. ${proteinBiasText}`;
  }

  if (magnitude < 0.3) {
    return `This is a controlled gain with ${consistencyText} ${biasText}. It is assertive enough to progress without pushing the surplus too hard. ${proteinBiasText}`;
  }

  return `This is a fast gain path with ${consistencyText} ${biasText}. It may reach the scale target sooner, but the risk of gaining faster than intended is higher. ${proteinBiasText}`;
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

  if ((track?.effectiveExecution || 0) < 0.76) {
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

  const plusExecution = trackBuilder({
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

  const plusProteinBias = trackBuilder({
    ...inputs,
    baseTdee,
    macroPlan,
    proteinAdherence: Math.min(1, 1 + Math.min(25, inputs.proteinBias + 10) / 100),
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
        variant: plusExecution,
      }),
      detail:
        'Often improves outcomes more safely than forcing a harsher intake.',
    },
    {
      id: 'plus-10-protein-bias',
      label: '+10% protein bias',
      impact: describeEngineProjectionTimelineImpact({
        base: realisticTrack,
        variant: plusProteinBias,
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
  activityBias = 0,
  proteinBias = 0,
  recoveryQuality = 0.7,
  proteinAdherence,
  horizonWeeks,
  baseTdee,
  macroPlan,
  consistencyShift = 0,
  biasShift = 0,
  activityBiasShift = 0,
  proteinBiasShift = 0,
  proteinAdherenceShift = 0,
  adaptationMultiplier = 1,
  targetSeeking = true,
  optimizationStrength = 1,
}) {
  const effectiveExecution = clampRatio(consistency + consistencyShift, 0, 1);
  const effectiveRecoveryQuality = clampRatio(recoveryQuality, 0, 1);
  const legacyProteinBias = proteinAdherence !== undefined ? (Number(proteinAdherence) * 100) - 100 : 0;
  const effectiveProteinBias = clampNumber(
    (proteinBias ?? legacyProteinBias) + proteinBiasShift + proteinAdherenceShift * 100,
    -25,
    25,
    0
  );
  const effectiveProteinAdherence = clampRatio(1 + effectiveProteinBias / 100, 0.75, 1.25);
  const effectiveBias = clampNumber(calorieBias + biasShift, -25, 25, calorieBias);
  const effectiveActivityBias = clampNumber(activityBias + activityBiasShift, -25, 25, activityBias);
  const reliability = effectiveExecution;
  const biasRatio = (effectiveBias / 100) * reliability;
  const activityRatio = (effectiveActivityBias / 100) * reliability;
  const recoveryAggressionCap = clampNumber(0.72 + effectiveRecoveryQuality * 0.46, 0.72, 1.18, 1);
  const pathOptimizationStrength = clampNumber(
    optimizationStrength * recoveryAggressionCap,
    0,
    1.18,
    optimizationStrength
  );
  const proteinProtection = clampRatio(
    macroPlan.proteinAdequacyScore * 0.66 + effectiveProteinAdherence * 0.22 + effectiveRecoveryQuality * 0.12,
    0.45,
    1.05
  );

  let weight = currentWeightKg;
  let cumulativeEnergyGap = 0;
  let currentTdee = baseTdee * (1 + activityRatio);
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
      currentTdee = (baseTdee + adaptationKcal + (weight - currentWeightKg) * 19) * (1 + activityRatio);
    }

    const consistencyFriction = 0.9 + effectiveExecution * 0.1;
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
      consistencyRatio: effectiveExecution,
      consistencyFriction,
      scaleEfficiency,
      baseTdee,
      adaptationMultiplier: adaptationMultiplier * pathOptimizationStrength,
    });
    const plannedIntake = targetSeeking ? adaptiveIntake : clampNumber(calories, PROJECTION_MIN_CALORIES, PROJECTION_MAX_CALORIES, calories);
    const effectiveIntake = getEffectiveIntake({
      calories: plannedIntake,
      biasRatio,
      consistencyRatio: effectiveExecution,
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
      adaptiveIntake: Math.round(plannedIntake),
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
    effectiveExecution,
    effectiveConsistency: effectiveExecution,
    effectiveRecoveryQuality,
    effectiveProteinBias,
    effectiveActivityBias,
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
}) {
  const preferredCalories = clampNumber(
    calories,
    PROJECTION_MIN_CALORIES,
    PROJECTION_MAX_CALORIES,
    baseTdee || 2000
  );
  const remainingWeeks = Math.max(1, Number(horizonWeeks || 0) - Number(week || 0));
  const remainingKg = Number(targetWeightKg) - Number(weight);

  if (!Number.isFinite(remainingKg) || Math.abs(remainingKg) < 0.03 || goal === 'maintain') {
    return clampNumber(
      preferredCalories,
      getPracticalMinCalories({ goal, currentTdee, baseTdee }),
      getPracticalMaxCalories({ goal, currentTdee, baseTdee }),
      preferredCalories
    );
  }

  const scenarioPressure = clampNumber(1 + (1 - Number(adaptationMultiplier || 1)) * 0.55, 0.72, 1.16);
  const desiredWeeklyChange = getBoundedAdaptiveWeeklyChange({
    goal,
    currentWeightKg: Number(weight),
    requiredWeeklyChange: (remainingKg / remainingWeeks) * scenarioPressure,
  });
  const effectiveScaleEfficiency = Math.max(0.35, Number(scaleEfficiency) || 1);
  const effectiveExecutionFriction = Math.max(0.45, Number(consistencyFriction) || 1);
  const desiredDailyEnergyGap =
    ((desiredWeeklyChange / effectiveScaleEfficiency) * KCAL_PER_KG) / 7;
  const rawDailyGap = desiredDailyEnergyGap / effectiveExecutionFriction;
  const biasDenominator = Math.max(0.35, 1 + Number(biasRatio || 0) * Number(consistencyRatio || 0));
  const plannedIntake = (Number(currentTdee) + rawDailyGap) / biasDenominator;

  return Math.round(
    clampNumber(
      plannedIntake,
      getPracticalMinCalories({ goal, currentTdee, baseTdee }),
      getPracticalMaxCalories({ goal, currentTdee, baseTdee }),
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



function buildEngineProjectionPathComparison({ inputs = {}, paths = {} } = {}) {
  return ENGINE_PROJECTION_PATHS.map((path) => {
    const track = paths[path.id];
    const gapToTarget = round(Math.abs(Number(track?.projectedWeight || 0) - Number(inputs?.targetWeightKg || 0)), 1);
    const averageIntake = getAveragePointValue(track?.points, 'adaptiveIntake');
    const averageBalance = getAveragePointValue(track?.points, 'dailyBalance');
    return {
      ...path,
      averageIntake,
      averageBalance,
      projectedWeight: track?.projectedWeight ?? null,
      endingWeight: track?.projectedWeight ?? null,
      gapToTarget,
      averageWeeklyChange: track?.averageWeeklyChange ?? 0,
      feasibility: getEngineProjectionPathFeasibility({ pathId: path.id, track, gapToTarget, inputs }),
    };
  });
}

function getEngineProjectionPathFeasibility({ pathId, track, gapToTarget, inputs }) {
  if (!track) return 'Unknown';
  if (track.goalLikelyReached || gapToTarget <= 0.4) return 'On target';
  if (pathId === 'baseline') return gapToTarget <= 1 ? 'Close' : 'Likely gap';
  if (pathId === 'sustainable') return gapToTarget <= 1.2 ? 'Sustainable close' : 'Safer miss';
  if (gapToTarget <= 1) return 'Practical close';
  const horizon = Number(inputs?.horizonWeeks || 0);
  return horizon > 0 && gapToTarget / horizon > 0.12 ? 'Timeline tight' : 'Needs adjustment';
}

function buildEngineProjectionCoachPathRead(pathComparison = []) {
  const byId = Object.fromEntries(pathComparison.map((path) => [path.id, path]));
  const baselineGap = Number(byId.baseline?.gapToTarget ?? 0);
  const sustainableGap = Number(byId.sustainable?.gapToTarget ?? 0);
  const adaptiveGap = Number(byId.adaptive?.gapToTarget ?? 0);
  const parts = [
    `Baseline ends ${formatPathGap(baselineGap)} from target because it follows the entered setup.`,
    `Sustainable ends ${formatPathGap(sustainableGap)} from target with lower weekly pressure.`,
    `Adaptive ends ${formatPathGap(adaptiveGap)} from target and is the closest practical route for this horizon.`,
  ];
  return parts.join(' ');
}

function formatPathGap(value) {
  const gap = Number(value);
  if (!Number.isFinite(gap)) return 'an unknown distance';
  if (gap <= 0.1) return 'on target';
  return `about ${round(gap, 1)} kg`;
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
    proteinBiasShift: 0,
    adaptationMultiplier: 1,
    targetSeeking: false,
    optimizationStrength: 0,
  });

  const sustainable = runEngineProjectionScenarioTrack({
    ...inputs,
    baseTdee,
    macroPlan,
    consistencyShift: -0.03,
    biasShift: 0,
    proteinBiasShift: 0,
    adaptationMultiplier: 0.94,
    targetSeeking: true,
    optimizationStrength: 0.72,
  });

  const adaptive = runEngineProjectionScenarioTrack({
    ...inputs,
    baseTdee,
    macroPlan,
    consistencyShift: 0,
    biasShift: 0,
    proteinBiasShift: 0,
    adaptationMultiplier: 1,
    targetSeeking: true,
    optimizationStrength: 1,
  });

  const pathComparison = buildEngineProjectionPathComparison({
    inputs,
    paths: { baseline, sustainable, adaptive },
  });

  return {
    baseline,
    sustainable,
    adaptive,
    pathComparison,
    checkpoints: adaptive.points,
    // Backwards-compatible aliases for older tests/components during migration.
    realistic: adaptive,
    best: sustainable,
    worst: baseline,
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

  const adaptiveTrack = scenarioBundle.adaptive;
  const realisticTrack = adaptiveTrack;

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
    pathComparison: scenarioBundle.pathComparison,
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
      pathComparison: scenarioBundle.pathComparison,
      realistic: scenarioBundle.adaptive,
      best: scenarioBundle.sustainable,
      worst: scenarioBundle.baseline,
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

  const baselineTrack = scenarios.baseline || scenarios.worst;
  const sustainableTrack = scenarios.sustainable || scenarios.best;
  const adaptiveTrack = scenarios.adaptive || scenarios.realistic;
  const realisticTrack = adaptiveTrack;
  const bestCaseTrack = sustainableTrack;
  const worstCaseTrack = baselineTrack;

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
    baselineTrack,
    sustainableTrack,
    adaptiveTrack,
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
