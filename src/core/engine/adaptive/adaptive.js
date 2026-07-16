import { calculateCaloriesFromMacros } from '../../../domain/macros';
import { normalizeGoalValue } from '../../../domain/goals';
import {
  CALORIE_FLOORS,
  CALORIE_HARD_MIN,
  CARB_FLOOR_G,
  CARB_PREFERRED_MAX_PERCENT,
  FAT_PREFERRED_MAX_PERCENT,
} from '../governance/thresholds';
import { buildEngineMacroRecommendations, getEngineCarbFloor } from '../targets/targets';
import {
  buildProgramPhaseInterpretation,
  getEffectiveAnalysisGoal,
} from '../programPhase/phaseInterpretation';

function round(value, precision = 2) {
  const factor = 10 ** precision;
  return Math.round(Number(value || 0) * factor) / factor;
}

function clamp(value, min, max) {
  return Math.min(Math.max(Number(value || 0), min), max);
}

function getSexSpecificCalorieFloor(sex = 'male') {
  return sex === 'female' ? CALORIE_FLOORS.female : CALORIE_FLOORS.male;
}

function getMacroKcalMismatchPercent(target = {}) {
  const targetKcal = Number(target?.kcal || 0);
  if (targetKcal <= 0) {
    return null;
  }

  const macroKcal = calculateCaloriesFromMacros(target);
  return Math.abs(macroKcal - targetKcal) / targetKcal;
}

function getProteinPerKg(target = {}, profile = {}) {
  const weightKg = Number(profile?.currentWeightKg || profile?.weightKg || 0);
  if (weightKg <= 0) {
    return null;
  }

  return Number(target?.proteinG || 0) / weightKg;
}

function getFatPercent(target = {}) {
  const kcal = Number(target?.kcal || 0);
  if (kcal <= 0) {
    return null;
  }

  return (Number(target?.fatG || 0) * 9) / kcal;
}

function getCarbPercent(target = {}) {
  const kcal = Number(target?.kcal || 0);
  if (kcal <= 0) {
    return null;
  }

  return (Number(target?.carbsG || 0) * 4) / kcal;
}

function getScienceCarbFloor(target = {}, profile = {}) {
  const goal = target?.goal || profile?.goal || 'maintain';
  const weightKg = Number(profile?.currentWeightKg || profile?.weightKg || 0);
  return getEngineCarbFloor(goal, weightKg);
}

function hasBrokenMacros(target = {}) {
  return (
    Number(target?.proteinG || 0) <= 1 &&
    Number(target?.carbsG || 0) <= 1 &&
    Number(target?.fatG || 0) <= 1
  );
}

function getGoalExpectedTrend(goal) {
  const normalizedGoal = normalizeGoalValue(goal);
  if (normalizedGoal === 'cut') return 'down';
  if (normalizedGoal === 'gain') return 'up';
  return 'flat';
}

