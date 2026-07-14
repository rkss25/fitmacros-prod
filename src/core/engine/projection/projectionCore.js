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
  PROJECTION_BIAS_MAX_PERCENT,
  PROJECTION_BIAS_MIN_PERCENT,
  PROJECTION_EXECUTION_DEFAULT_PERCENT,
  PROJECTION_PATH_DEFINITIONS,
  PROJECTION_PLAN_QUALITY_WEIGHTS,
  PROJECTION_PROTEIN_BIAS_MAX_PERCENT,
  PROJECTION_PROTEIN_BIAS_MIN_PERCENT,
  PROJECTION_RECOVERY_DEFAULT_PERCENT,
  PROJECTION_RECOVERY_LEVELS,
  PROJECTION_SCALE_INFLUENCE_WEIGHTS,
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




export function getEngineProjectionRecoveryQualityLabel(value) {
  const percent = clampNumber(value, 0, 100, PROJECTION_RECOVERY_DEFAULT_PERCENT);
  const level = PROJECTION_RECOVERY_LEVELS.find(
    (item) => percent >= item.min && percent <= item.max
  );
  return level?.label || 'Solid';
}

function normalizeExecutionPercent(input = {}) {
  return clampNumber(
    input?.execution ?? input?.consistency,
    0,
    100,
    PROJECTION_EXECUTION_DEFAULT_PERCENT
  );
}

function normalizeProteinBiasPercent(input = {}) {
  if (input?.proteinBias !== undefined) {
    return clampNumber(
      input.proteinBias,
      PROJECTION_PROTEIN_BIAS_MIN_PERCENT,
      PROJECTION_PROTEIN_BIAS_MAX_PERCENT,
      0
    );
  }

  if (input?.proteinAdherence !== undefined) {
    return clampNumber(
      Number(input.proteinAdherence) - 100,
      PROJECTION_PROTEIN_BIAS_MIN_PERCENT,
      PROJECTION_PROTEIN_BIAS_MAX_PERCENT,
      0
    );
  }

  return 0;
}

function proteinBiasToSupportRatio(proteinBias = 0) {
  const bias = clampNumber(
    proteinBias,
    PROJECTION_PROTEIN_BIAS_MIN_PERCENT,
    PROJECTION_PROTEIN_BIAS_MAX_PERCENT,
    0
  );
  return clampRatio(1 + bias / 100, 0.75, 1.05);
}

function proteinBiasToLegacyPercent(proteinBias = 0) {
  return Math.round(proteinBiasToSupportRatio(proteinBias) * 100);
}

function formatBiasPercent(value) {
  return `${formatSignedNumber(value)}%`;
}

function formatRecoveryQuality(value) {
  const percent = clampNumber(value, 0, 100, PROJECTION_RECOVERY_DEFAULT_PERCENT);
  return `${Math.round(percent)}%`;
}



export function buildEngineProjectionAdaptiveMacroTargets({
  adaptiveIntake,
  macroPlan = {},
  projectedWeightKg = null,
} = {}) {
  const intake = Number(adaptiveIntake);
  if (!Number.isFinite(intake) || intake <= 0) {
    return { proteinG: null, carbsG: null, fatG: null, constrained: false };
  }

  const proteinTarget = Number(macroPlan?.proteinG);
  const proteinPerKg = Number(macroPlan?.proteinPerKg);
  const projectedWeight = Number(projectedWeightKg);
  const weightAnchoredProteinG = Number.isFinite(projectedWeight) && projectedWeight > 0 && Number.isFinite(proteinPerKg) && proteinPerKg > 0
    ? round(projectedWeight * proteinPerKg, 0)
    : null;
  const protectedProteinG = Number.isFinite(weightAnchoredProteinG) && weightAnchoredProteinG > 0
    ? weightAnchoredProteinG
    : Number.isFinite(proteinTarget) && proteinTarget > 0
      ? round(proteinTarget, 0)
      : null;

  const fatTarget = Number(macroPlan?.fatG);
  const protectedFatG = Number.isFinite(fatTarget) && fatTarget > 0
    ? round(Math.max(fatTarget, FAT_MIN_ABSOLUTE_G), 0)
    : FAT_MIN_ABSOLUTE_G;

  if (!Number.isFinite(protectedProteinG) || protectedProteinG <= 0) {
    const fallbackFatCalories = protectedFatG * 9;
    const fallbackCarbs = Math.max(0, round((intake - fallbackFatCalories) / 4, 0));
    return {
      proteinG: null,
      carbsG: fallbackCarbs,
      fatG: protectedFatG,
      constrained: intake < fallbackFatCalories,
      caloriesShortfall: Math.max(0, round(fallbackFatCalories - intake, 0)),
    };
  }

  const protectedProteinCalories = protectedProteinG * 4;
  const protectedFatCalories = protectedFatG * 9;
  const protectedFloorCalories = protectedProteinCalories + protectedFatCalories;
  const remainingCalories = intake - protectedFloorCalories;
  const carbsG = Math.max(0, round(remainingCalories / 4, 0));
  const totalMacroCalories = protectedFloorCalories + carbsG * 4;

  return {
    proteinG: protectedProteinG,
    carbsG,
    fatG: protectedFatG,
    constrained: remainingCalories < 0,
    caloriesShortfall: Math.max(0, round(protectedFloorCalories - intake, 0)),
    totalMacroCalories: round(totalMacroCalories, 0),
    proteinPerKg: Number.isFinite(projectedWeight) && projectedWeight > 0
      ? round(protectedProteinG / projectedWeight, 2)
      : null,
    proteinAnchoredToWeight: Number.isFinite(weightAnchoredProteinG),
  };
}

