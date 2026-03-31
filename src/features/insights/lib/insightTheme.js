export const macroColors = Object.freeze({
  kcal: 'var(--macro-kcal)',
  protein: 'var(--macro-protein)',
  carbs: 'var(--macro-carbs)',
  fat: 'var(--macro-fat)',
});

export const insightSemanticColors = Object.freeze({
  positive: 'var(--success)',
  caution: 'var(--warning)',
  negative: 'var(--danger)',
  premium: 'var(--premium)',
  neutral: 'var(--accent)',
});

export function getScoreTone(score = 0) {
  const numeric = Number(score || 0);
  if (numeric >= 85) return insightSemanticColors.positive;
  if (numeric >= 65) return insightSemanticColors.premium;
  if (numeric >= 45) return insightSemanticColors.caution;
  return insightSemanticColors.negative;
}

export function getConfidenceTone(confidence = 0) {
  const numeric = Number(confidence || 0);
  if (numeric >= 85) {
    return { label: 'High confidence', color: insightSemanticColors.positive };
  }
  if (numeric >= 65) {
    return { label: 'Moderate confidence', color: insightSemanticColors.premium };
  }
  return { label: 'Build more signal', color: insightSemanticColors.caution };
}