export function computeAdaptiveViability({
  activeTarget = null,
  profile = {},
  physiology = {},
  behavior = {},
  progress = {},
} = {}) {
  const target = activeTarget || {};
  const reasons = [];
  const tdee = Number(physiology?.tdee || 0);
  const kcal = Number(target?.kcal || 0);
  const proteinG = Number(target?.proteinG || 0);
  const fatG = Number(target?.fatG || 0);
  const carbsG = Number(target?.carbsG || 0);
  const loggingCoverage = Number(behavior?.loggingCoverage?.score ?? 0);
  const proteinPerKg = getProteinPerKg(target, profile);
  const fatPercent = getFatPercent(target);
  const carbPercent = getCarbPercent(target);
  const mismatchPercent = getMacroKcalMismatchPercent(target);
  const sexFloor = getSexSpecificCalorieFloor(profile?.sex);
  const carbFloor = getScienceCarbFloor(target, profile);

  if (kcal < CALORIE_HARD_MIN) reasons.push('kcal_below_hard_minimum');
  if (tdee > 0 && kcal > tdee + 1500) reasons.push('kcal_above_extreme_surplus_cap');
  if (proteinG <= 0) reasons.push('protein_non_positive');
  if (fatG <= 0) reasons.push('fat_non_positive');
  if (carbsG <= 0) reasons.push('carbs_non_positive');
  if (hasBrokenMacros(target)) reasons.push('macros_obviously_broken');
  if (mismatchPercent !== null && mismatchPercent > 0.1) reasons.push('macro_kcal_mismatch_severe');
  if (loggingCoverage < 20) reasons.push('extremely_poor_logging_quality');

  let status = 'valid';
  if (reasons.length > 0) {
    status = 'invalid';
  } else {
    if (kcal < sexFloor) reasons.push('kcal_below_sex_specific_floor');
    if (tdee > 0 && kcal < tdee - 800) reasons.push('kcal_far_below_tdee');
    if (tdee > 0 && kcal > tdee + 800) reasons.push('kcal_far_above_tdee');
    if (proteinPerKg !== null && proteinPerKg < 1.2) reasons.push('protein_below_1_2g_per_kg');
    if (proteinPerKg !== null && proteinPerKg > 3.0) reasons.push('protein_above_3_0g_per_kg');
    if (fatPercent !== null && fatPercent < 0.18) reasons.push('fat_below_18_percent');
    if (fatPercent !== null && fatPercent > 0.45) reasons.push('fat_above_45_percent');
    if (carbsG < 30) reasons.push('carbs_below_30g');
    if (carbsG < carbFloor) reasons.push('carbs_below_science_floor');
    if (carbPercent !== null && carbPercent > 0.75) reasons.push('carbs_above_75_percent');
    if (loggingCoverage < 35) reasons.push('low_logging_coverage');
    if (!progress?.weightTrend?.ready) reasons.push('insufficient_weight_data_for_trend');
    if (mismatchPercent !== null && mismatchPercent > 0.05) reasons.push('macro_kcal_mismatch_moderate');

    if (reasons.length > 0) {
      status = 'questionable';
    }
  }

  return {
    status,
    reasons,
    canAnalyze: status !== 'invalid',
  };
}

export function computeAggressiveness({ activeTarget = null, physiology = {}, goal } = {}) {
  const tdee = Number(physiology?.tdee || 0);
  const activeKcal = Number(activeTarget?.kcal || 0);
  const normalizedGoal = normalizeGoalValue(goal || activeTarget?.goal);
  const energyGap = activeKcal - tdee;
  const energyGapPercent = tdee > 0 ? energyGap / tdee : null;

  let label = 'unknown';
  let preferredMidpointPercent = 0;
  const absGapPercent = Math.abs(Number(energyGapPercent || 0));

  if (normalizedGoal === 'cut') {
    preferredMidpointPercent = -0.13;
    if (energyGapPercent === null || energyGapPercent >= 0) label = 'misaligned_for_cut';
    else if (absGapPercent < 0.08) label = 'conservative';
    else if (absGapPercent < 0.18) label = 'balanced';
    else if (absGapPercent < 0.25) label = 'aggressive';
    else label = 'very_aggressive';
  } else if (normalizedGoal === 'gain') {
    preferredMidpointPercent = 0.08;
    if (energyGapPercent === null || energyGapPercent <= 0) label = 'misaligned_for_gain';
    else if (energyGapPercent < 0.05) label = 'conservative';
    else if (energyGapPercent <= 0.12) label = 'balanced';
    else if (energyGapPercent <= 0.20) label = 'aggressive';
    else label = 'very_aggressive';
  } else {
    preferredMidpointPercent = 0;
    if (energyGapPercent === null) label = 'unknown';
    else if (absGapPercent <= 0.05) label = 'balanced';
    else if (absGapPercent <= 0.10) label = 'slightly_off_target';
    else label = 'misaligned_for_maintain';
  }

  const aggressivenessScore = energyGapPercent === null
    ? 0
    : clamp(100 - Math.abs(energyGapPercent - preferredMidpointPercent) * 250, 0, 100);

  return {
    score: round(aggressivenessScore, 2),
    label,
    energyGap: round(energyGap, 0),
    energyGapPercent: energyGapPercent === null ? null : round(energyGapPercent, 4),
  };
}