function formatAdaptiveMacroTargets(macros = {}) {
  const protein = Number(macros?.proteinG);
  const carbs = Number(macros?.carbsG);
  const fat = Number(macros?.fatG);
  if (![protein, carbs, fat].every(Number.isFinite)) return '—';
  const suffix = macros?.constrained ? ' (constrained)' : '';
  return `${Math.round(protein)}g protein / ${Math.round(carbs)}g carbs / ${Math.round(fat)}g fat${suffix}`;
}

function getPathDefinition(pathId) {
  return PROJECTION_PATH_DEFINITIONS.find((path) => path.id === pathId) || PROJECTION_PATH_DEFINITIONS[0];
}

function getGoalGapKg(track = {}, targetWeightKg = 0) {
  const projectedWeight = Number(track?.projectedWeight);
  const targetWeight = Number(targetWeightKg);
  if (!Number.isFinite(projectedWeight) || !Number.isFinite(targetWeight)) return null;
  return round(Math.abs(projectedWeight - targetWeight), 1);
}

function getPathFeasibility({ track = {}, targetWeightKg = 0 } = {}) {
  const gapToTarget = getGoalGapKg(track, targetWeightKg);
  if (track?.goalLikelyReached) return 'On target';
  if (!Number.isFinite(Number(gapToTarget))) return 'Unknown';
  if (gapToTarget <= 0.5) return 'Very close';
  if (gapToTarget <= 1.5) return 'Manageable gap';
  return 'Off pace';
}

function buildProjectionPathMetric({ id, track = {}, targetWeightKg } = {}) {
  const definition = getPathDefinition(id);
  const averageIntake = getAveragePointValue(track?.points, 'adaptiveIntake');
  const averageBalance = getAveragePointValue(track?.points, 'dailyBalance');
  const endingWeight = Number.isFinite(Number(track?.projectedWeight))
    ? round(track.projectedWeight, 1)
    : null;
  const gapToTarget = getGoalGapKg(track, targetWeightKg);
  const averageWeeklyChange = Number.isFinite(Number(track?.averageWeeklyChange))
    ? round(track.averageWeeklyChange, 2)
    : 0;

  return {
    id: definition.id,
    label: definition.label,
    description: definition.description,
    tone: definition.tone,
    chartKey: definition.chartKey,
    endingWeight,
    gapToTarget,
    averageIntake,
    averageBalance,
    averageWeeklyChange,
    feasibility: getPathFeasibility({ track, targetWeightKg }),
    weeksToGoal: track?.weeksToGoal ?? null,
    targetLikelyReached: Boolean(track?.goalLikelyReached),
  };
}

export function buildEngineProjectionPathComparison({ inputs = {}, scenarios = {} } = {}) {
  return PROJECTION_PATH_DEFINITIONS.map((definition) => buildProjectionPathMetric({
    id: definition.id,
    track: scenarios?.[definition.id],
    targetWeightKg: inputs?.targetWeightKg,
  }));
}

function getProjectionTrackGoalGapKg({ track = {}, targetWeightKg, fallbackGapKg } = {}) {
  const projectedWeight = Number(track?.projectedWeight);
  const targetWeight = Number(targetWeightKg);
  if (Number.isFinite(projectedWeight) && Number.isFinite(targetWeight)) {
    return Math.abs(projectedWeight - targetWeight);
  }

  const fallback = Number(fallbackGapKg);
  return Number.isFinite(fallback) ? Math.abs(fallback) : null;
}

function formatProjectionGapText(gapKg) {
  const gap = Number(gapKg);
  if (!Number.isFinite(gap)) return null;
  if (gap <= 0.15) return 'very close to the target';
  if (gap <= 0.45) return `within about ${round(gap, 1)} kg of the target`;
  return `about ${round(gap, 1)} kg from the target`;
}

function getProjectionOutlookTargetRead({ inputs = {}, realisticTrack = {}, adaptiveRecommendation = {} } = {}) {
  const horizonWeeks = Number(inputs?.horizonWeeks || DEFAULT_WEEKS);
  const gapKg = getProjectionTrackGoalGapKg({
    track: realisticTrack,
    targetWeightKg: inputs?.targetWeightKg,
    fallbackGapKg: adaptiveRecommendation?.projectedMissKg,
  });
  const targetLabel = Number.isFinite(Number(inputs?.targetWeightKg))
    ? `${round(inputs.targetWeightKg, 1)} kg target`
    : 'target';

  if (!realisticTrack?.goalLikelyReached) {
    if (Number.isFinite(gapKg) && gapKg <= 0.15) {
      return {
        tone: 'success',
        sentence: `The Adaptive path lands very close to the ${targetLabel} over ${horizonWeeks} weeks, so the remaining gap is negligible and does not need extra pressure.`,
      };
    }

    if (Number.isFinite(gapKg) && gapKg <= 0.75) {
      return {
        tone: 'default',
        sentence: `The Adaptive path finishes ${formatProjectionGapText(gapKg)} over ${horizonWeeks} weeks. That is a small margin, so keep execution steady before adding more pressure.`,
      };
    }

    const goal = normalizeGoalValue(inputs?.goal);
    const adjustmentText = goal === 'gain'
      ? 'extending the horizon is safer than forcing a larger surplus.'
      : goal === 'maintain'
        ? 'review intake and activity assumptions before treating the drift as real progress.'
        : 'extending the horizon is safer than forcing a more aggressive calorie target.';
    const gapText = formatProjectionGapText(gapKg) || 'off the selected target';

    return {
      tone: 'warning',
      sentence: `The Adaptive path finishes ${gapText} over ${horizonWeeks} weeks. The selected timeline is tight; ${adjustmentText}`,
    };
  }

  if (realisticTrack.weeksToGoal !== null && realisticTrack.weeksToGoal !== undefined) {
    const weeksToGoal = Number(realisticTrack.weeksToGoal);
    const timingText = Number.isFinite(weeksToGoal) && weeksToGoal <= 1
      ? 'within the first week'
      : `around week ${Math.round(weeksToGoal)}`;

    return {
      tone: 'success',
      sentence: `The Adaptive path reaches the ${targetLabel} ${timingText} if execution stays close to this scenario.`,
    };
  }

  return {
    tone: 'success',
    sentence: `The Adaptive path reaches the ${targetLabel} within the selected horizon if execution stays close to this scenario.`,
  };
}

