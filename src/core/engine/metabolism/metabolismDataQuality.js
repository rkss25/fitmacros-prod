function toFiniteNumber(value, fallback = 0) {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : fallback;
}

function clamp(value, min = 0, max = 100) {
  return Math.min(Math.max(toFiniteNumber(value, 0), min), max);
}

function round(value, precision = 0) {
  const factor = 10 ** precision;
  return Math.round(toFiniteNumber(value, 0) * factor) / factor;
}

export function getMetabolismDataQualityLabel(score = 0) {
  const safeScore = clamp(score);
  if (safeScore >= 85) return 'strong';
  if (safeScore >= 65) return 'good';
  if (safeScore >= 40) return 'limited';
  if (safeScore > 0) return 'weak';
  return 'none';
}

export function getObservedTdeeConfidence({
  status = 'insufficient',
  score = 0,
  totalDays = 0,
  loggedDays = 0,
  weightEntryCount = 0,
} = {}) {
  if (status !== 'available') return 'insufficient';

  const safeScore = clamp(score);
  const safeTotalDays = Math.max(round(totalDays, 0), 0);
  const safeLoggedDays = Math.max(round(loggedDays, 0), 0);
  const safeWeightEntries = Math.max(round(weightEntryCount, 0), 0);

  if (safeScore >= 90 && safeTotalDays >= 21 && safeLoggedDays >= 16 && safeWeightEntries >= 10) {
    return 'high';
  }
  if (safeScore >= 68) return 'moderate';
  return 'low';
}

function getNoiseScore(weightResidualStdDevKg = null) {
  if (weightResidualStdDevKg === null || weightResidualStdDevKg === undefined) return 0;
  const residual = Math.max(toFiniteNumber(weightResidualStdDevKg, 0), 0);
  if (residual <= 0.15) return 100;
  if (residual <= 0.3) return 85;
  if (residual <= 0.5) return 65;
  if (residual <= 0.75) return 40;
  return 15;
}

export function buildMetabolismDataQuality({
  status = 'insufficient',
  loggingCoverage = 0,
  loggedDays = 0,
  totalDays = 0,
  weightEntryCount = 0,
  earlyWindowEntryCount = 0,
  lateWindowEntryCount = 0,
  weightResidualStdDevKg = null,
  targetChangeCount = 0,
  physiologyChangeCount = 0,
  reasons = [],
} = {}) {
  const safeTotalDays = Math.max(round(totalDays, 0), 0);
  const safeLoggedDays = Math.max(round(loggedDays, 0), 0);
  const safeWeightEntries = Math.max(round(weightEntryCount, 0), 0);
  const safeEarlyEntries = Math.max(round(earlyWindowEntryCount, 0), 0);
  const safeLateEntries = Math.max(round(lateWindowEntryCount, 0), 0);
  const safeCoverage = clamp(loggingCoverage);
  const safeTargetChanges = Math.max(round(targetChangeCount, 0), 0);
  const safePhysiologyChanges = Math.max(round(physiologyChangeCount, 0), 0);

  const loggedVolumeScore = clamp((safeLoggedDays / 21) * 100);
  const windowScore = clamp((safeTotalDays / 21) * 100);
  const weightVolumeScore = clamp((safeWeightEntries / 14) * 100);
  const distributionScore = (
    clamp((safeEarlyEntries / 4) * 100) +
    clamp((safeLateEntries / 4) * 100)
  ) / 2;
  const noiseScore = getNoiseScore(weightResidualStdDevKg);

  let score =
    safeCoverage * 0.25 +
    loggedVolumeScore * 0.15 +
    windowScore * 0.15 +
    weightVolumeScore * 0.15 +
    distributionScore * 0.10 +
    noiseScore * 0.20;

  if (safeTargetChanges > 0) {
    score -= Math.min(safeTargetChanges * 20, 30);
  }
  if (safePhysiologyChanges > 0) {
    score -= Math.min(safePhysiologyChanges * 10, 20);
  }
  if (status === 'rejected') {
    score = Math.min(score, 25);
  }
  if (status === 'insufficient') {
    score = Math.min(score, 35);
  }

  score = round(clamp(score), 0);
  const qualityReasons = Array.from(new Set(Array.isArray(reasons) ? reasons.filter(Boolean) : []));

  if (safeTotalDays < 21) qualityReasons.push('observed_tdee_window_below_21_days');
  if (safeLoggedDays < 16) qualityReasons.push('observed_tdee_logged_day_volume_below_high_confidence');
  if (safeWeightEntries < 10) qualityReasons.push('observed_tdee_weight_entry_volume_below_high_confidence');
  if (weightResidualStdDevKg !== null && weightResidualStdDevKg !== undefined && Number(weightResidualStdDevKg) > 0.5) {
    qualityReasons.push('observed_tdee_weight_noise_elevated');
  }
  if (safeTargetChanges > 0) qualityReasons.push('observed_tdee_target_changed_within_window');
  if (safePhysiologyChanges > 0) qualityReasons.push('observed_tdee_physiology_changed_within_window');

  return {
    label: getMetabolismDataQualityLabel(score),
    score,
    loggingCoverage: safeCoverage,
    loggedDays: safeLoggedDays,
    totalDays: safeTotalDays,
    weightEntryCount: safeWeightEntries,
    earlyWindowEntryCount: safeEarlyEntries,
    lateWindowEntryCount: safeLateEntries,
    weightResidualStdDevKg: weightResidualStdDevKg === null || weightResidualStdDevKg === undefined
      ? null
      : round(weightResidualStdDevKg, 3),
    targetChangeCount: safeTargetChanges,
    physiologyChangeCount: safePhysiologyChanges,
    reasons: Array.from(new Set(qualityReasons)),
  };
}