export function computeDistributionQuality({ activeTarget = null, recommended = null, profile = {}, safeguards = {} } = {}) {
  const target = activeTarget || {};
  const notes = [];
  let score = 100;
  const proteinPerKg = getProteinPerKg(target, profile);
  const fatPercent = getFatPercent(target);
  const carbPercent = getCarbPercent(target);
  const mismatchPercent = getMacroKcalMismatchPercent(target);
  const recommendedProtein = Number(recommended?.proteinG || 0);
  const proteinG = Number(target?.proteinG || 0);
  const fatG = Number(target?.fatG || 0);
  const carbsG = Number(target?.carbsG || 0);
  const proteinFloor = Number(safeguards?.proteinFloor || 0);
  const fatMin = Number(safeguards?.fatMin || 0);
  const fatPreferredMax = Number(safeguards?.fatPreferredMax || 0);
  const carbFloor = Number(safeguards?.carbFloor || getScienceCarbFloor(target, profile) || CARB_FLOOR_G);

  if (proteinFloor > 0 && proteinG < proteinFloor) {
    score -= 30;
    notes.push('protein_below_goal_floor');
  }
  if (recommendedProtein > 0 && proteinG < recommendedProtein * 0.9) {
    score -= 20;
    notes.push('protein_below_recommended_by_gt_10_percent');
  }
  if (proteinPerKg !== null && proteinPerKg > 3.0) {
    score -= 10;
    notes.push('protein_above_3_0g_per_kg');
  }

  if (fatMin > 0 && fatG < fatMin) {
    score -= 30;
    notes.push('fat_below_minimum');
  }
  if (fatPercent !== null && fatPercent < 0.20) {
    score -= 20;
    notes.push('fat_below_20_percent');
  }
  if (fatPreferredMax > 0 && fatG > fatPreferredMax) {
    score -= 10;
    notes.push('fat_above_preferred_max');
  }
  if (fatPercent !== null && fatPercent > 0.45) {
    score -= 20;
    notes.push('fat_above_45_percent');
  }

  if (carbsG < 30) {
    score -= 20;
    notes.push('carbs_below_30g');
  }
  if (carbsG < carbFloor) {
    score -= 10;
    notes.push('carbs_below_science_floor');
  }
  if (carbPercent !== null && carbPercent > CARB_PREFERRED_MAX_PERCENT) {
    score -= 10;
    notes.push('carbs_above_60_percent');
  }
  if (carbPercent !== null && carbPercent > 0.75) {
    score -= 20;
    notes.push('carbs_above_75_percent');
  }

  if (mismatchPercent !== null && mismatchPercent > 0.10) {
    score -= 30;
    notes.push('macro_kcal_mismatch_gt_10_percent');
  } else if (mismatchPercent !== null && mismatchPercent > 0.05) {
    score -= 15;
    notes.push('macro_kcal_mismatch_gt_5_percent');
  }

  score = clamp(score, 0, 100);

  let label = 'poor';
  if (score >= 85) label = 'strong';
  else if (score >= 70) label = 'acceptable';
  else if (score >= 50) label = 'fragile';

  return {
    score: round(score, 2),
    label,
    notes,
  };
}

