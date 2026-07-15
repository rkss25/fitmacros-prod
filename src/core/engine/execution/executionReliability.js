function toFiniteNumber(value, fallback = 0) {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : fallback;
}

function round(value, precision = 0) {
  const factor = 10 ** precision;
  return Math.round(toFiniteNumber(value, 0) * factor) / factor;
}

function getLoggedDayVolumeScore(loggedDays = 0) {
  const safeLoggedDays = Math.max(round(loggedDays, 0), 0);

  if (safeLoggedDays >= 14) return 100;
  if (safeLoggedDays >= 7) return 75;
  if (safeLoggedDays >= 3) return 45;
  if (safeLoggedDays > 0) return 20;
  return 0;
}

export function getExecutionReliabilityConfidence(score = 0, loggedDays = 0) {
  const safeScore = Math.max(Math.min(round(score, 0), 100), 0);
  const safeLoggedDays = Math.max(round(loggedDays, 0), 0);

  if (!safeLoggedDays || safeScore <= 0) return 'none';
  if (safeScore >= 80 && safeLoggedDays >= 14) return 'high';
  if (safeScore >= 60 && safeLoggedDays >= 7) return 'moderate';
  if (safeScore >= 35 && safeLoggedDays >= 3) return 'low';
  return 'very_low';
}

export function buildExecutionReliability({
  loggingCoverage = null,
  loggedDays = 0,
  totalDays = 0,
  targetSnapshotCoverage = null,
  physiologySnapshotCoverage = null,
} = {}) {
  const safeTotalDays = Math.max(round(totalDays, 0), 0);
  const safeLoggedDays = Math.max(round(loggedDays, 0), 0);
  const resolvedCoverage = loggingCoverage === null || loggingCoverage === undefined
    ? (safeTotalDays ? round((safeLoggedDays / safeTotalDays) * 100, 0) : 0)
    : Math.max(Math.min(round(loggingCoverage, 0), 100), 0);
  const volumeScore = getLoggedDayVolumeScore(safeLoggedDays);
  const score = Math.max(Math.min(round((resolvedCoverage * 0.7) + (volumeScore * 0.3), 0), 100), 0);
  const confidence = getExecutionReliabilityConfidence(score, safeLoggedDays);
  const reasons = [];

  if (!safeTotalDays) {
    reasons.push('no_execution_range');
  }
  if (!safeLoggedDays) {
    reasons.push('no_logged_days');
  } else if (safeLoggedDays < 3) {
    reasons.push('insufficient_logged_days');
  } else if (safeLoggedDays < 7) {
    reasons.push('limited_logged_days');
  } else if (safeLoggedDays >= 14) {
    reasons.push('strong_logged_day_volume');
  } else {
    reasons.push('sufficient_logged_day_volume');
  }

  if (resolvedCoverage < 35) {
    reasons.push('low_logging_coverage');
  } else if (resolvedCoverage < 60) {
    reasons.push('limited_logging_coverage');
  } else if (resolvedCoverage >= 80) {
    reasons.push('strong_logging_coverage');
  } else {
    reasons.push('sufficient_logging_coverage');
  }

  if (targetSnapshotCoverage !== null && targetSnapshotCoverage !== undefined && Number(targetSnapshotCoverage) > 0 && Number(targetSnapshotCoverage) < 60) {
    reasons.push('partial_target_snapshot_coverage');
  }
  if (physiologySnapshotCoverage !== null && physiologySnapshotCoverage !== undefined && Number(physiologySnapshotCoverage) > 0 && Number(physiologySnapshotCoverage) < 60) {
    reasons.push('partial_physiology_snapshot_coverage');
  }

  const canUseActualIntake = safeLoggedDays >= 7 && resolvedCoverage >= 60;
  const canJudgeExecution = safeLoggedDays >= 3 && resolvedCoverage >= 35;

  return {
    score,
    confidence,
    loggingCoverage: resolvedCoverage,
    loggedDays: safeLoggedDays,
    totalDays: safeTotalDays,
    targetSnapshotCoverage: targetSnapshotCoverage ?? null,
    physiologySnapshotCoverage: physiologySnapshotCoverage ?? null,
    canUseActualIntake,
    canJudgeExecution,
    reasons: Array.from(new Set(reasons)),
  };
}