function getPathComparisonCoachRead(pathComparison = []) {
  const baseline = pathComparison.find((path) => path.id === 'baseline');
  const sustainable = pathComparison.find((path) => path.id === 'sustainable');
  const adaptive = pathComparison.find((path) => path.id === 'adaptive');

  if (!baseline || !sustainable || !adaptive) {
    return 'Baseline, Sustainable, and Adaptive compare the entered setup against safer and stronger target-seeking routes.';
  }

  const baselineGap = Number(baseline.gapToTarget);
  const sustainableGap = Number(sustainable.gapToTarget);
  const adaptiveGap = Number(adaptive.gapToTarget);
  const adaptiveClosest = Number.isFinite(adaptiveGap) && adaptiveGap <= Math.min(
    Number.isFinite(baselineGap) ? baselineGap : Number.POSITIVE_INFINITY,
    Number.isFinite(sustainableGap) ? sustainableGap : Number.POSITIVE_INFINITY
  );

  if (adaptiveClosest) {
    return `Baseline ${formatPathGapRead(baseline)}, Sustainable ${formatPathGapRead(sustainable)}, and Adaptive is the closest practical route because it ${formatPathGapRead(adaptive)}.`;
  }

  return `Baseline ${formatPathGapRead(baseline)}, Sustainable ${formatPathGapRead(sustainable)}, and Adaptive ${formatPathGapRead(adaptive)} under the current guard rails.`;
}