export function computeAdaptiveConfidence({ viability = null, behavior = {}, progress = {} } = {}) {
  const reasons = [];
  let score = viability?.status === 'invalid' ? 0 : viability?.status === 'questionable' ? 45 : 70;
  const coverage = Number(behavior?.loggingCoverage?.score ?? 0);
  const consistency = behavior?.calorieConsistency?.score;
  const loggedDays = Number(behavior?.loggingCoverage?.loggedDays || 0);
  const trendReady = Boolean(progress?.weightTrend?.ready);

  if (coverage >= 80) {
    score += 15; reasons.push('strong_logging_coverage');
  } else if (coverage >= 65) {
    score += 10; reasons.push('good_logging_coverage');
  } else if (coverage >= 50) {
    score += 5; reasons.push('adequate_logging_coverage');
  } else if (coverage < 20) {
    score -= 20; reasons.push('very_low_logging_coverage');
  } else if (coverage < 35) {
    score -= 10; reasons.push('low_logging_coverage');
  }

  if (consistency !== null && consistency !== undefined) {
    if (consistency >= 85) {
      score += 10; reasons.push('strong_calorie_consistency');
    } else if (consistency >= 70) {
      score += 5; reasons.push('good_calorie_consistency');
    } else if (consistency < 55) {
      score -= 10; reasons.push('weak_calorie_consistency');
    }
  }

  if (trendReady) {
    score += 10;
    reasons.push('weight_trend_ready');
  }

  if (loggedDays >= 14) {
    score += 5; reasons.push('strong_recent_data_volume');
  } else if (loggedDays < 7) {
    score -= 10; reasons.push('limited_recent_data_volume');
  }

  score = clamp(score, 0, 100);

  let label = 'very_low';
  if (score >= 80) label = 'high';
  else if (score >= 60) label = 'moderate';
  else if (score >= 35) label = 'low';

  return {
    score: round(score, 2),
    label,
    reasons,
  };
}

export function computeSustainability({ aggressiveness = null, distributionQuality = null, behavior = {}, confidence = null } = {}) {
  const loggingCoverageScore = Number(behavior?.loggingCoverage?.score ?? 0);
  const consistencyScore = behavior?.calorieConsistency?.score;
  const consistencyForSustainability = consistencyScore === null || consistencyScore === undefined ? 40 : Number(consistencyScore);

  const score =
    Number(aggressiveness?.score || 0) * 0.30 +
    Number(distributionQuality?.score || 0) * 0.20 +
    loggingCoverageScore * 0.20 +
    consistencyForSustainability * 0.20 +
    Number(confidence?.score || 0) * 0.10;

  const roundedScore = round(score, 2);
  let label = 'unsustainable';
  if (roundedScore >= 85) label = 'highly_sustainable';
  else if (roundedScore >= 70) label = 'sustainable';
  else if (roundedScore >= 50) label = 'fragile';

  return {
    score: roundedScore,
    label,
  };
}

function buildRecommendationRationale(type, context = {}) {
  const parts = [];

  if (type === 'fix_target_first') {
    parts.push('Current targets are not reliable enough for normal adaptive analysis.');
  } else if (type === 'improve_logging_first') {
    parts.push('Recent logging coverage is too limited for a confident recommendation.');
  } else if (type === 'consider_raising_calories') {
    parts.push('The current cut looks more aggressive than the recent execution quality comfortably supports.');
  } else if (type === 'consider_lowering_calories') {
    parts.push('Recent trend and target setup suggest the calorie target may need adjustment for the stated goal.');
  } else if (type === 'keep_current_target') {
    parts.push('Current targets appear viable and reasonably sustainable based on recent execution.');
  } else if (type === 'consider_revised_recommendation') {
    parts.push('Current targets remain viable, but they are meaningfully misaligned from the engine recommendation.');
  }

  if (context?.viability?.status === 'questionable') {
    parts.push('Some target inputs remain questionable, so confidence is reduced.');
  }

  return parts.join(' ');
}

