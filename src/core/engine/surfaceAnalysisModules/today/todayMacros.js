import { round } from '../shared.js';

export function summarizeMacroState({ remaining = {} } = {}) {
  const protein = Number(remaining.proteinG || 0);
  const carbs = Number(remaining.carbsG || 0);
  const fat = Number(remaining.fatG || 0);

  return {
    protein,
    carbs,
    fat,
    proteinOver: protein < -20,
    proteinLow: protein > 25,
    fatOver: fat < -8,
    fatTight: fat >= 0 && fat <= 12,
    carbsMeaningful: carbs > 35,
  };
}


