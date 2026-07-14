export function roundRecommendedCalories(value) {
  const numericValue = Number(value || 0);

  if (!Number.isFinite(numericValue)) {
    return 0;
  }

  return Math.round(numericValue);
}

export function formatRecommendedCalories(value) {
  return String(roundRecommendedCalories(value));
}