export function buildAdaptiveRecommendation({ viability = null, targetAnalysis = null, targets = null } = {}) {
  const goal = normalizeGoalValue(targetAnalysis?.analysisGoal || targets?.active?.goal || targets?.recommended?.goal);
  const alignmentLabel = targets?.alignment?.overall?.label || null;
  const confidenceLabel = targetAnalysis?.confidence?.label || 'very_low';
  const sustainabilityLabel = targetAnalysis?.sustainability?.label || 'unsustainable';
  const aggressivenessLabel = targetAnalysis?.aggressiveness?.label || 'unknown';
  const distributionLabel = targetAnalysis?.distributionQuality?.label || 'poor';
  const trend = targetAnalysis?.weightTrend || {};

  let type = 'fix_target_first';

  if (
    viability?.status === 'invalid' ||
    distributionLabel === 'poor' ||
    Number(targets?.active?.kcal || 0) < Number(targets?.safeguards?.calorieFloor || 0) ||
    Number(targets?.active?.proteinG || 0) < Number(targets?.safeguards?.proteinFloor || 0)
  ) {
    type = 'fix_target_first';
  } else if (
    viability?.status !== 'invalid' &&
    Number(targetAnalysis?.loggingCoverageScore ?? 0) < 35 &&
    ['low', 'very_low'].includes(confidenceLabel)
  ) {
    type = 'improve_logging_first';
  } else if (
    goal === 'cut' &&
    ['aggressive', 'very_aggressive'].includes(aggressivenessLabel) &&
    ['fragile', 'unsustainable'].includes(sustainabilityLabel) &&
    distributionLabel !== 'poor'
  ) {
    type = 'consider_raising_calories';
  } else if (
    (
      goal === 'cut' &&
      aggressivenessLabel === 'conservative' &&
      ['flat', 'up'].includes(trend?.direction)
    ) ||
    (
      goal === 'gain' &&
      aggressivenessLabel === 'very_aggressive' &&
      trend?.direction === 'up'
    )
  ) {
    if (['moderate', 'high'].includes(confidenceLabel)) {
      type = 'consider_lowering_calories';
    }
  }

  if (
    type === 'fix_target_first' &&
    viability?.status === 'valid' &&
    ['sustainable', 'highly_sustainable'].includes(sustainabilityLabel) &&
    alignmentLabel !== 'strongly_misaligned' &&
    ['moderate', 'high'].includes(confidenceLabel)
  ) {
    type = 'keep_current_target';
  }

  if (
    type === 'fix_target_first' &&
    viability?.status !== 'invalid' &&
    ['materially_misaligned', 'strongly_misaligned'].includes(alignmentLabel) &&
    ['moderate', 'high'].includes(confidenceLabel)
  ) {
    type = 'consider_revised_recommendation';
  }

  if (
    type === 'fix_target_first' &&
    viability?.status === 'valid' &&
    ['sustainable', 'highly_sustainable'].includes(sustainabilityLabel) &&
    alignmentLabel !== 'strongly_misaligned' &&
    ['moderate', 'high'].includes(confidenceLabel)
  ) {
    type = 'keep_current_target';
  }

  const suggestedChanges = type === 'consider_revised_recommendation'
    ? {
        kcal: targets?.recommended?.kcal ?? null,
        proteinG: targets?.recommended?.proteinG ?? null,
        carbsG: targets?.recommended?.carbsG ?? null,
        fatG: targets?.recommended?.fatG ?? null,
      }
    : null;

  return {
    type,
    confidence: targetAnalysis?.confidence || null,
    rationale: buildRecommendationRationale(type, { viability, targetAnalysis }),
    suggestedChanges,
  };
}

