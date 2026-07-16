import { round, getGoalProfile } from '../shared.js';
import { summarizeMacroState } from './todayMacros.js';

export function classifyTodayState({ remaining = {}, goal = 'maintain' } = {}) {
  const goalProfile = getGoalProfile(goal);
  const remainingKcal = Number(remaining.kcal || 0);

  if (remainingKcal <= goalProfile.closedKcalThreshold) {
    return 'closed';
  }

  if (remainingKcal <= goalProfile.nearlyClosedKcalThreshold) {
    return 'nearly_closed';
  }

  if (remainingKcal <= goalProfile.constrainedKcalThreshold) {
    return 'constrained';
  }

  return 'open';
}


export function inferApproximateTdeeFromTarget({ targetKcal = 0, goal = 'maintain' } = {}) {
  const kcal = Number(targetKcal || 0);
  if (kcal <= 0) return 0;
  if (goal === 'cut') return round(kcal + 300);
  if (goal === 'gain') return round(Math.max(kcal - 250, 0));
  return round(kcal);
}


export function getTodayTdeeContext({ remaining = {}, targetKcal = 0, tdee = 0, goal = 'maintain' } = {}) {
  const resolvedTargetKcal = Number(targetKcal || 0);
  const resolvedTdee = Number(tdee || 0) || inferApproximateTdeeFromTarget({ targetKcal: resolvedTargetKcal, goal });

  if (resolvedTargetKcal <= 0 || resolvedTdee <= 0) {
    return null;
  }

  const consumedKcal = resolvedTargetKcal - Number(remaining.kcal || 0);
  return {
    consumedKcal: round(consumedKcal),
    tdeeGap: round(resolvedTdee - consumedKcal),
    tdee: round(resolvedTdee),
  };
}


export function shouldCarryConstrainedRoom({ remaining = {}, goal = 'maintain', state = 'open' } = {}) {
  if (state !== 'constrained' || goal === 'gain') {
    return false;
  }

  const macros = summarizeMacroState({ remaining });
  const goalProfile = getGoalProfile(goal);
  const remainingKcal = Number(remaining.kcal || 0);

  return (
    macros.carbsMeaningful
    && !macros.proteinLow
    && !macros.fatOver
    && remainingKcal <= goalProfile.nearlyClosedKcalThreshold + 120
  );
}

