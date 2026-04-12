function round(value, digits = 0) {
  const numericValue = Number(value);
  if (!Number.isFinite(numericValue)) return 0;
  const factor = 10 ** digits;
  return Math.round(numericValue * factor) / factor;
}

export function getDayIdValue(day = {}) {
  return day?.dayId || day?.date || null;
}

function isWeekendDayKey(dayId = '') {
  if (!dayId) return false;
  const date = new Date(`${dayId}T00:00:00`);
  const weekday = date.getDay();
  return weekday === 5 || weekday === 6;
}

export function getRecurringPatternSignals({
  totals = {},
  activeTarget = null,
  dayId = null,
  mode = 'history',
  state = 'open',
} = {}) {
  const targetKcal = Number(activeTarget?.kcal || 0);
  const targetProtein = Number(activeTarget?.proteinG || 0);
  const targetCarbs = Number(activeTarget?.carbsG || 0);
  const targetFat = Number(activeTarget?.fatG || 0);
  const kcal = Number(totals?.kcal || 0);
  const protein = Number(totals?.proteinG || 0);
  const carbs = Number(totals?.carbsG || 0);
  const fat = Number(totals?.fatG || 0);
  const weekend = isWeekendDayKey(dayId);

  const proteinThreshold = mode === 'today'
    ? (state === 'open' ? 24 : 18)
    : 30;
  const carbShortThreshold = mode === 'today'
    ? (state === 'open' ? 30 : 25)
    : 35;
  const fatThreshold = mode === 'today'
    ? (state === 'open' ? 10 : 8)
    : 12;
  const kcalOverThreshold = mode === 'today'
    ? (state === 'closed' ? 80 : 100)
    : 120;
  const weekendBreakThreshold = mode === 'today'
    ? (state === 'closed' ? 100 : 120)
    : 150;

  const proteinDelta = protein - targetProtein;
  const carbDelta = targetCarbs - carbs;
  const fatDelta = fat - targetFat;
  const kcalDelta = kcal - targetKcal;

  return {
    weekend,
    proteinDelta: round(proteinDelta),
    carbDelta: round(carbDelta),
    fatDelta: round(fatDelta),
    kcalDelta: round(kcalDelta),
    overTargetDay: targetKcal > 0 && kcalDelta >= kcalOverThreshold,
    proteinCrowding: targetProtein > 0 && targetCarbs > 0 && proteinDelta >= proteinThreshold && carbDelta >= carbShortThreshold,
    fatCrowding: targetFat > 0 && targetCarbs > 0 && fatDelta >= fatThreshold && carbDelta >= carbShortThreshold,
    weekendBreak: weekend && targetKcal > 0 && kcalDelta >= weekendBreakThreshold,
  };
}

export function buildRecurringPatternProfile({ loggedDays = [], activeTarget = null, goal = 'maintain' } = {}) {
  if (!Array.isArray(loggedDays) || loggedDays.length < 5) return null;

  const repeated = loggedDays.reduce((acc, day) => {
    const signals = getRecurringPatternSignals({
      totals: day?.totals || {},
      activeTarget,
      dayId: getDayIdValue(day),
      mode: 'history',
    });

    if (signals.overTargetDay) acc.overTargetDays += 1;
    if (signals.proteinCrowding) {
      acc.proteinCrowdingDays += 1;
      if (signals.weekend) acc.proteinCrowdingWeekendDays += 1;
    }
    if (signals.fatCrowding) {
      acc.fatCrowdingDays += 1;
      if (signals.weekend) acc.fatCrowdingWeekendDays += 1;
    }
    if (signals.weekendBreak) acc.weekendBreakDays += 1;

    return acc;
  }, {
    overTargetDays: 0,
    proteinCrowdingDays: 0,
    proteinCrowdingWeekendDays: 0,
    fatCrowdingDays: 0,
    fatCrowdingWeekendDays: 0,
    weekendBreakDays: 0,
  });

  const neededDays = Math.max(3, Math.ceil(loggedDays.length * 0.43));

  if (repeated.proteinCrowdingDays >= neededDays) {
    return {
      id: 'insights-recurring-pattern',
      patternType: 'protein-carb-crowding',
      title: repeated.proteinCrowdingWeekendDays >= 2
        ? 'Protein-heavy / carb-light days are becoming the default pattern — especially on weekends'
        : 'Protein-heavy / carb-light days are becoming the default pattern',
      description: `${repeated.proteinCrowdingDays} of ${loggedDays.length} logged days were meaningfully protein-high while carbs stayed under target. This is no longer a one-off macro miss — calories are repeatedly getting pulled toward extra protein instead of usable energy.`,
      tone: 'warning',
      score: repeated.proteinCrowdingWeekendDays >= 2 ? 95 : 93,
      narrativeGroup: 'recurring-pattern',
      goal,
    };
  }

  if (repeated.fatCrowdingDays >= neededDays) {
    return {
      id: 'insights-recurring-pattern',
      patternType: 'fat-carb-crowding',
      title: repeated.fatCrowdingWeekendDays >= 2
        ? 'Fat-heavy days are repeatedly crowding out carbs — especially on weekends'
        : 'Fat-heavy days are repeatedly crowding out carbs',
      description: `${repeated.fatCrowdingDays} of ${loggedDays.length} logged days were fat-high while carbs stayed under target. The issue is becoming a repeated food-quality pattern, not just a noisy average.`,
      tone: 'warning',
      score: repeated.fatCrowdingWeekendDays >= 2 ? 94 : 92,
      narrativeGroup: 'recurring-pattern',
      goal,
    };
  }

  if (repeated.weekendBreakDays >= 2 && repeated.overTargetDays >= neededDays - 1) {
    return {
      id: 'insights-recurring-pattern',
      patternType: 'weekend-break',
      title: 'The same weekly break pattern is repeating',
      description: `${repeated.overTargetDays} of ${loggedDays.length} logged days finished meaningfully above target, and ${repeated.weekendBreakDays} of those breaks landed on weekend days. This looks less like random drift and more like a repeating weekly pattern.`,
      tone: 'warning',
      score: 91,
      narrativeGroup: 'recurring-pattern',
      goal,
    };
  }

  return null;
}

export function buildRecurringPatternCard({ loggedDays = [], activeTarget = null, goal = 'maintain' } = {}) {
  return buildRecurringPatternProfile({ loggedDays, activeTarget, goal });
}

export function getRecurringPatternHeaderLabel(recurringPattern = null) {
  if (!recurringPattern?.patternType) {
    return 'a repeated habit pattern is doing most of the damage';
  }

  if (recurringPattern.patternType === 'protein-carb-crowding') {
    return 'protein-heavy / carb-light drift is now the main habit pattern';
  }

  if (recurringPattern.patternType === 'fat-carb-crowding') {
    return 'fat-heavy / carb-crowding drift is now the main habit pattern';
  }

  if (recurringPattern.patternType === 'weekend-break') {
    return 'the same weekend break pattern keeps resetting the week';
  }

  return 'a repeated habit pattern is doing most of the damage';
}