export function buildSuggestedAdjustment({ recommendation = null, targets = null, targetAnalysis = null, todayKey = '' } = {}) {
  const active = targets?.active || null;
  const recommended = targets?.recommended || null;
  const confidence = targetAnalysis?.confidence || null;

  if (!active || !recommendation?.type) {
    return null;
  }

  const deltaStep = recommendation.type === 'consider_raising_calories' ? 150 : 100;
  const goal = normalizeGoalValue(active?.goal || recommended?.goal);

  if (recommendation.type === 'consider_raising_calories') {
    const nextKcal = Number(active.kcal || 0) + deltaStep;
    const adjustedMacros = buildEngineMacroRecommendations({
      goal,
      currentWeightKg: targets?.recommended?.referenceWeightKg || 0,
      targetWeightKg: targets?.recommended?.referenceWeightKg || 0,
      suggestedCalories: nextKcal,
    });

    return {
      type: 'raise_calories',
      effectiveDate: todayKey || null,
      changes: {
        kcal: nextKcal,
        proteinG: Math.max(Number(active.proteinG || 0), Number(adjustedMacros.proteinG || 0)),
        carbsG: adjustedMacros.carbsG,
        fatG: adjustedMacros.fatG,
      },
      confidence,
      reason: 'Raise calories modestly while preserving protein support.',
    };
  }

  if (recommendation.type === 'consider_lowering_calories') {
    const nextKcal = Math.max(Number(active.kcal || 0) - deltaStep, Number(targets?.safeguards?.calorieFloor || 0), CALORIE_HARD_MIN);
    const adjustedMacros = buildEngineMacroRecommendations({
      goal,
      currentWeightKg: targets?.recommended?.referenceWeightKg || 0,
      targetWeightKg: targets?.recommended?.referenceWeightKg || 0,
      suggestedCalories: nextKcal,
    });

    return {
      type: 'lower_calories',
      effectiveDate: todayKey || null,
      changes: {
        kcal: nextKcal,
        proteinG: Math.max(Number(active.proteinG || 0), Number(adjustedMacros.proteinG || 0)),
        carbsG: adjustedMacros.carbsG,
        fatG: adjustedMacros.fatG,
      },
      confidence,
      reason: 'Tighten calories modestly while keeping protein protected.',
    };
  }

  if (recommendation.type === 'consider_revised_recommendation' && recommended) {
    return {
      type: 'accept_recommended_targets',
      effectiveDate: todayKey || null,
      changes: {
        kcal: recommended.kcal,
        proteinG: recommended.proteinG,
        carbsG: recommended.carbsG,
        fatG: recommended.fatG,
      },
      confidence,
      reason: 'Move back toward the engine recommendation for a cleaner target setup.',
    };
  }

  if (recommendation.type === 'fix_target_first') {
    const repairedMacros = buildEngineMacroRecommendations({
      goal,
      currentWeightKg: targets?.recommended?.referenceWeightKg || 0,
      targetWeightKg: targets?.recommended?.referenceWeightKg || 0,
      suggestedCalories: Math.max(Number(active.kcal || 0), Number(targets?.safeguards?.calorieFloor || 0), CALORIE_HARD_MIN),
    });

    return {
      type: 'repair_macro_distribution',
      effectiveDate: todayKey || null,
      changes: {
        kcal: repairedMacros.kcal,
        proteinG: repairedMacros.proteinG,
        carbsG: repairedMacros.carbsG,
        fatG: repairedMacros.fatG,
      },
      confidence,
      reason: 'Repair the target setup first before relying on adaptive guidance.',
    };
  }

  return {
    type: 'hold_current_targets',
    effectiveDate: todayKey || null,
    changes: {
      kcal: Number(active.kcal || 0),
      proteinG: Number(active.proteinG || 0),
      carbsG: Number(active.carbsG || 0),
      fatG: Number(active.fatG || 0),
    },
    confidence,
    reason: 'Current targets are acceptable to hold for now.',
  };
}


function resolveExecutionIntakeBasis({ execution = null, targets = null } = {}) {
  const actualAverage = Number(execution?.actual?.averageLoggedKcal || 0);
  const plannedAverage = Number(execution?.planned?.averageTargetKcal || targets?.active?.kcal || 0);
  const canUseActualIntake = Boolean(execution?.reliability?.canUseActualIntake && actualAverage > 0);

  return {
    basis: canUseActualIntake ? 'actual_logged_intake' : 'planned_target_fallback',
    averageIntakeKcal: canUseActualIntake ? actualAverage : plannedAverage,
    actualAverageLoggedKcal: actualAverage || null,
    plannedAverageTargetKcal: plannedAverage || null,
    reliability: execution?.reliability || null,
    deltas: execution?.deltas || null,
  };
}