function formatPathGapRead(path = {}) {
  const gap = Number(path?.gapToTarget);
  if (!Number.isFinite(gap)) return 'has an unknown gap';
  if (gap <= 0.05) return 'lands on target';
  return `ends about ${round(gap, 1)} kg from target`;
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
    execution: PROJECTION_EXECUTION_DEFAULT_PERCENT,
    consistency: PROJECTION_EXECUTION_DEFAULT_PERCENT,
    calorieBias: 0,
    activityBias: 0,
    proteinBias: 0,
    recoveryQuality: PROJECTION_RECOVERY_DEFAULT_PERCENT,
    advancedMode: false,
    proteinAdherence: proteinBiasToLegacyPercent(0),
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

  if (key === 'execution' || key === 'consistency') {
    const execution = clampNumber(value, 0, 100, PROJECTION_EXECUTION_DEFAULT_PERCENT);
    return {
      ...previousScenario,
      execution,
      consistency: execution,
    };
  }

  if (key === 'calorieBias' || key === 'activityBias') {
    return {
      ...previousScenario,
      [key]: clampNumber(value, PROJECTION_BIAS_MIN_PERCENT, PROJECTION_BIAS_MAX_PERCENT, 0),
    };
  }

  if (key === 'proteinBias') {
    const proteinBias = clampNumber(
      value,
      PROJECTION_PROTEIN_BIAS_MIN_PERCENT,
      PROJECTION_PROTEIN_BIAS_MAX_PERCENT,
      0
    );
    return {
      ...previousScenario,
      proteinBias,
      proteinAdherence: proteinBiasToLegacyPercent(proteinBias),
    };
  }

  if (key === 'proteinAdherence') {
    const proteinBias = normalizeProteinBiasPercent({ proteinAdherence: value });
    return {
      ...previousScenario,
      proteinBias,
      proteinAdherence: clampNumber(value, 0, 125, proteinBiasToLegacyPercent(proteinBias)),
    };
  }

  if (key === 'recoveryQuality') {
    return {
      ...previousScenario,
      recoveryQuality: clampNumber(value, 0, 100, PROJECTION_RECOVERY_DEFAULT_PERCENT),
    };
  }

  if (key === 'customWeeks') {
    return {
      ...previousScenario,
      planningMode: 'horizon',
      horizonMode: 'custom',
      customWeeks: clampNumber(value, 1, 52, previousScenario.customWeeks || DEFAULT_WEEKS),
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

  const executionPercent = normalizeExecutionPercent(input);
  const proteinBiasPercent = normalizeProteinBiasPercent(input);
  const recoveryQualityPercent = clampNumber(
    input?.recoveryQuality,
    0,
    100,
    PROJECTION_RECOVERY_DEFAULT_PERCENT
  );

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
    execution: executionPercent / 100,
    executionPercent,
    consistency: executionPercent / 100,
    consistencyPercent: executionPercent,
    calorieBias: clampNumber(input?.calorieBias, PROJECTION_BIAS_MIN_PERCENT, PROJECTION_BIAS_MAX_PERCENT, 0),
    activityBias: clampNumber(input?.activityBias, PROJECTION_BIAS_MIN_PERCENT, PROJECTION_BIAS_MAX_PERCENT, 0),
    proteinBias: proteinBiasPercent,
    proteinBiasPercent,
    recoveryQuality: recoveryQualityPercent / 100,
    recoveryQualityPercent,
    recoveryQualityLabel: getEngineProjectionRecoveryQualityLabel(recoveryQualityPercent),
    advancedMode: Boolean(input?.advancedMode),
    proteinAdherence: proteinBiasToSupportRatio(proteinBiasPercent),
    proteinAdherencePercent: proteinBiasToLegacyPercent(proteinBiasPercent),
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
  const scenarioExecution = Number(scenario?.execution ?? scenario?.consistency ?? 0);
  const scenarioProteinBias = Number(scenario?.proteinBias ?? 0);
  const scenarioRecoveryQuality = Number(scenario?.recoveryQuality ?? PROJECTION_RECOVERY_DEFAULT_PERCENT);
  const pathComparison = Array.isArray(metrics?.pathComparison) ? metrics.pathComparison : [];
  const displaySensitivities = sensitivities.map((item) => {
    if (
      item?.id === 'plus-10-execution' &&
      scenarioExecution >= 100
    ) {
      return {
        ...item,
        impact: 'already maxed in this scenario',
        detail:
          'Execution is already at 100%, so the stronger levers are calorie bias, activity bias, recovery quality, or target pacing.',
      };
    }

    if (
      item?.id === 'plus-10-recovery-quality' &&
      scenarioRecoveryQuality >= 100
    ) {
      return {
        ...item,
        impact: 'already maxed in this scenario',
        detail:
          'Recovery quality is already at 100%, so plan tolerance now depends more on calories, activity, and execution.',
      };
    }

    if (
      item?.id === 'plus-5-protein-bias' &&
      scenarioProteinBias >= PROJECTION_PROTEIN_BIAS_MAX_PERCENT
    ) {
      return {
        ...item,
        impact: 'already maxed in this scenario',
        detail:
          'Protein bias is already at the practical upper range, so plan quality now depends more on total calories, recovery, and execution.',
      };
    }

    return item;
  });

  const nextReasons = [...(plateau?.reasons || [])];
  let nextLabel = plateau?.label || 'Not likely yet';

  if (
    scenarioExecution >= 95 &&
    scenarioRecoveryQuality >= 75 &&
    macroPlan?.proteinAdequacyLabel !== 'low'
  ) {
    nextLabel =
      nextLabel === 'High plateau risk' ? 'Moderate risk' : 'Not likely yet';

    if (!nextReasons.length) {
      nextReasons.push(
        'Execution and recovery quality are strong, so plateau risk is being driven more by calories and adaptation than by behaviour.'
      );
    }
  }

  if (scenarioProteinBias <= -15) {
    nextReasons.unshift(
      'Protein bias is low enough to weaken lean-mass support and recovery quality even if scale weight keeps moving.'
    );
  }

  if (scenarioRecoveryQuality < 50) {
    nextReasons.unshift(
      `Recovery quality is ${getEngineProjectionRecoveryQualityLabel(scenarioRecoveryQuality).toLowerCase()}, so aggressive target pressure should be treated cautiously.`
    );
  }

  const displayPlateau = {
    ...plateau,
    label: nextLabel,
    reasons: Array.from(new Set(nextReasons)),
  };

  const executionSensitivity = displaySensitivities.find(
    (item) => item?.id === 'plus-10-execution'
  );
  const proteinSensitivity = displaySensitivities.find(
    (item) => item?.id === 'plus-5-protein-bias'
  );
  const biasSensitivity = displaySensitivities.find(
    (item) => item?.id === 'bias-correction'
  );

  const displayInsights = insights.map((item) => {
    if (item?.title !== 'Trade-off') {
      return item;
    }

    if (
      scenarioExecution >= 100 &&
      scenarioProteinBias >= PROJECTION_PROTEIN_BIAS_MAX_PERCENT
    ) {
      return {
        ...item,
        body: `${
          biasSensitivity?.label || 'Bias correction'
        } now matters more because execution and protein support are already near the practical ceiling.`,
      };
    }

    if (scenarioExecution <= 90) {
      return {
        ...item,
        body: `${executionSensitivity?.label || '+10% execution'} ${String(
          executionSensitivity?.impact ||
            'changes the projection meaningfully'
        ).toLowerCase()}. In many cases, better execution beats a harsher calorie target.`,
      };
    }

    return {
      ...item,
      body: `${proteinSensitivity?.label || '+5% protein bias'} ${String(
        proteinSensitivity?.impact || 'changes plan quality meaningfully'
      ).toLowerCase()}. When scale speed is close, protein support often improves plan quality more than pushing calories lower.`,
    };
  });

  const adaptiveMacroTargets = buildEngineProjectionAdaptiveMacroTargets({
    adaptiveIntake: metrics?.averageAdaptiveIntake ?? scenario?.calories,
    macroPlan,
    projectedWeightKg:
      referenceMetrics?.targetWeightKg ??
      scenario?.targetWeightKg ??
      scenario?.currentWeightKg,
  });

  return {
    displaySensitivities,
    displayPlateau,
    displayInsights,
    pathComparison,
    pathComparisonRead: getPathComparisonCoachRead(pathComparison),
    adaptiveMacroTargets,
    methodology: buildEngineProjectionMethodologyItems({
      scenario,
      referenceMetrics,
      macroPlan,
      metrics,
      adaptiveMacroTargets,
    }),
  };
}


function buildEngineProjectionMethodologyItems({
  scenario = {},
  referenceMetrics = {},
  macroPlan = {},
  metrics = {},
  adaptiveMacroTargets = {},
} = {}) {
  const tdee = Math.round(Number(referenceMetrics?.tdee || 0));
  const calories = Math.round(Number(metrics?.averageAdaptiveIntake || scenario?.calories || 0));
  const balance = Number(metrics?.averageDailyBalance ?? (calories - tdee));
  const weeklyChange = Number(metrics?.expectedWeeklyChange || 0);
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
  const executionPercent = Math.round(Number(scenario?.execution ?? scenario?.consistency ?? 0));
  const activityBias = Number(scenario?.activityBias || 0);
  const proteinBias = Number(scenario?.proteinBias || 0);
  const recoveryQuality = Number(scenario?.recoveryQuality ?? PROJECTION_RECOVERY_DEFAULT_PERCENT);
  const adaptiveMacroText = formatAdaptiveMacroTargets(adaptiveMacroTargets);

  return [
    {
      title: 'Starting point',
      body: `The path starts at ${referenceMetrics?.currentWeightKg ?? '—'} kg and compares it with a ${referenceMetrics?.targetWeightKg ?? '—'} kg target. The profile gives the model an estimated ${tdee || '—'} kcal TDEE before activity-bias and adaptation adjustments.`,
    },
    {
      title: 'Path Comparison',
      body: `${getPathComparisonCoachRead(metrics?.pathComparison || [])} Baseline keeps the entered calories and macros fixed while body weight and TDEE still adapt, Sustainable uses a safer target-focused adjustment, and Adaptive recalculates weekly intake to get as close as practical within the selected horizon.`,
    },
    {
      title: 'Adaptive intake path',
      body: `The Adaptive path recalculates intake as projected TDEE and the remaining goal gap change. The average adaptive intake is about ${calories || '—'} kcal/day, with macros around ${adaptiveMacroText}/day and an average balance that is ${balanceLabel}. Protein is weight-anchored at each checkpoint, so the gram target falls as body weight falls instead of wasting calories on a starting-weight protein target.`,
    },
    {
      title: 'Influence settings',
      body: `Execution (${executionPercent}%), calorie bias (${formatBiasPercent(Number(scenario?.calorieBias || 0))}), activity bias (${formatBiasPercent(activityBias)}), protein bias (${formatBiasPercent(proteinBias)}), and recovery quality (${formatRecoveryQuality(recoveryQuality)}) shape reliability, burn-side uncertainty, plan quality, and sustainable pressure.`,
    },
    {
      title: 'Science guard rails',
      body: `Calories drive the primary scale trend, activity bias adjusts estimated burn, protein mainly supports lean-mass retention and confidence, and recovery quality caps how aggressive the target-seeking path should become. The average weight trend in this setup is ${weightDirection}.`,
    },
    {
      title: 'Macro support',
      body: `Protein is anchored around ${macroPlan?.proteinPerKg ?? '—'} g/kg, which is already a high-support target. In the Adaptive and Sustainable paths, protein follows projected body weight while fat stays protected and carbs absorb most calorie changes. Protein improves satiety, recovery, and lean-mass retention; it is not treated as a shortcut that directly speeds scale loss.`,
    },
  ];
}


const PROJECTION_WEEKLY_PATH_TABLE_DEFINITIONS = [
  {
    id: 'adaptive',
    label: 'Adaptive Path',
    description: 'Recalculates weekly intake as TDEE, remaining goal gap, execution, recovery, and adaptation assumptions change.',
    intakeLabel: 'Adaptive intake',
  },
  {
    id: 'sustainable',
    label: 'Sustainable Path',
    description: 'Applies a more conservative target-seeking path so the weekly pressure stays easier to sustain.',
    intakeLabel: 'Sustainable intake',
  },
  {
    id: 'baseline',
    label: 'Baseline Path',
    description: 'Keeps the entered calorie target and macro setup as the reference path while body weight and TDEE still adapt.',
    intakeLabel: 'Target intake',
  },
];

function buildBaselineProjectionMacroTargets({ macroPlan = {} } = {}) {
  const protein = Number(macroPlan?.proteinG);
  const carbs = Number(macroPlan?.carbsG);
  const fat = Number(macroPlan?.fatG);

  if (![protein, carbs, fat].every(Number.isFinite)) {
    return { proteinG: null, carbsG: null, fatG: null, constrained: false };
  }

  return {
    proteinG: round(protein, 0),
    carbsG: round(carbs, 0),
    fatG: round(fat, 0),
    constrained: false,
    proteinAnchoredToWeight: false,
    totalMacroCalories: calculateCaloriesFromMacros({ proteinG: protein, carbsG: carbs, fatG: fat }),
  };
}

function buildProjectionWeeklyPathRows({ points = [], macroPlan = {}, mode = 'adaptive' } = {}) {
  if (!Array.isArray(points)) return [];

  return points.map((point) => {
    const intake = point?.adaptiveIntake ?? point?.effectiveIntake;
    const macros = mode === 'baseline'
      ? buildBaselineProjectionMacroTargets({ macroPlan })
      : buildEngineProjectionAdaptiveMacroTargets({
          adaptiveIntake: intake,
          macroPlan,
          projectedWeightKg: point?.weight,
        });

    return {
      week: point?.week,
      label: point?.label,
      weight: point?.weight,
      weeklyChange: point?.weeklyChange,
      weeklyChangeText: formatSignedNumber(point?.weeklyChange),
      tdee: point?.tdee,
      intake,
      effectiveIntake: point?.effectiveIntake,
      dailyBalance: point?.dailyBalance,
      dailyBalanceText: formatSignedNumber(point?.dailyBalance),
      distanceFromGoal: point?.distanceFromGoal,
      macros,
    };
  });
}

export function buildEngineProjectionWeeklyPathTables({ scenarios = {}, macroPlan = {} } = {}) {
  return PROJECTION_WEEKLY_PATH_TABLE_DEFINITIONS
    .map((definition) => {
      const track = scenarios?.[definition.id];
      const rows = buildProjectionWeeklyPathRows({
        points: track?.points,
        macroPlan,
        mode: definition.id,
      });

      return {
        ...definition,
        rows,
      };
    })
    .filter((table) => table.rows.length > 0);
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
  scenarios = null,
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

  const weeklyPathTables = buildEngineProjectionWeeklyPathTables({
    scenarios: scenarios || { adaptive: { points: checkpoints } },
    macroPlan,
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
      adaptiveMacroTargets: reportViewModel.adaptiveMacroTargets,
      pathComparison: reportViewModel.pathComparison,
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
    pathComparison: reportViewModel.pathComparison,
    pathComparisonRead: reportViewModel.pathComparisonRead,
    adaptiveMacroTargets: reportViewModel.adaptiveMacroTargets,
    methodology: reportViewModel.methodology,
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
        label: 'Adaptive macros',
        value: formatAdaptiveMacroTargets(reportViewModel.adaptiveMacroTargets),
      },
      {
        label: 'Execution',
        value: `${Math.round(Number(scenario?.execution ?? scenario?.consistency ?? 0))}%`,
      },
      {
        label: 'Calorie Bias',
        value: formatBiasPercent(Number(scenario?.calorieBias || 0)),
      },
      {
        label: 'Activity Bias',
        value: formatBiasPercent(Number(scenario?.activityBias || 0)),
      },
      {
        label: 'Protein Bias',
        value: formatBiasPercent(Number(scenario?.proteinBias || 0)),
      },
      {
        label: 'Recovery Quality',
        value: formatRecoveryQuality(Number(scenario?.recoveryQuality ?? PROJECTION_RECOVERY_DEFAULT_PERCENT)),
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
    weeklyPathTables,
    checkpoints: checkpoints.map((point) => ({
      label: point?.label,
      weight: point?.weight,
      weeklyChange: formatSignedNumber(point?.weeklyChange),
      tdee: point?.tdee,
      adaptiveIntake: point?.adaptiveIntake ?? point?.effectiveIntake,
      effectiveIntake: point?.effectiveIntake,
      dailyBalance: point?.dailyBalance,
      distanceFromGoal: point?.distanceFromGoal,
      adaptiveMacros: buildEngineProjectionAdaptiveMacroTargets({
        adaptiveIntake: point?.adaptiveIntake ?? point?.effectiveIntake,
        macroPlan,
        projectedWeightKg: point?.weight,
      }),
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
  scenarioBundle = null,
  adaptiveRecommendation,
  plateau,
  targetDatePlan,
}) {
  const distanceFromGoal = round(
    Math.abs((realisticTrack?.projectedWeight ?? 0) - (inputs?.targetWeightKg ?? 0)),
    1
  );
  const pathComparison = buildEngineProjectionPathComparison({
    inputs,
    scenarios: scenarioBundle || { adaptive: realisticTrack },
  });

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
    pathComparison,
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
      execution: realisticTrack.effectiveConsistency,
      calorieBias: inputs.calorieBias,
      activityBias: inputs.activityBias,
      proteinBias: inputs.proteinBias,
      recoveryQuality: inputs.recoveryQuality,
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

  const targetRead = getProjectionOutlookTargetRead({
    inputs,
    realisticTrack,
    adaptiveRecommendation,
  });
  if (targetRead?.sentence) {
    projectionOutlookParts.push(targetRead.sentence);
    if (targetRead.tone === 'warning') {
      projectionOutlookTone = 'warning';
    } else if (projectionOutlookTone !== 'warning') {
      projectionOutlookTone = targetRead.tone || projectionOutlookTone;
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
      `Protein is anchored at ${macroPlan.proteinPerKg} g/kg, which is already a high-support target for this path. It should protect plan quality, satiety, recovery, and lean-mass retention; it should not be interpreted as a direct scale-speed lever.`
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
  execution,
  consistency,
  calorieBias,
  activityBias = 0,
  proteinBias = 0,
  recoveryQuality = 0.7,
  proteinAdherence,
}) {
  const magnitude = Math.abs(weeklyChange);
  const executionRatio = Number.isFinite(Number(execution))
    ? Number(execution)
    : Number.isFinite(Number(consistency))
    ? Number(consistency)
    : 1;
  const executionText =
    executionRatio >= 0.9
      ? 'strong execution'
      : executionRatio >= 0.78
      ? 'workable execution'
      : 'fragile execution';

  const biasText =
    calorieBias > 3
      ? 'with an overeating bias'
      : calorieBias < -3
      ? 'with an undereating bias'
      : 'with neutral intake drift';
  const activityText =
    activityBias > 3
      ? 'and above-estimate activity burn'
      : activityBias < -3
      ? 'and below-estimate activity burn'
      : 'and neutral activity drift';
  const effectiveProteinBias = Number.isFinite(Number(proteinBias))
    ? Number(proteinBias)
    : Number.isFinite(Number(proteinAdherence))
    ? normalizeProteinBiasPercent({ proteinAdherence: Number(proteinAdherence) * 100 })
    : 0;
  const proteinBiasText =
    effectiveProteinBias >= 8
      ? 'Protein support is strong for plan quality.'
      : effectiveProteinBias >= -8
      ? 'Protein support is neutral and should mainly affect quality, not scale speed.'
      : 'Protein support is a weak point and can reduce recovery quality.';
  const recoveryPercent = Math.round(clampRatio(recoveryQuality, 0, 1) * 100);
  const recoveryText = `Recovery quality is ${getEngineProjectionRecoveryQualityLabel(recoveryPercent).toLowerCase()}, so target pressure should match that tolerance.`;

  if (goal === 'maintain') {
    return `This looks like a maintenance path with ${executionText} ${biasText} ${activityText}. The setup is mostly about keeping intake steady and watching for drift rather than chasing speed. ${proteinBiasText} ${recoveryText}`;
  }

  if (goal === 'cut') {
    if (magnitude < 0.2) {
      return `This is a light cut with ${executionText} ${biasText} ${activityText}. It should feel manageable, but the scale may move slowly enough that patience matters. ${proteinBiasText} ${recoveryText}`;
    }

    if (magnitude < 0.5) {
      return `This is a balanced cut with ${executionText} ${biasText} ${activityText}. It gives the plan enough pressure to move while still leaving room for recovery. ${proteinBiasText} ${recoveryText}`;
    }

    return `This is an aggressive cut with ${executionText} ${biasText} ${activityText}. It can move quickly, but the margin for low recovery or missed days is smaller. ${proteinBiasText} ${recoveryText}`;
  }

  if (magnitude < 0.15) {
    return `This is a lean-gain path with ${executionText} ${biasText} ${activityText}. It favours control and cleaner weight gain over speed. ${proteinBiasText} ${recoveryText}`;
  }

  if (magnitude < 0.3) {
    return `This is a controlled gain with ${executionText} ${biasText} ${activityText}. It is assertive enough to progress without pushing the surplus too hard. ${proteinBiasText} ${recoveryText}`;
  }

  return `This is a fast gain path with ${executionText} ${biasText} ${activityText}. It may reach the scale target sooner, but the risk of gaining faster than intended is higher. ${proteinBiasText} ${recoveryText}`;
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
  const horizonWeightDelta = round(
    Math.abs(Number(base.projectedWeight) - Number(variant.projectedWeight)),
    1
  );

  if (deltaWeeks === 0) {
    return Number.isFinite(horizonWeightDelta) && horizonWeightDelta >= 0.1
      ? `changes the horizon outcome by about ${horizonWeightDelta} kg`
      : 'barely changes the projected timeline';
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

  if (Number(inputs?.proteinBias || 0) <= -15) {
    reasons.push('Protein bias is low enough to weaken lean-support confidence.');
    score += 1;
  }

  if (Number(inputs?.recoveryQuality || 1) < 0.5) {
    reasons.push('Recovery quality is limited enough to reduce tolerance for aggressive weekly pressure.');
    score += 2;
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
    execution: Math.min(1, (inputs.execution || inputs.consistency) + 0.1),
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
      PROJECTION_BIAS_MIN_PERCENT,
      PROJECTION_BIAS_MAX_PERCENT,
      0
    ),
    consistencyShift: 0,
    biasShift: 0,
    proteinAdherenceShift: 0,
    adaptationMultiplier: 1,
  });

  const improveActivityBias = trackBuilder({
    ...inputs,
    baseTdee,
    macroPlan,
    activityBias: clampNumber(
      inputs.goal === 'cut'
        ? inputs.activityBias + 5
        : inputs.goal === 'gain'
        ? inputs.activityBias - 5
        : 0,
      PROJECTION_BIAS_MIN_PERCENT,
      PROJECTION_BIAS_MAX_PERCENT,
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
    proteinBias: clampNumber(
      inputs.proteinBias + 5,
      PROJECTION_PROTEIN_BIAS_MIN_PERCENT,
      PROJECTION_PROTEIN_BIAS_MAX_PERCENT,
      0
    ),
    proteinAdherence: proteinBiasToSupportRatio(inputs.proteinBias + 5),
    consistencyShift: 0,
    biasShift: 0,
    proteinAdherenceShift: 0,
    adaptationMultiplier: 0.98,
  });

  const plusRecoveryQuality = trackBuilder({
    ...inputs,
    baseTdee,
    macroPlan,
    recoveryQuality: Math.min(1, inputs.recoveryQuality + 0.1),
    consistencyShift: 0,
    biasShift: 0,
    proteinAdherenceShift: 0,
    recoveryQualityShift: 0,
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
      id: 'plus-10-execution',
      label: '+10% execution',
      impact: describeEngineProjectionTimelineImpact({
        base: realisticTrack,
        variant: plusExecution,
      }),
      detail:
        'Often improves reliability and outcomes more safely than forcing a harsher intake.',
    },
    {
      id: 'activity-bias-correction',
      label:
        inputs.goal === 'cut'
          ? 'Increase activity support'
          : inputs.goal === 'gain'
          ? 'Reduce burn-side drag'
          : 'Neutralise activity drift',
      impact: describeEngineProjectionTimelineImpact({
        base: realisticTrack,
        variant: improveActivityBias,
      }),
      detail:
        'Activity bias changes estimated burn and helps explain why real-world outcomes can drift from the calorie target.',
    },
    {
      id: 'plus-5-protein-bias',
      label: '+5% protein bias',
      impact: describeEngineProjectionTimelineImpact({
        base: realisticTrack,
        variant: plusProteinBias,
      }),
      detail:
        'Improves plan quality by supporting satiety, recovery, and lean-mass retention. It does not work like extra calorie deficit, especially when protein is already high per kilogram.',
    },
    {
      id: 'plus-10-recovery-quality',
      label: '+10% recovery quality',
      impact: describeEngineProjectionTimelineImpact({
        base: realisticTrack,
        variant: plusRecoveryQuality,
      }),
      detail:
        'Improves sustainability confidence and allows target-seeking pressure to remain more practical.',
    },
    {
      id: 'bias-correction',
      label:
        inputs.goal === 'cut'
          ? 'Reduce overeating bias'
          : inputs.goal === 'gain'
          ? 'Reduce under-eating bias'
          : 'Neutralise calorie bias',
      impact: describeEngineProjectionTimelineImpact({
        base: realisticTrack,
        variant: improveBias,
      }),
      detail:
        'Correcting directional calorie bias can matter more than changing target calories.',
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
  proteinAdherence,
  proteinBias = 0,
  recoveryQuality = 0.7,
  horizonWeeks,
  baseTdee,
  macroPlan,
  consistencyShift = 0,
  biasShift = 0,
  proteinAdherenceShift = 0,
  adaptationMultiplier = 1,
  recoveryQualityShift = 0,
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
    PROJECTION_BIAS_MIN_PERCENT,
    PROJECTION_BIAS_MAX_PERCENT,
    calorieBias
  );
  const effectiveActivityBias = clampNumber(
    activityBias,
    PROJECTION_BIAS_MIN_PERCENT,
    PROJECTION_BIAS_MAX_PERCENT,
    0
  );
  const effectiveProteinBias = clampNumber(
    proteinBias,
    PROJECTION_PROTEIN_BIAS_MIN_PERCENT,
    PROJECTION_PROTEIN_BIAS_MAX_PERCENT,
    0
  );
  const effectiveRecoveryQuality = clampRatio(
    recoveryQuality + recoveryQualityShift,
    0,
    1
  );
  const biasRatio = effectiveBias / 100;
  const activityRatio = (effectiveActivityBias / 100) * effectiveConsistency;
  const proteinBiasSupport = proteinBiasToSupportRatio(effectiveProteinBias);
  const proteinProtection = clampRatio(
    macroPlan.proteinAdequacyScore * 0.76 +
      effectiveProteinAdherence * 0.14 +
      proteinBiasSupport * 0.1,
    0.45,
    1.02
  );

  let weight = currentWeightKg;
  let cumulativeEnergyGap = 0;
  let currentTdee = baseTdee;
  let reachedWeek = null;
  let previousInterval = null;

  const points = [];

  for (let week = 0; week <= horizonWeeks; week += 1) {
    points.push({
      week,
      label: week === 0 ? 'Now' : `Week ${week}`,
      weight: round(weight, 2),
      weeklyChange: round(week === 0 ? 0 : previousInterval?.weeklyChange ?? 0, 2),
      projectedNextChange: round(previousInterval?.weeklyChange ?? 0, 2),
      tdee: Math.round(previousInterval?.tdee ?? currentTdee),
      effectiveIntake: Math.round(previousInterval?.effectiveIntake ?? calories),
      adaptiveIntake: Math.round(previousInterval?.adaptiveIntake ?? calories),
      dailyBalance: Math.round(previousInterval?.dailyBalance ?? (calories - currentTdee)),
      adaptationPct: round((previousInterval?.adaptationPct ?? 0) * 100, 1),
      distanceFromGoal: round(Math.abs(targetWeightKg - weight), 2),
      calorieBiasPct: round(effectiveBias, 1),
      activityBiasPct: round(effectiveActivityBias, 1),
      recoveryQualityPct: round(effectiveRecoveryQuality * 100, 0),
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

    if (week >= horizonWeeks) {
      break;
    }

    const adaptationKcal = calculateAdaptiveTdeeOffset({
      goal,
      week: week + 1,
      cumulativeEnergyGap,
      startWeightKg: currentWeightKg,
      currentWeightKg: weight,
      adaptationMultiplier,
    });

    currentTdee = week > 0
      ? (baseTdee + adaptationKcal + (weight - currentWeightKg) * 19) * (1 + activityRatio)
      : baseTdee * (1 + activityRatio);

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
      recoveryQuality,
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

    previousInterval = {
      weeklyChange,
      tdee: currentTdee,
      effectiveIntake,
      adaptiveIntake,
      dailyBalance: effectiveIntake - currentTdee,
      adaptationPct,
    };

    cumulativeEnergyGap += dailyEnergyGap * 7;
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
    effectiveProteinBias,
    effectiveActivityBias,
    effectiveRecoveryQuality,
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
  recoveryQuality = 0.7,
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
    return preferredCalories;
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
  const recoveryPressure = pathMode === 'sustainable'
    ? 0.78 + clampRatio(recoveryQuality, 0, 1) * 0.14
    : 0.94 + clampRatio(recoveryQuality, 0, 1) * 0.1;
  const scenarioPressure = clampNumber(
    (1 + (1 - Number(adaptationMultiplier || 1)) * 0.55) * modePressure * recoveryPressure,
    0.5,
    1.16
  );
  const desiredWeeklyChange = getBoundedAdaptiveWeeklyChange({
    goal,
    currentWeightKg: Number(weight),
    requiredWeeklyChange: (remainingKg / remainingWeeks) * scenarioPressure,
    pathMode,
    recoveryQuality,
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

function getBoundedAdaptiveWeeklyChange({
  goal,
  currentWeightKg,
  requiredWeeklyChange,
  pathMode = 'adaptive',
  recoveryQuality = 0.7,
}) {
  const weight = Math.max(1, Number(currentWeightKg) || DEFAULT_START_WEIGHT);
  const recoveryRatio = clampRatio(recoveryQuality, 0, 1);

  if (goal === 'cut') {
    const sustainableMaxLoss = Math.min(0.72, Math.max(0.22, weight * 0.008));
    const adaptiveMaxLoss = Math.min(1.05, Math.max(0.32, weight * 0.012));
    const recoveryAdjustedLoss = adaptiveMaxLoss * (0.88 + recoveryRatio * 0.12);
    const maxLoss = pathMode === 'sustainable'
      ? sustainableMaxLoss
      : Math.min(1.05, Math.max(0.32, recoveryAdjustedLoss));
    return clampNumber(requiredWeeklyChange, -maxLoss, -0.03, -0.35);
  }

  if (goal === 'gain') {
    const sustainableMaxGain = Math.min(0.42, Math.max(0.12, weight * 0.006));
    const adaptiveMaxGain = Math.min(0.75, Math.max(0.2, weight * 0.011));
    const recoveryAdjustedGain = adaptiveMaxGain * (0.86 + recoveryRatio * 0.14);
    const maxGain = pathMode === 'sustainable'
      ? sustainableMaxGain
      : Math.min(0.75, Math.max(0.2, recoveryAdjustedGain));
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

function getPracticalMaxCalories({ goal, currentTdee, baseTdee, pathMode = 'adaptive' }) {
  const tdee = Math.max(Number(currentTdee) || 0, Number(baseTdee) || 0, 2000);
  if (goal === 'gain') {
    const surplusCap = pathMode === 'sustainable' ? 750 : pathMode === 'adaptive' ? 1350 : 950;
    return Math.round(Math.min(PROJECTION_MAX_CALORIES, tdee + surplusCap));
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

  const pathComparison = buildEngineProjectionPathComparison({
    inputs,
    scenarios: {
      baseline,
      sustainable,
      adaptive,
    },
  });

  return {
    baseline,
    sustainable,
    adaptive,
    pathComparison,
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
    scenarioBundle,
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
