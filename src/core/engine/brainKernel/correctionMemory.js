import { getDayIdValue } from './recurringPatterns.js';

function round(value, digits = 0) {
  const numericValue = Number(value);
  if (!Number.isFinite(numericValue)) return 0;
  const factor = 10 ** digits;
  return Math.round(numericValue * factor) / factor;
}

function hasLoggedData(day = {}) {
  const totals = day?.totals || {};
  return Number(day?.entryCount || 0) > 0
    || Number(totals?.kcal || 0) > 0
    || Number(totals?.proteinG || 0) > 0
    || Number(totals?.carbsG || 0) > 0
    || Number(totals?.fatG || 0) > 0;
}

function isWeekendDay(day = {}) {
  const dayId = getDayIdValue(day);
  if (!dayId) return false;
  const weekday = new Date(`${dayId}T12:00:00Z`).getUTCDay();
  return weekday === 5 || weekday === 6;
}

function getPatternType(day = {}, activeTarget = null) {
  const totals = day?.totals || {};
  const targetProtein = Number(activeTarget?.proteinG || 0);
  const targetCarbs = Number(activeTarget?.carbsG || 0);
  const targetFat = Number(activeTarget?.fatG || 0);
  const targetKcal = Number(activeTarget?.kcal || 0);
  const proteinDelta = Number(totals?.proteinG || 0) - targetProtein;
  const carbDelta = Number(totals?.carbsG || 0) - targetCarbs;
  const fatDelta = Number(totals?.fatG || 0) - targetFat;
  const kcalDelta = Number(totals?.kcal || 0) - targetKcal;

  if (targetProtein > 0 && targetCarbs > 0 && proteinDelta >= 20 && carbDelta <= -20) {
    return 'protein-carb-crowding';
  }
  if (targetFat > 0 && targetCarbs > 0 && fatDelta >= 10 && carbDelta <= -20) {
    return 'fat-carb-crowding';
  }
  if (targetKcal > 0 && isWeekendDay(day) && kcalDelta >= 200) {
    return 'weekend-break';
  }
  return null;
}

function classifyRecoveryAction(patternType, day = {}, activeTarget = null) {
  const totals = day?.totals || {};
  const targetProtein = Number(activeTarget?.proteinG || 0);
  const targetCarbs = Number(activeTarget?.carbsG || 0);
  const targetFat = Number(activeTarget?.fatG || 0);
  const targetKcal = Number(activeTarget?.kcal || 0);
  const proteinDelta = Number(totals?.proteinG || 0) - targetProtein;
  const carbDelta = Number(totals?.carbsG || 0) - targetCarbs;
  const fatDelta = Number(totals?.fatG || 0) - targetFat;
  const kcalDelta = Number(totals?.kcal || 0) - targetKcal;

  if (patternType === 'weekend-break') {
    return kcalDelta <= 0 ? 'stop_here' : 'defer_to_tomorrow';
  }

  if (patternType === 'protein-carb-crowding') {
    if (proteinDelta <= 10 && carbDelta >= -10 && kcalDelta <= 0) {
      return 'lean_recovery';
    }
    if (kcalDelta <= 0) {
      return 'controlled_finish';
    }
    return 'stop_here';
  }

  if (patternType === 'fat-carb-crowding') {
    if (fatDelta <= 5 && carbDelta >= -10 && kcalDelta <= 0) {
      return 'lean_recovery';
    }
    if (kcalDelta <= 0) {
      return 'controlled_finish';
    }
    return 'stop_here';
  }

  return null;
}

function buildCorrectionMemoryNote(actionFamily) {
  if (actionFamily === 'lean_recovery') {
    return 'Recent recoveries usually settle better when the finish stays lighter and more targeted.';
  }
  if (actionFamily === 'controlled_finish') {
    return 'Recent recoveries usually settle better when the finish stays controlled instead of fully deferred.';
  }
  if (actionFamily === 'defer_to_tomorrow') {
    return 'Recent recoveries usually settle better when the remaining flexibility is carried into tomorrow.';
  }
  if (actionFamily === 'stop_here') {
    return 'Recent recoveries usually settle better when the day is closed decisively instead of chasing a late correction.';
  }
  return '';
}

export function buildCorrectionMemory({ loggedDays = [], activeTarget = null } = {}) {
  if (!Array.isArray(loggedDays) || loggedDays.length < 3 || !activeTarget) {
    return {};
  }

  const days = loggedDays.filter(hasLoggedData);
  const tally = {};

  for (let index = 0; index < days.length - 1; index += 1) {
    const day = days[index];
    const patternType = getPatternType(day, activeTarget);
    if (!patternType) continue;
    const nextDay = days[index + 1];
    if (!nextDay) continue;
    const actionFamily = classifyRecoveryAction(patternType, nextDay, activeTarget);
    if (!actionFamily) continue;
    if (!tally[patternType]) tally[patternType] = {};
    tally[patternType][actionFamily] = (tally[patternType][actionFamily] || 0) + 1;
  }

  return Object.fromEntries(Object.entries(tally).map(([patternType, counts]) => {
    const ranked = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    const [preferredActionFamily, count] = ranked[0] || [null, 0];
    const evidenceCount = Object.values(counts).reduce((sum, value) => sum + value, 0);
    const confidence = evidenceCount > 0 ? round(count / evidenceCount, 2) : 0;
    return [patternType, {
      patternType,
      preferredActionFamily,
      evidenceCount,
      confidence,
      note: buildCorrectionMemoryNote(preferredActionFamily),
    }];
  }));
}

export function getCorrectionMemoryForPattern(memory = {}, patternType = null) {
  if (!patternType || !memory || typeof memory !== 'object') return null;
  return memory[patternType] || null;
}