function buildExecutionDiagnostics({ analysisGoal = '', phaseInterpretation = null, executionBasis = null } = {}) {
  const diagnostics = [];
  const basis = executionBasis?.basis || 'planned_target_fallback';
  const energyState = phaseInterpretation?.energy?.energyState || '';

  if (basis === 'actual_logged_intake') {
    diagnostics.push('actual_logged_intake_used_for_phase_energy');
  } else {
    diagnostics.push('planned_target_used_for_phase_energy');
  }

  if (basis === 'actual_logged_intake' && analysisGoal === 'cut' && energyState === 'surplus') {
    diagnostics.push('execution_actual_surplus_against_cut');
  }

  if (basis === 'actual_logged_intake' && analysisGoal === 'gain' && energyState === 'deficit') {
    diagnostics.push('execution_actual_deficit_against_gain');
  }

  if (executionBasis?.reliability && !executionBasis.reliability.canUseActualIntake) {
    diagnostics.push('execution_data_not_reliable_for_actual_intake');
  }

  return Array.from(new Set(diagnostics));
}


function buildAdaptiveMetabolismContext(metabolism = null) {
  if (!metabolism || typeof metabolism !== 'object') return null;

  return {
    status: metabolism.status || 'insufficient',
    formulaTdee: metabolism.formulaTdee ?? null,
    observedTdeeEstimate: metabolism.observedTdeeEstimate ?? null,
    confidence: metabolism.confidence || 'insufficient',
    confidenceScore: metabolism.confidenceScore ?? 0,
    differenceFromFormulaKcal: metabolism.differenceFromFormulaKcal ?? null,
    differenceFromFormulaPercent: metabolism.differenceFromFormulaPercent ?? null,
    evidenceWindow: metabolism.evidenceWindow || null,
    energyBalance: metabolism.energyBalance || null,
    dataQuality: metabolism.dataQuality || null,
    recommendedUse: metabolism.recommendedUse || 'formula_tdee_only',
    canInformRecommendations: Boolean(metabolism.canInformRecommendations),
    canOverrideFormulaTdee: false,
    canTriggerTargetChangeAlone: false,
    evidenceIds: Array.isArray(metabolism.evidenceIds) ? metabolism.evidenceIds : [],
    signalIds: Array.isArray(metabolism.signalIds) ? metabolism.signalIds : [],
    reasons: Array.isArray(metabolism.reasons) ? metabolism.reasons : [],
  };
}

