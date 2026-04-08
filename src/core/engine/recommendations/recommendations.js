export function computeRecommendations({ adaptive = null } = {}) {
  if (!adaptive?.recommendation && !adaptive?.suggestedAdjustment) {
    return null;
  }

  return {
    primary: adaptive?.recommendation || null,
    suggestedAdjustment: adaptive?.suggestedAdjustment || null,
  };
}
