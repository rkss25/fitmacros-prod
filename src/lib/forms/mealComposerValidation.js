function isBlank(value) {
  return String(value ?? '').trim() === '';
}

function toFiniteNumber(value) {
  const numericValue = Number(value);
  return Number.isFinite(numericValue) ? numericValue : null;
}

export function hasRequiredMealComposerNutrition(form = {}, options = {}) {
  const {
    caloriesKey = 'kcal',
    servingsKey = Object.prototype.hasOwnProperty.call(form, 'servings') && !isBlank(form.servings)
      ? 'servings'
      : 'defaultServings',
  } = options;

  const requiredNumberKeys = [servingsKey, 'proteinG', 'carbsG', 'fatG', caloriesKey];
  const hasRequiredNumbers = requiredNumberKeys.every((key) => {
    if (!key || isBlank(form[key])) {
      return false;
    }

    return toFiniteNumber(form[key]) !== null;
  });

  if (!hasRequiredNumbers) {
    return false;
  }

  const servings = toFiniteNumber(form[servingsKey]);
  const calories = toFiniteNumber(form[caloriesKey]);

  return servings > 0 && calories > 0;
}

export function hasRequiredMealComposerDetails(form = {}, options = {}) {
  if (isBlank(form.name)) {
    return false;
  }

  if (isBlank(form.category)) {
    return false;
  }

  return hasRequiredMealComposerNutrition(form, options);
}
