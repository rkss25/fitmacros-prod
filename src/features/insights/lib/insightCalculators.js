import { getDayEntryCount, normalizeDayTotals, sortDaySummaries } from '../../../domain/dailyLogs';
import { GOAL_VALUES, normalizeGoalValue } from '../../../domain/goals';

function shortDayLabel(dayId) {
  if (!dayId) return '';
  const date = new Date(`${dayId}T00:00:00`);
  if (Number.isNaN(date.getTime())) return String(dayId);
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function weekdayLabel(dayId) {
  if (!dayId) return '';
  const date = new Date(`${dayId}T00:00:00`);
  if (Number.isNaN(date.getTime())) return String(dayId);
  return date.toLocaleDateString(undefined, { weekday: 'short' });
}

function average(values = []) {
  if (!values.length) return 0;
  return values.reduce((sum, value) => sum + Number(value || 0), 0) / values.length;
}

function averageBy(items = [], selector) {
  if (!items.length) return 0;
  return average(items.map(selector));
}

function alignmentScore(actual, target, toleranceRatio = 0.1) {
  const goal = Number(target || 0);
  if (goal <= 0) return 100;
  const delta = Math.abs(Number(actual || 0) - goal);
  const tolerance = Math.max(goal * toleranceRatio, 1);
  const penalty = Math.min(delta / tolerance, 1);
  return Math.round((1 - penalty) * 100);
}

function hitWithinBand(actual, target, toleranceRatio = 0.1) {
  const goal = Number(target || 0);
  if (goal <= 0) return true;
  return Math.abs(Number(actual || 0) - goal) <= goal * toleranceRatio;
}

function buildNormalizedHistory(historyDays = []) {
  return sortDaySummaries(historyDays, 'asc').map((day) => ({
    ...day,
    totals: normalizeDayTotals(day?.totals || {}),
    weekday: weekdayLabel(day?.dayId),
    shortLabel: shortDayLabel(day?.dayId),
    entryCount: getDayEntryCount(day),
  }));
}

export function getSelectedHistory(historyDays = [], selectedPeriodDays = 14) {
  const normalized = buildNormalizedHistory(historyDays);
  if (!selectedPeriodDays || normalized.length <= selectedPeriodDays) {
    return normalized;
  }
  return normalized.slice(-selectedPeriodDays);
}

function getGoal(activeTarget = null) {
  return normalizeGoalValue(activeTarget?.goal || GOAL_VALUES.MAINTAIN);
}

function getBandStatus(actual, target, { lowStrong = 0.85, lowMild = 0.95, highMild = 1.05, highStrong = 1.15 } = {}) {
  const numericTarget = Number(target || 0);
  if (numericTarget <= 0) {
    return { status: 'on-track', ratio: 1, delta: 0, severity: 'neutral' };
  }
  const ratio = Number(actual || 0) / numericTarget;
  const delta = Number(actual || 0) - numericTarget;
  if (ratio < lowStrong) return { status: 'low', ratio, delta, severity: 'priority' };
  if (ratio < lowMild) return { status: 'low', ratio, delta, severity: 'warning' };
  if (ratio > highStrong) return { status: 'high', ratio, delta, severity: 'priority' };
  if (ratio > highMild) return { status: 'high', ratio, delta, severity: 'warning' };
  return { status: 'on-track', ratio, delta, severity: 'good' };
}

function evaluateMacroBalance({ actuals, target }) {
  const proteinRatio = Number(actuals.proteinG || 0) / Math.max(Number(target.proteinG || 0), 1);
  const carbsRatio = Number(actuals.carbsG || 0) / Math.max(Number(target.carbsG || 0), 1);
  const fatRatio = Number(actuals.fatG || 0) / Math.max(Number(target.fatG || 0), 1);

  if (fatRatio > 1.15 && carbsRatio < 0.9) {
    return { status: 'imbalanced', severity: 'priority', driver: 'fat-crowds-carbs' };
  }
  if (fatRatio > 1.15 && proteinRatio < 0.92) {
    return { status: 'imbalanced', severity: 'priority', driver: 'fat-crowds-protein' };
  }
  if (carbsRatio > 1.15 && proteinRatio < 0.92) {
    return { status: 'imbalanced', severity: 'warning', driver: 'carbs-crowd-protein' };
  }
  if (proteinRatio >= 0.95 && carbsRatio >= 0.95 && fatRatio >= 0.95 && fatRatio <= 1.15 && carbsRatio <= 1.15) {
    return { status: 'balanced', severity: 'good', driver: 'balanced' };
  }
  return { status: 'mixed', severity: 'warning', driver: 'mixed' };
}

function buildMacroVerdict(kind, actual, target, goal) {
  const value = Number(actual || 0);
  const goalValue = Number(target || 0);

  if (kind === 'kcal') {
    const band = getBandStatus(value, goalValue, { lowStrong: 0.88, lowMild: 0.95, highMild: 1.05, highStrong: 1.12 });
    const direction = band.delta >= 0 ? 'above' : 'below';
    const amount = Math.abs(Math.round(band.delta));
    let meaning = 'Calories are sitting inside the intended energy range.';
    if (band.status === 'high') {
      meaning =
        goal === GOAL_VALUES.CUT
          ? 'This reduces the weekly deficit and makes fat-loss progress less reliable.'
          : goal === GOAL_VALUES.GAIN
            ? 'This can support gain if controlled, but repeated overshoots can add unnecessary surplus.'
            : 'This creates upward pressure beyond a maintenance pattern.';
    }
    if (band.status === 'low') {
      meaning =
        goal === GOAL_VALUES.CUT
          ? 'A mild deficit can be useful, but staying too low can hurt recovery and make adherence harder.'
          : goal === GOAL_VALUES.GAIN
            ? 'This undercuts the energy surplus needed to support growth and training output.'
            : 'This can make energy and consistency feel flatter than intended.';
    }
    const nextStep =
      band.status === 'on-track'
        ? 'Keep the same meal structure and avoid “reward” meals that erase the steady pattern.'
        : band.status === 'high'
          ? 'Trim the most repeatable calorie overage first, usually snacks, oils, or weekend extras.'
          : 'Add a small, structured calorie increase from reliable foods instead of random catch-up eating.';

    return {
      key: 'calorie-alignment',
      label: 'Calorie alignment',
      value: band.status === 'on-track' ? 'On track' : `${amount} kcal ${direction}`,
      caption: meaning,
      recommendation: nextStep,
      tone: band.severity === 'good' ? 'var(--success)' : band.severity === 'warning' ? 'var(--warning)' : 'var(--danger)',
      status: band.status,
      effect: meaning,
    };
  }

  if (kind === 'proteinG') {
    const band = getBandStatus(value, goalValue, { lowStrong: 0.85, lowMild: 0.95, highMild: 1.2, highStrong: 1.4 });
    const amount = Math.abs(Math.round(band.delta));
    const meaning =
      band.status === 'low'
        ? goal === GOAL_VALUES.CUT
          ? 'Protein below target raises satiety risk and weakens lean-mass protection during a cut.'
          : 'Protein below target weakens recovery support and makes consistent progress harder.'
        : band.status === 'high'
          ? 'Protein is more than covered, but check that carbs and fats are not being squeezed out.'
          : 'Protein is supporting recovery, satiety, and muscle retention appropriately.';
    return {
      key: 'protein-sufficiency',
      label: 'Protein sufficiency',
      value: band.status === 'on-track' ? 'On track' : `${amount} g ${band.delta >= 0 ? 'above' : 'below'}`,
      caption: meaning,
      recommendation:
        band.status === 'low'
          ? 'Anchor tomorrow with one dependable protein serving earlier in the day.'
          : band.status === 'high'
            ? 'Hold protein steady and use remaining calories to fix carbs or fats if needed.'
            : 'Keep the same protein anchors so the target stays easy to hit.',
      tone: band.severity === 'good' ? 'var(--success)' : band.severity === 'warning' ? 'var(--warning)' : 'var(--danger)',
      status: band.status,
      effect: meaning,
    };
  }

  if (kind === 'carbsG') {
    const band = getBandStatus(value, goalValue, { lowStrong: 0.8, lowMild: 0.92, highMild: 1.1, highStrong: 1.25 });
    const amount = Math.abs(Math.round(band.delta));
    const meaning =
      band.status === 'low'
        ? goal === GOAL_VALUES.GAIN
          ? 'Carbs below target can limit training fuel and reduce growth-support output.'
          : 'Carbs below target can make energy, mood, and training feel flatter than the plan intends.'
        : band.status === 'high'
          ? 'Carbs are not inherently bad, but they may be taking budget away from protein or pushing calories above target.'
          : 'Carb intake looks supportive for training energy and daily function.';
    return {
      key: 'carb-fuel-status',
      label: 'Carb fuel status',
      value: band.status === 'on-track' ? 'On track' : `${amount} g ${band.delta >= 0 ? 'above' : 'below'}`,
      caption: meaning,
      recommendation:
        band.status === 'low'
          ? 'Add 25-40 g carbs around training or during the meal where energy usually drops.'
          : band.status === 'high'
            ? 'Rebalance the day by tightening fast extras and protecting protein first.'
            : 'Keep carbs structured around the times you need energy most.',
      tone: band.severity === 'good' ? 'var(--success)' : band.severity === 'warning' ? 'var(--warning)' : 'var(--danger)',
      status: band.status,
      effect: meaning,
    };
  }

  const band = getBandStatus(value, goalValue, { lowStrong: 0.78, lowMild: 0.9, highMild: 1.12, highStrong: 1.25 });
  const amount = Math.abs(Math.round(band.delta));
  const meaning =
    band.status === 'low'
      ? 'Fats are low enough that meals may feel less satisfying and the plan may become harder to sustain.'
      : band.status === 'high'
        ? 'Fats are taking a large share of the calorie budget and may be crowding out carbs or protein.'
        : 'Fat intake looks adequate for satisfaction and plan sustainability.';
  return {
    key: 'fat-adequacy',
    label: 'Fat adequacy',
    value: band.status === 'on-track' ? 'On track' : `${amount} g ${band.delta >= 0 ? 'above' : 'below'}`,
    caption: meaning,
    recommendation:
      band.status === 'low'
        ? 'Bring fats up slightly with a controlled, satisfying addition rather than letting rebound hunger decide later.'
        : band.status === 'high'
          ? 'Reduce the easiest high-fat calories first so protein and carbs have more room.'
          : 'Keep fats steady so meals stay satisfying without driving calorie creep.',
    tone: band.severity === 'good' ? 'var(--success)' : band.severity === 'warning' ? 'var(--warning)' : 'var(--danger)',
    status: band.status,
    effect: meaning,
  };
}

export const AdherenceCalculator = {
  calculate({ selectedHistory = [], activeTarget = null, selectedPeriodDays = 14 }) {
    const goal = getGoal(activeTarget);
    const averages = {
      kcal: Math.round(averageBy(selectedHistory, (day) => day?.totals?.kcal || 0)),
      proteinG: Math.round(averageBy(selectedHistory, (day) => day?.totals?.proteinG || 0)),
      carbsG: Math.round(averageBy(selectedHistory, (day) => day?.totals?.carbsG || 0)),
      fatG: Math.round(averageBy(selectedHistory, (day) => day?.totals?.fatG || 0)),
    };

    const adherence = {
      kcal: alignmentScore(averages.kcal, activeTarget?.kcal, 0.12),
      proteinG: alignmentScore(averages.proteinG, activeTarget?.proteinG, 0.12),
      carbsG: alignmentScore(averages.carbsG, activeTarget?.carbsG, 0.15),
      fatG: alignmentScore(averages.fatG, activeTarget?.fatG, 0.15),
    };

    const consistencyScore = Math.round((adherence.kcal + adherence.proteinG + adherence.carbsG + adherence.fatG) / 4);
    const totalEntries = selectedHistory.reduce((sum, day) => sum + getDayEntryCount(day), 0);
    const loggedDays = selectedHistory.length;
    const proteinHitRate = loggedDays
      ? Math.round((selectedHistory.filter((day) => hitWithinBand(day?.totals?.proteinG, activeTarget?.proteinG, 0.1)).length / loggedDays) * 100)
      : 0;
    const loggingCoverage = selectedPeriodDays ? Math.round((loggedDays / selectedPeriodDays) * 100) : 0;
    const latestDay = selectedHistory.at(-1) || { totals: averages };
    const latestTotals = normalizeDayTotals(latestDay?.totals || {});
    const verdictCards = [
      buildMacroVerdict('kcal', latestTotals.kcal, activeTarget?.kcal, goal),
      buildMacroVerdict('proteinG', latestTotals.proteinG, activeTarget?.proteinG, goal),
      buildMacroVerdict('carbsG', latestTotals.carbsG, activeTarget?.carbsG, goal),
      buildMacroVerdict('fatG', latestTotals.fatG, activeTarget?.fatG, goal),
    ];
    const balance = evaluateMacroBalance({ actuals: latestTotals, target: activeTarget || {} });
    verdictCards.push({
      key: 'macro-balance-quality',
      label: 'Macro balance quality',
      value: balance.status === 'balanced' ? 'Balanced' : balance.status === 'imbalanced' ? 'Imbalanced' : 'Mixed',
      caption:
        balance.driver === 'fat-crowds-carbs'
          ? 'Fats are using too much of the budget and carbs are getting squeezed.'
          : balance.driver === 'fat-crowds-protein'
            ? 'Fats are crowding out protein support.'
            : balance.driver === 'carbs-crowd-protein'
              ? 'Carbs are climbing while protein is falling behind.'
              : balance.status === 'balanced'
                ? 'Calories and macros are aligned well enough to support the goal.'
                : 'One macro is starting to pull the day away from a balanced target setup.',
      recommendation:
        balance.status === 'balanced'
          ? 'Protect the same food structure because it is distributing calories well.'
          : 'Correct the crowd-out macro first instead of trying to fix every number at once.',
      tone: balance.severity === 'good' ? 'var(--success)' : balance.severity === 'warning' ? 'var(--warning)' : 'var(--danger)',
      status: balance.status,
      effect: 'Macro balance matters because the same calories can feel very different depending on how protein, carbs, and fats are allocated.',
    });

    return { goal, averages, adherence, consistencyScore, totalEntries, loggedDays, proteinHitRate, loggingCoverage, latestTotals, verdictCards };
  },
};

export const TrendCalculator = {
  calculate({ selectedHistory = [], activeTarget = null }) {
    const calorieTarget = Number(activeTarget?.kcal || 0);
    const rollingWindow = 7;
    let cumulative = 0;

    const calorieDeviationTimeline = selectedHistory.map((day) => ({
      key: day.dayId,
      label: day.shortLabel,
      value: Math.round(Number(day?.totals?.kcal || 0) - calorieTarget),
    }));

    const rollingCaloriesVsTarget = selectedHistory.map((day, index) => {
      const windowItems = selectedHistory.slice(Math.max(0, index - (rollingWindow - 1)), index + 1);
      const value = Math.round(averageBy(windowItems, (item) => item?.totals?.kcal || 0));
      return {
        key: day.dayId,
        label: day.shortLabel,
        value,
        lowerBound: Math.max(calorieTarget - 100, 0),
        upperBound: calorieTarget + 100,
      };
    });

    const cumulativeDeviationCurve = selectedHistory.map((day) => {
      cumulative += Math.round(Number(day?.totals?.kcal || 0) - calorieTarget);
      return { key: day.dayId, label: day.shortLabel, value: cumulative };
    });

    const dailyCalorieTrend = selectedHistory.map((day) => ({ key: day.dayId, label: day.shortLabel, value: Math.round(Number(day?.totals?.kcal || 0)) }));
    const dailyMacroTrend = selectedHistory.map((day) => ({
      key: day.dayId,
      label: day.shortLabel,
      protein: Math.round(Number(day?.totals?.proteinG || 0)),
      carbs: Math.round(Number(day?.totals?.carbsG || 0)),
      fat: Math.round(Number(day?.totals?.fatG || 0)),
    }));

    const firstRolling = rollingCaloriesVsTarget[0]?.value || calorieTarget;
    const latestRolling = rollingCaloriesVsTarget.at(-1)?.value || calorieTarget;
    const trendDirection = latestRolling > firstRolling + 35 ? 'up' : latestRolling < firstRolling - 35 ? 'down' : 'flat';

    return { calorieDeviationTimeline, rollingCaloriesVsTarget, cumulativeDeviationCurve, dailyCalorieTrend, dailyMacroTrend, latestRolling, trendDirection };
  },
};

export const WeekdayPatternCalculator = {
  calculate({ selectedHistory = [], activeTarget = null }) {
    const groups = new Map();
    selectedHistory.forEach((day) => {
      const key = day.weekday;
      if (!groups.has(key)) {
        groups.set(key, { label: key, days: [] });
      }
      groups.get(key).days.push(day);
    });

    const data = Array.from(groups.values()).map((group) => ({
      key: group.label,
      label: group.label,
      value: Math.round(averageBy(group.days, (item) => item?.totals?.kcal || 0) - Number(activeTarget?.kcal || 0)),
    }));

    const weekend = selectedHistory.filter((day) => ['Sat', 'Sun'].includes(day.weekday));
    const weekdays = selectedHistory.filter((day) => !['Sat', 'Sun'].includes(day.weekday));
    const weekendDelta = Math.round(averageBy(weekend, (item) => item?.totals?.kcal || 0) - averageBy(weekdays, (item) => item?.totals?.kcal || 0));
    const strongestDrift = data.slice().sort((left, right) => Math.abs(right.value) - Math.abs(left.value))[0] || null;
    return { data, weekendDelta, strongestDrift };
  },
};

export const LoggingQualityCalculator = {
  calculate({ selectedHistory = [], selectedPeriodDays = selectedHistory.length || 1, activeTarget = null }) {
    const targetEntries = 3;
    const data = selectedHistory.map((day) => ({
      key: day.dayId,
      label: day.shortLabel,
      x: day.entryCount,
      y: Math.round(Number(day?.totals?.kcal || 0) - Number(activeTarget?.kcal || 0)),
    }));
    const missingDayCount = Math.max(selectedPeriodDays - selectedHistory.length, 0);
    const lowLoggingDayCount = selectedHistory.filter((day) => day.entryCount < targetEntries).length;
    const loggingGap = missingDayCount + lowLoggingDayCount;
    const averageEntries = Math.round(averageBy(selectedHistory, (day) => day.entryCount) * 10) / 10;
    return { data, loggingGap, lowLoggingDayCount, averageEntries, missingDayCount };
  },
};

export const RecoveryCalculator = {
  calculate({ selectedHistory = [], activeTarget = null }) {
    const target = Number(activeTarget?.kcal || 0);
    let recovered = 0;
    let unrecovered = 0;
    selectedHistory.forEach((day, index) => {
      const delta = Number(day?.totals?.kcal || 0) - target;
      if (delta > 120) {
        const nextDay = selectedHistory[index + 1];
        const nextDelta = Number(nextDay?.totals?.kcal || 0) - target;
        if (nextDay && nextDelta <= 40) {
          recovered += 1;
        } else {
          unrecovered += 1;
        }
      }
    });
    return {
      recovered,
      unrecovered,
      data: [
        { key: 'recovered', label: 'Recovered next day', value: recovered, color: 'var(--success)' },
        { key: 'unrecovered', label: 'Stayed elevated', value: unrecovered, color: 'var(--danger)' },
      ],
    };
  },
};

export const ProjectionCalculator = {
  calculate({ selectedHistory = [], selectedPeriodDays = 14, analytics }) {
    const loggedDays = Number(analytics?.loggedDays || 0);
    const loggingCoverage = selectedPeriodDays ? (loggedDays / selectedPeriodDays) * 100 : 0;
    const averageEntries = loggedDays ? analytics.totalEntries / loggedDays : 0;
    const consistency = Number(analytics?.consistencyScore || 0);
    const confidence = Math.max(35, Math.min(98, Math.round(loggingCoverage * 0.45 + consistency * 0.4 + Math.min(averageEntries / 3, 1) * 15)));
    return { confidence };
  },
};

export function buildWeeklyAdherenceScorecard(selectedHistory = [], activeTarget = null) {
  const weeks = [];
  for (let index = 0; index < selectedHistory.length; index += 7) {
    const chunk = selectedHistory.slice(index, index + 7);
    weeks.push({
      key: `week-${index / 7 + 1}`,
      label: `W${index / 7 + 1}`,
      value: Math.round(
        (
          alignmentScore(averageBy(chunk, (day) => day?.totals?.kcal || 0), activeTarget?.kcal, 0.12) +
          alignmentScore(averageBy(chunk, (day) => day?.totals?.proteinG || 0), activeTarget?.proteinG, 0.12) +
          alignmentScore(averageBy(chunk, (day) => day?.totals?.carbsG || 0), activeTarget?.carbsG, 0.15) +
          alignmentScore(averageBy(chunk, (day) => day?.totals?.fatG || 0), activeTarget?.fatG, 0.15)
        ) / 4
      ),
    });
  }
  return weeks;
}

export function buildStreakQuality(selectedHistory = [], activeTarget = null) {
  let loggingStreak = 0;
  let targetHitStreak = 0;
  for (let index = selectedHistory.length - 1; index >= 0; index -= 1) {
    const day = selectedHistory[index];
    if (day.entryCount > 0) {
      loggingStreak += 1;
    } else {
      break;
    }
  }
  for (let index = selectedHistory.length - 1; index >= 0; index -= 1) {
    const day = selectedHistory[index];
    const hits = [
      hitWithinBand(day?.totals?.kcal, activeTarget?.kcal, 0.12),
      hitWithinBand(day?.totals?.proteinG, activeTarget?.proteinG, 0.1),
      hitWithinBand(day?.totals?.carbsG, activeTarget?.carbsG, 0.15),
      hitWithinBand(day?.totals?.fatG, activeTarget?.fatG, 0.15),
    ].filter(Boolean).length;
    if (hits >= 3) {
      targetHitStreak += 1;
    } else {
      break;
    }
  }
  return { loggingStreak, targetHitStreak };
}

export const InsightPrioritizer = {
  calculate({ adherence, trend, weekdayPatterns, loggingQuality, recovery, projection, activeTarget }) {
    const goal = getGoal(activeTarget);
    const [calorieVerdict, proteinVerdict, carbVerdict, fatVerdict, balanceVerdict] = adherence.verdictCards;
    const candidates = [
      {
        id: calorieVerdict.key,
        severity: calorieVerdict.status === 'on-track' ? 20 : calorieVerdict.status === 'high' || calorieVerdict.status === 'low' ? 90 : 60,
        title: calorieVerdict.label,
        body: calorieVerdict.caption,
        recommendation: calorieVerdict.recommendation,
        supportingChartId: 'rolling-calories-vs-target',
      },
      {
        id: proteinVerdict.key,
        severity: proteinVerdict.status === 'low' ? 85 : proteinVerdict.status === 'on-track' ? 15 : 45,
        title: proteinVerdict.label,
        body: proteinVerdict.caption,
        recommendation: proteinVerdict.recommendation,
        supportingChartId: 'protein-hit-rate-tracker',
      },
      {
        id: carbVerdict.key,
        severity: carbVerdict.status === 'low' ? (goal === GOAL_VALUES.GAIN ? 82 : 74) : carbVerdict.status === 'high' ? 58 : 18,
        title: carbVerdict.label,
        body: carbVerdict.caption,
        recommendation: carbVerdict.recommendation,
        supportingChartId: 'daily-macro-trend',
      },
      {
        id: fatVerdict.key,
        severity: fatVerdict.status !== 'on-track' ? 70 : 15,
        title: fatVerdict.label,
        body: fatVerdict.caption,
        recommendation: fatVerdict.recommendation,
        supportingChartId: 'daily-macro-trend',
      },
      {
        id: balanceVerdict.key,
        severity: balanceVerdict.status === 'imbalanced' ? 78 : balanceVerdict.status === 'mixed' ? 48 : 10,
        title: balanceVerdict.label,
        body: balanceVerdict.caption,
        recommendation: balanceVerdict.recommendation,
        supportingChartId: 'daily-macro-trend',
      },
      {
        id: 'logging-quality',
        severity: loggingQuality.lowLoggingDayCount >= 4 ? 76 : 5,
        title: 'Logging quality is shaping the signal',
        body: 'Low-entry days can make the engine less certain whether the issue is behavior or missing detail.',
        recommendation: 'Log the first meal and the most calorie-dense meal every day for the next week.',
        supportingChartId: 'logging-coverage-vs-adherence',
      },
      {
        id: 'weekday-pattern',
        severity: Math.abs(weekdayPatterns.weekendDelta) >= 180 ? 72 : 8,
        title: 'Weekend drift is creating most of the pressure',
        body: weekdayPatterns.weekendDelta >= 180
          ? 'Weekend calories are materially higher than weekdays, which suggests the issue is pattern drift rather than one bad day.'
          : 'Weekday and weekend intake are reasonably aligned.',
        recommendation: 'Protect one repeatable weekend meal structure before changing the whole week.',
        supportingChartId: 'weekday-pattern-view',
      },
      {
        id: 'recovery',
        severity: recovery.unrecovered > recovery.recovered ? 62 : 6,
        title: 'High days are not being corrected quickly',
        body: 'The issue is not the occasional miss by itself, but how long elevated intake remains after it happens.',
        recommendation: 'Use the next day to return to baseline rather than compensating with swings.',
        supportingChartId: 'recovery-after-miss',
      },
    ];

    const selected = candidates.sort((left, right) => right.severity - left.severity)[0];
    return {
      id: selected.id,
      title: selected.title,
      body: selected.body,
      recommendation: selected.recommendation,
      supportingChartId: selected.supportingChartId,
      confidence: projection.confidence,
    };
  },
};