export function computeAdaptiveTargetAnalysis({
  profile = {},
  physiology = {},
  targets = {},
  behavior = {},
  progress = {},
  execution = null,
  metabolism = null,
  programPhaseContext = null,
} = {}) {
  const viability = computeAdaptiveViability({
    activeTarget: targets?.active,
    profile,
    physiology,
    behavior,
    progress,
  });
  const analysisGoal = getEffectiveAnalysisGoal({
    programPhaseContext,
    activeTarget: targets?.active,
    fallbackGoal: profile?.goal,
  });
  const executionBasis = resolveExecutionIntakeBasis({ execution, targets });
  const phaseInterpretation = buildProgramPhaseInterpretation({
    programPhaseContext,
    activeTarget: targets?.active,
    averageIntakeKcal: executionBasis.averageIntakeKcal,
    tdee: physiology?.tdee,
    weightTrend: progress?.weightTrend,
  });

  if (!viability.canAnalyze) {
    return {
      viability,
      targetAnalysis: null,
      metabolism: buildAdaptiveMetabolismContext(metabolism),
      recommendation: buildAdaptiveRecommendation({ viability, targetAnalysis: null, targets }),
      suggestedAdjustment: buildSuggestedAdjustment({ recommendation: { type: 'fix_target_first' }, targets, targetAnalysis: null }),
    };
  }

  const aggressiveness = computeAggressiveness({
    activeTarget: targets?.active,
    physiology,
    goal: analysisGoal,
  });
  const distributionQuality = computeDistributionQuality({
    activeTarget: targets?.active,
    recommended: targets?.recommended,
    profile,
    safeguards: targets?.safeguards,
  });
  const confidence = computeAdaptiveConfidence({ viability, behavior, progress });
  const sustainability = computeSustainability({ aggressiveness, distributionQuality, behavior, confidence });
  const weightTrend = progress?.weightTrend || null;
  const expectedTrendDirection = getGoalExpectedTrend(analysisGoal);
  const notes = [];

  const executionDiagnostics = buildExecutionDiagnostics({
    analysisGoal,
    phaseInterpretation,
    executionBasis,
  });

  if (phaseInterpretation.hasActivePhase) {
    notes.push(`program_phase:${phaseInterpretation.phaseType}`);
    if (phaseInterpretation.energy?.alignment) {
      notes.push(`phase_energy:${phaseInterpretation.energy.alignment}`);
    }
    if (phaseInterpretation.weightTrend?.alignment && phaseInterpretation.weightTrend.alignment !== 'unknown') {
      notes.push(`phase_weight_trend:${phaseInterpretation.weightTrend.alignment}`);
    }
  }

  executionDiagnostics.forEach((diagnostic) => notes.push(diagnostic));

  if (weightTrend?.ready && expectedTrendDirection && weightTrend.direction !== expectedTrendDirection) {
    notes.push('weight_trend_not_matching_goal_expectation');
  }
  if (targets?.alignment?.overall?.label) {
    notes.push(`alignment:${targets.alignment.overall.label}`);
  }

  const targetAnalysis = {
    basedOn: phaseInterpretation.hasActivePhase ? 'active_program_phase' : 'active_target',
    analysisGoal,
    programPhase: phaseInterpretation,
    aggressiveness,
    sustainability,
    distributionQuality,
    confidence,
    metabolism: buildAdaptiveMetabolismContext(metabolism),
    execution: {
      basis: executionBasis.basis,
      averageIntakeKcal: executionBasis.averageIntakeKcal || null,
      actualAverageLoggedKcal: executionBasis.actualAverageLoggedKcal,
      plannedAverageTargetKcal: executionBasis.plannedAverageTargetKcal,
      reliability: executionBasis.reliability
        ? {
            confidence: executionBasis.reliability.confidence,
            loggingCoverage: executionBasis.reliability.loggingCoverage,
            loggedDays: executionBasis.reliability.loggedDays,
            totalDays: executionBasis.reliability.totalDays,
            canUseActualIntake: executionBasis.reliability.canUseActualIntake,
            canJudgeExecution: executionBasis.reliability.canJudgeExecution,
            reasons: executionBasis.reliability.reasons || [],
          }
        : null,
      deltas: executionBasis.deltas,
      diagnostics: executionDiagnostics,
    },
    weightTrend: weightTrend
      ? {
          ready: weightTrend.ready,
          direction: weightTrend.direction,
          latest7DayAvg: weightTrend.latest7DayAvg,
          prior7DayAvg: weightTrend.prior7DayAvg,
          deltaKg: weightTrend.deltaKg,
          deltaPercent: weightTrend.deltaPercent,
        }
      : null,
    notes,
    loggingCoverageScore: Number(behavior?.loggingCoverage?.score ?? 0),
  };

  const recommendation = buildAdaptiveRecommendation({ viability, targetAnalysis, targets });
  const suggestedAdjustment = buildSuggestedAdjustment({ recommendation, targets, targetAnalysis, todayKey: '' });

  return {
    viability,
    targetAnalysis,
    metabolism: buildAdaptiveMetabolismContext(metabolism),
    recommendation,
    suggestedAdjustment,
  };
}

export function computeAdaptive({
  profile = {},
  physiology = {},
  targets = {},
  behavior = {},
  progress = {},
  execution = null,
  metabolism = null,
  programPhaseContext = null,
  todayKey = '',
} = {}) {
  const result = computeAdaptiveTargetAnalysis({
    profile,
    physiology,
    targets,
    behavior,
    progress,
    execution,
    metabolism,
    programPhaseContext,
  });

  return {
    viability: result.viability,
    targetAnalysis: result.targetAnalysis,
    metabolism: result.metabolism || buildAdaptiveMetabolismContext(metabolism),
    recommendation: result.recommendation,
    suggestedAdjustment: result.suggestedAdjustment
      ? {
          ...result.suggestedAdjustment,
          effectiveDate: todayKey || result.suggestedAdjustment.effectiveDate || null,
        }
      : null,
  };
}
