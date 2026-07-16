import { round, clampToPositive, getGoalProfile } from '../shared.js';
import { shouldCarryConstrainedRoom } from './todayState.js';

export function scoreTemplateFit({
  template = {},
  portion = 1,
  remaining = {},
  goal = 'maintain',
  state = 'open',
  actionFamily = 'controlled_finish',
  recurringPattern = null,
  correctionMemory = null,
} = {}) {
  const templateKcal = Number(template?.kcal || 0) * portion;
  const templateProtein = Number(template?.proteinG || 0) * portion;
  const templateCarbs = Number(template?.carbsG || 0) * portion;
  const templateFat = Number(template?.fatG || 0) * portion;
  const goalProfile = getGoalProfile(goal);
  const projectedRemainingKcal = Number(remaining.kcal || 0) - templateKcal;
  const projectedRemainingProtein = Number(remaining.proteinG || 0) - templateProtein;
  const projectedRemainingFat = Number(remaining.fatG || 0) - templateFat;
  const projectedRemainingCarbs = Number(remaining.carbsG || 0) - templateCarbs;
  const remainingKcal = Number(remaining.kcal || 0);

  if (['stop_here', 'defer_to_tomorrow'].includes(actionFamily)) {
    return null;
  }

  if (state === 'closed' || state === 'nearly_closed' || remainingKcal < goalProfile.templateMinRemainingKcal) {
    return null;
  }

  if (shouldCarryConstrainedRoom({ remaining, goal, state })) {
    return null;
  }

  if (templateKcal <= 0 || templateKcal > remainingKcal + goalProfile.allowedTemplateCalorieOvershoot) {
    return null;
  }

  if (goal !== 'gain' && remainingKcal > 0 && Number(template?.kcal || 0) > remainingKcal * 0.7) {
    return null;
  }

  if (goal !== 'gain' && remainingKcal > 0 && templateKcal > remainingKcal * 0.7) {
    return null;
  }

  if (projectedRemainingFat < Math.min(goalProfile.fatOverThreshold, Number(remaining.fatG || 0) - 6)) {
    return null;
  }

  if (Number(remaining.proteinG || 0) <= goalProfile.proteinOverThreshold && templateProtein > 12) {
    return null;
  }

  if (goal !== 'gain' && projectedRemainingKcal < -20) {
    return null;
  }

  if (actionFamily === 'lean_recovery') {
    if (templateFat > Math.max(12, clampToPositive(remaining.fatG) + 4)) {
      return null;
    }
    if (recurringPattern?.patternType === 'protein-carb-crowding' && templateProtein > 22 && templateCarbs < templateProtein) {
      return null;
    }
    if (recurringPattern?.patternType === 'fat-carb-crowding' && templateFat > 10) {
      return null;
    }
  }

  if (actionFamily === 'productive_completion' && goal === 'gain' && templateKcal < Math.min(220, remainingKcal * 0.35)) {
    return null;
  }

  const proteinHelp = Number(remaining.proteinG || 0) > 0 ? Math.min(Number(remaining.proteinG || 0), templateProtein) : 0;
  const carbHelp = Number(remaining.carbsG || 0) > 0 ? Math.min(Number(remaining.carbsG || 0), templateCarbs) : 0;
  const calorieUse = Math.min(Math.max(remainingKcal, 0), templateKcal);

  const calorieOvershootPenalty =
    goal === 'gain'
      ? Math.max(0, -projectedRemainingKcal) * 7
      : Math.max(0, templateKcal - remainingKcal * 0.6) * 0.4;

  const recurringPenalty =
    recurringPattern?.patternType === 'protein-carb-crowding'
      ? Math.max(0, templateProtein - Math.max(templateCarbs, 0)) * 2
      : recurringPattern?.patternType === 'fat-carb-crowding'
        ? Math.max(0, templateFat - 10) * 3
        : 0;

  const actionFamilyBonus =
    actionFamily === 'productive_completion'
      ? templateKcal * 0.04 + proteinHelp * 1.5
      : actionFamily === 'lean_recovery'
        ? carbHelp * 1.2 + Math.max(0, 16 - templateFat) * 2
        : actionFamily === 'controlled_finish'
          ? carbHelp * 0.4
          : 0;

  const addedProteinBurden =
    Number(remaining.proteinG || 0) < 0
      ? Math.max(0, templateProtein - (actionFamily === 'lean_recovery' ? 10 : 6))
      : Math.max(0, -projectedRemainingProtein);

  const score =
    proteinHelp * 4 +
    carbHelp * (goal === 'gain' ? 1.6 : 0.9) +
    calorieUse * (goal === 'gain' ? 0.05 : 0.015) +
    actionFamilyBonus -
    calorieOvershootPenalty -
    recurringPenalty -
    Math.max(0, -projectedRemainingFat) * 10 -
    addedProteinBurden * (Number(remaining.proteinG || 0) < 0 ? 5 : 1.5) -
    Math.max(0, -projectedRemainingCarbs) * 2;

  if (score <= 10) {
    return null;
  }

  return {
    portion,
    score,
    kcal: round(templateKcal),
    proteinG: round(templateProtein),
    carbsG: round(templateCarbs),
    fatG: round(templateFat),
    projectedRemainingKcal: round(projectedRemainingKcal),
    projectedRemainingProtein: round(projectedRemainingProtein),
    projectedRemainingCarbs: round(projectedRemainingCarbs),
    projectedRemainingFat: round(projectedRemainingFat),
  };
}


export function findTemplateSuggestions({ templates = [], remaining = {}, goal = 'maintain', state = 'open', limit = 2, actionFamily = 'controlled_finish', recurringPattern = null } = {}) {
  if (!Array.isArray(templates) || !templates.length) {
    return [];
  }

  const candidates = [];
  const portions = [1, 0.75, 0.5];

  templates.forEach((template) => {
    portions.forEach((portion) => {
      const fit = scoreTemplateFit({ template, portion, remaining, goal, state, actionFamily, recurringPattern });
      if (!fit) return;
      candidates.push({ template, ...fit });
    });
  });

  candidates.sort((left, right) => right.score - left.score);

  // Deduplicate by template id — only keep the best portion per template
  const seen = new Set();
  const unique = [];
  for (const candidate of candidates) {
    if (seen.has(candidate.template.id)) continue;
    seen.add(candidate.template.id);
    unique.push(candidate);
    if (unique.length >= limit) break;
  }

  return unique;
}

