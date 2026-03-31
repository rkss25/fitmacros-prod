import {
  getDayEntryCount,
  normalizeDayTotals,
  sortDaySummaries,
} from '../../../domain/dailyLogs';

const WEEKEND_DAY_INDEXES = new Set([0, 6]);
const MACRO_KEYS = ['kcal', 'proteinG', 'carbsG', 'fatG'];
const METRIC_CONFIG = {
  kcal: { label: 'Calories', shortLabel: 'kcal', unit: 'kcal', bandRatio: 0.08 },
  proteinG: {
    label: 'Protein',
    shortLabel: 'protein',
    unit: 'g',
    bandRatio: 0.1,
    floorRatio: 0.9,
  },
  carbsG: { label: 'Carbs', shortLabel: 'carbs', unit: 'g', bandRatio: 0.12 },
  fatG: { label: 'Fat', shortLabel: 'fat', unit: 'g', bandRatio: 0.12 },
};

function safeNumber(value) {
  const numericValue = Number(value || 0);
  return Number.isFinite(numericValue) ? numericValue : 0;
}

function average(values) {
  if (!values.length) {
    return 0;
  }

  return Math.round(
    values.reduce((sum, value) => sum + safeNumber(value), 0) / values.length
  );
}

function sum(values) {
  return Math.round(values.reduce((total, value) => total + safeNumber(value), 0));
}

