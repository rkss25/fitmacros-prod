export function round(value) {
  return Math.round(Number(value || 0));
}

export function formatSignedGrams(value) {
  const normalized = round(value);
  return `${normalized > 0 ? '+' : ''}${normalized}g`;
}

export function getMacroLabel(key) {
  if (key === 'protein') return 'protein';
  if (key === 'carbs') return 'carbs';
  if (key === 'fat') return 'fat';
  return 'macros';
}

export function clampToPositive(value) {
  return Math.max(round(value), 0);
}

export function getGoalProfile(goal = 'maintain') {
  if (goal === 'cut') {
    return {
      goal: 'cut',
      closedKcalThreshold: 120,
      nearlyClosedKcalThreshold: 260,
      constrainedKcalThreshold: 550,
      allowedTemplateCalorieOvershoot: 20,
      templateMinRemainingKcal: 180,
      fatOverThreshold: -10,
      proteinOverThreshold: -35,
      summaryTone: 'warning',
    };
  }

  if (goal === 'gain') {
    return {
      goal: 'gain',
      closedKcalThreshold: 90,
      nearlyClosedKcalThreshold: 220,
      constrainedKcalThreshold: 500,
      allowedTemplateCalorieOvershoot: 70,
      templateMinRemainingKcal: 220,
      fatOverThreshold: -12,
      proteinOverThreshold: -45,
      summaryTone: 'positive',
    };
  }

  return {
    goal: 'maintain',
    closedKcalThreshold: 100,
    nearlyClosedKcalThreshold: 240,
    constrainedKcalThreshold: 520,
    allowedTemplateCalorieOvershoot: 40,
    templateMinRemainingKcal: 180,
    fatOverThreshold: -12,
    proteinOverThreshold: -40,
    summaryTone: 'info',
  };
}
