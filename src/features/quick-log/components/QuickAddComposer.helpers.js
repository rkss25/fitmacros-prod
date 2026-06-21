export function calculateQuickAddMacroCalories(form = {}) {
  const protein = Number(form.proteinG || 0);
  const carbs = Number(form.carbsG || 0);
  const fat = Number(form.fatG || 0);

  return protein * 4 + carbs * 4 + fat * 9;
}

function parseFiniteNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

export function shouldTreatInitialCaloriesAsManual(initialForm = {}) {
  const rawCalories = String(initialForm?.kcal ?? '').trim();
  if (!rawCalories) return false;

  const calories = parseFiniteNumber(rawCalories);
  if (calories === null) return false;

  const macroCalories = calculateQuickAddMacroCalories(initialForm);
  if (calories <= 0 && macroCalories > 0) return false;

  return true;
}

export function resolveQuickAddCaloriesForSave(form = {}, recommendedCalories = 0) {
  const calories = parseFiniteNumber(form?.kcal);
  if (calories !== null && calories > 0) return String(form.kcal);

  const recommended = Number(recommendedCalories || 0);
  if (Number.isFinite(recommended) && recommended > 0) return String(recommended);

  return String(form?.kcal || '0');
}