function formatShortDate(dayId) {
  const [year, month, day] = String(dayId || '')
    .split('-')
    .map(Number);

  if (!year || !month || !day) {
    return String(dayId || '');
  }

  return new Date(year, month - 1, day).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

function getDayType(dayId) {
  const date = new Date(`${dayId}T00:00:00`);
  if (Number.isNaN(date.getTime())) {
    return 'weekday';
  }

  return WEEKEND_DAY_INDEXES.has(date.getDay()) ? 'weekend' : 'weekday';
}

function averageByMetric(days, metricKey) {
  return average(days.map((day) => day.totals?.[metricKey] || 0));
}

function withinBand(actual, target, ratio) {
  const safeTarget = safeNumber(target);
  if (safeTarget <= 0) {
    return false;
  }

  return Math.abs(safeNumber(actual) - safeTarget) <= safeTarget * ratio;
}

function getThirdSplit(items) {
  if (!items.length) {
    return { first: [], middle: [], last: [] };
  }

  const thirdSize = Math.max(1, Math.floor(items.length / 3));
  return {
    first: items.slice(0, thirdSize),
    middle: items.slice(thirdSize, Math.max(items.length - thirdSize, thirdSize)),
    last: items.slice(-thirdSize),
  };
}

function buildWeeklyDrift(days, kcalTarget) {
  const chunks = [];

  for (let index = 0; index < days.length; index += 7) {
    const week = days.slice(index, index + 7);
    const drift = sum(
      week.map((day) => safeNumber(day.totals?.kcal || 0) - safeNumber(kcalTarget))
    );

    chunks.push({
      label: `W${chunks.length + 1}`,
      drift,
      avgKcal: averageByMetric(week, 'kcal'),
    });
  }

  return chunks;
}

function classifyVariability(values, target) {
  if (!values.length || safeNumber(target) <= 0) {
    return 'unknown';
  }

  const avgValue = average(values);
  const variance =
    values.reduce((total, value) => total + (safeNumber(value) - avgValue) ** 2, 0) /
    values.length;
  const standardDeviation = Math.sqrt(variance);
  const ratio = standardDeviation / Math.max(safeNumber(target), 1);

  if (ratio <= 0.08) {
    return 'stable';
  }
  if (ratio <= 0.16) {
    return 'oscillating';
  }
  return 'chaotic';
}

function buildLoggingQuality(days, selectedPeriodDays) {
  const loggedDays = days.length;
  const entryCounts = days.map((day) => getDayEntryCount(day));
  const lowEntryDays = entryCounts.filter((count) => count <= 1).length;
  const suspiciousLowDays = days.filter((day) => {
    const totals = normalizeDayTotals(day?.totals || {});
    return (
      totals.kcal > 0 &&
      totals.kcal < 900 &&
      (totals.proteinG === 0 || totals.carbsG === 0 || totals.fatG === 0)
    );
  }).length;

  const coverage = selectedPeriodDays
    ? Math.round((loggedDays / Math.max(selectedPeriodDays, 1)) * 100)
    : 0;
  const lowEntryRatio = loggedDays ? lowEntryDays / loggedDays : 1;
  const suspiciousRatio = loggedDays ? suspiciousLowDays / loggedDays : 1;

  let confidenceScore = 1;
  confidenceScore *= Math.min(Math.max(coverage / 100, 0.35), 1);
  confidenceScore *= 1 - Math.min(lowEntryRatio * 0.45, 0.25);
  confidenceScore *= 1 - Math.min(suspiciousRatio * 0.5, 0.25);

  const confidence =
    confidenceScore >= 0.82
      ? 'high'
      : confidenceScore >= 0.62
        ? 'medium'
        : 'low';

  return {
    coverage,
    lowEntryDays,
    suspiciousLowDays,
    avgEntries: average(entryCounts),
    confidence,
    confidenceScore: Number(confidenceScore.toFixed(2)),
  };
}

function buildMetricStats(days, targets) {
  const averages = {};
  const deltas = {};
  const hitRates = {};
  const lowDays = {};
  const highDays = {};
  const withinBandDays = {};

  MACRO_KEYS.forEach((metricKey) => {
    const config = METRIC_CONFIG[metricKey];
    const target = safeNumber(targets?.[metricKey] || 0);
    const values = days.map((day) => safeNumber(day.totals?.[metricKey] || 0));
    const averageValue = average(values);

    averages[metricKey] = averageValue;
    deltas[metricKey] = Math.round(averageValue - target);

    if (metricKey === 'proteinG') {
      const floor = target * config.floorRatio;
      const sufficiencyDays = values.filter((value) => value >= floor).length;
      hitRates.proteinFloor = target > 0 ? Math.round((sufficiencyDays / values.length) * 100) : 0;
      withinBandDays[metricKey] = values.filter(
        (value) => value >= floor && value <= target * 1.2
      ).length;
      lowDays[metricKey] = values.filter((value) => value < floor).length;
      highDays[metricKey] = values.filter((value) => value > target * 1.2).length;
      return;
    }

    const withinBandCount = values.filter((value) => withinBand(value, target, config.bandRatio)).length;
    withinBandDays[metricKey] = withinBandCount;
    hitRates[`${metricKey}Band`] = target > 0 ? Math.round((withinBandCount / values.length) * 100) : 0;
    lowDays[metricKey] = values.filter((value) => value < target * (1 - config.bandRatio)).length;
    highDays[metricKey] = values.filter((value) => value > target * (1 + config.bandRatio)).length;
  });

  return {
    averages,
    deltas,
    hitRates,
    lowDays,
    highDays,
    withinBandDays,
  };
}

function buildDayTypeFacts(days) {
  const weekdayDays = days.filter((day) => day.dayType === 'weekday');
  const weekendDays = days.filter((day) => day.dayType === 'weekend');

  const weekday = {
    kcal: averageByMetric(weekdayDays, 'kcal'),
    proteinG: averageByMetric(weekdayDays, 'proteinG'),
    carbsG: averageByMetric(weekdayDays, 'carbsG'),
    fatG: averageByMetric(weekdayDays, 'fatG'),
  };

  const weekend = {
    kcal: averageByMetric(weekendDays, 'kcal'),
    proteinG: averageByMetric(weekendDays, 'proteinG'),
    carbsG: averageByMetric(weekendDays, 'carbsG'),
    fatG: averageByMetric(weekendDays, 'fatG'),
  };

  const driftOptions = [
    { key: 'kcal', delta: weekend.kcal - weekday.kcal },
    { key: 'proteinG', delta: weekend.proteinG - weekday.proteinG },
    { key: 'carbsG', delta: weekend.carbsG - weekday.carbsG },
    { key: 'fatG', delta: weekend.fatG - weekday.fatG },
  ].sort((left, right) => Math.abs(right.delta) - Math.abs(left.delta));

  return {
    weekday,
    weekend,
    strongestDrift: driftOptions[0]?.key || 'kcal',
  };
}

function buildInteractionFacts(metricStats, targets) {
  const { deltas } = metricStats;
  const nearTargetCalories = Math.abs(deltas.kcal) <= safeNumber(targets?.kcal || 0) * 0.06;
  const proteinCovered = (metricStats.hitRates.proteinFloor || 0) >= 70;
  const carbsLow = deltas.carbsG < -Math.max(safeNumber(targets?.carbsG || 0) * 0.12, 18);
  const fatHigh = deltas.fatG > Math.max(safeNumber(targets?.fatG || 0) * 0.1, 8);
  const proteinHigh = deltas.proteinG > Math.max(safeNumber(targets?.proteinG || 0) * 0.18, 18);

  let crowdOutMacro = null;
  let displacedMacro = null;
  let calorieSourceDriver = 'balanced';

  if (nearTargetCalories && carbsLow && fatHigh) {
    crowdOutMacro = 'fatG';
    displacedMacro = 'carbsG';
    calorieSourceDriver = 'fat';
  } else if (nearTargetCalories && carbsLow && proteinHigh) {
    crowdOutMacro = 'proteinG';
    displacedMacro = 'carbsG';
    calorieSourceDriver = 'protein';
  } else if (proteinCovered && carbsLow) {
    calorieSourceDriver = 'carb_underfueling';
  } else if (deltas.kcal > 0 && deltas.fatG > deltas.carbsG) {
    calorieSourceDriver = 'fat';
  } else if (deltas.kcal > 0 && deltas.carbsG > deltas.fatG) {
    calorieSourceDriver = 'carbs';
  }

  return {
    crowdOutMacro,
    displacedMacro,
    calorieSourceDriver,
  };
}

function buildRecoveryFacts(days, targets) {
  const kcalTarget = safeNumber(targets?.kcal || 0);
  const elevatedDays = [];
  let reboundSuccesses = 0;
  let elevatedCarryoverRate = 0;

  days.forEach((day, index) => {
    const kcal = safeNumber(day.totals?.kcal || 0);
    if (kcal <= kcalTarget * 1.08) {
      return;
    }

    elevatedDays.push(index);

    const nextDay = days[index + 1];
    if (!nextDay) {
      return;
    }

    const nextKcal = safeNumber(nextDay.totals?.kcal || 0);
    if (nextKcal <= kcalTarget * 1.02) {
      reboundSuccesses += 1;
    } else {
      elevatedCarryoverRate += 1;
    }
  });

  return {
    reboundRate: elevatedDays.length
      ? Math.round((reboundSuccesses / elevatedDays.length) * 100)
      : 0,
    elevatedCarryoverRate: elevatedDays.length
      ? Math.round((elevatedCarryoverRate / elevatedDays.length) * 100)
      : 0,
  };
}

function buildTrendFacts(days, targets) {
  const calorieSeries = days.map((day) => ({
    label: formatShortDate(day.dayId),
    value: safeNumber(day.totals?.kcal || 0),
    dayId: day.dayId,
  }));

  const macroSeries = days.map((day) => ({
    label: formatShortDate(day.dayId),
    proteinG: safeNumber(day.totals?.proteinG || 0),
    carbsG: safeNumber(day.totals?.carbsG || 0),
    fatG: safeNumber(day.totals?.fatG || 0),
    dayId: day.dayId,
  }));

  const rollingKcal = calorieSeries.map((point, index) => {
    const windowItems = calorieSeries.slice(Math.max(0, index - 6), index + 1);
    return {
      label: point.label,
      value: average(windowItems.map((item) => item.value)),
    };
  });

  const thirds = getThirdSplit(days);
  const firstThirdKcal = averageByMetric(thirds.first, 'kcal');
  const lastThirdKcal = averageByMetric(thirds.last, 'kcal');

  return {
    calorieSeries,
    macroSeries,
    rollingKcal,
    variability: classifyVariability(
      calorieSeries.map((item) => item.value),
      targets?.kcal || 0
    ),
    previousPeriodDelta: Math.round(lastThirdKcal - firstThirdKcal),
    weeklyDrift: buildWeeklyDrift(days, targets?.kcal || 0),
  };
}

export function buildInsightFacts({
  historyDays = [],
  activeTarget = null,
  selectedPeriodDays = 14,
}) {
  const sortedDays = sortDaySummaries(historyDays, 'asc').map((day) => ({
    ...day,
    totals: normalizeDayTotals(day?.totals || {}),
  }));
  const selectedDays = sortedDays.slice(-selectedPeriodDays).map((day) => ({
    ...day,
    dayType: getDayType(day.dayId),
  }));

  const goal = String(activeTarget?.goal || 'maintain');
  const dateRange = {
    start: selectedDays[0]?.dayId || '',
    end: selectedDays[selectedDays.length - 1]?.dayId || '',
  };

  if (!selectedDays.length) {
    return {
      dateRange,
      goal,
      periodDays: selectedPeriodDays,
      loggedDays: 0,
      coverage: 0,
      confidence: { label: 'low', score: 0 },
      avg: { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 },
      targets: {
        kcal: safeNumber(activeTarget?.kcal || 0),
        proteinG: safeNumber(activeTarget?.proteinG || 0),
        carbsG: safeNumber(activeTarget?.carbsG || 0),
        fatG: safeNumber(activeTarget?.fatG || 0),
      },
      deltas: { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 },
      hitRates: { kcalBand: 0, proteinFloor: 0, carbsGBand: 0, fatGBand: 0 },
      lowDays: { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 },
      highDays: { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 },
      withinBandDays: { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 },
      dayType: {
        weekday: { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 },
        weekend: { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 },
        strongestDrift: 'kcal',
      },
      days: [],
      trends: {
        calorieSeries: [],
        macroSeries: [],
        rollingKcal: [],
        variability: 'unknown',
        previousPeriodDelta: 0,
        weeklyDrift: [],
      },
      interactions: {
        crowdOutMacro: null,
        displacedMacro: null,
        calorieSourceDriver: 'balanced',
      },
      recovery: { reboundRate: 0, elevatedCarryoverRate: 0 },
      logging: {
        coverage: 0,
        lowEntryDays: 0,
        suspiciousLowDays: 0,
        avgEntries: 0,
        confidence: 'low',
        confidenceScore: 0,
      },
      totalEntries: 0,
    };
  }

  const targets = {
    kcal: safeNumber(activeTarget?.kcal || 0),
    proteinG: safeNumber(activeTarget?.proteinG || 0),
    carbsG: safeNumber(activeTarget?.carbsG || 0),
    fatG: safeNumber(activeTarget?.fatG || 0),
  };

  const metricStats = buildMetricStats(selectedDays, targets);
  const dayType = buildDayTypeFacts(selectedDays);
  const trends = buildTrendFacts(selectedDays, targets);
  const logging = buildLoggingQuality(selectedDays, selectedPeriodDays);
  const interactions = buildInteractionFacts(metricStats, targets);
  const recovery = buildRecoveryFacts(selectedDays, targets);

  return {
    dateRange,
    goal,
    periodDays: selectedPeriodDays,
    loggedDays: selectedDays.length,
    coverage: logging.coverage,
    confidence: {
      label: logging.confidence,
      score: logging.confidenceScore,
    },
    avg: metricStats.averages,
    targets,
    deltas: metricStats.deltas,
    hitRates: metricStats.hitRates,
    lowDays: metricStats.lowDays,
    highDays: metricStats.highDays,
    withinBandDays: metricStats.withinBandDays,
    dayType,
    days: selectedDays.map((day) => ({
      dayId: day.dayId,
      label: formatShortDate(day.dayId),
      totals: normalizeDayTotals(day?.totals || {}),
      dayType: day.dayType,
    })),
    trends,
    interactions,
    recovery,
    logging,
    totalEntries: sum(selectedDays.map((day) => getDayEntryCount(day))),
  };
}

export function getMetricConfig(metricKey) {
  return METRIC_CONFIG[metricKey] || null;
}

export function formatMetricValue(value, unit = '') {
  const rounded = Math.round(safeNumber(value));
  return `${rounded}${unit ? ` ${unit}` : ''}`.trim();
}
