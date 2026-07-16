import { round } from '../shared.js';
import { getRecurringPatternSignals } from '../recurringPatterns.js';

export function buildTodayRecurringPatternLine({
  recurringPattern = null,
  totals = {},
  activeTarget = null,
  state = 'open',
  todayDayId = null,
} = {}) {
  if (!recurringPattern?.patternType) {
    return null;
  }

  const signals = getRecurringPatternSignals({
    totals,
    activeTarget,
    dayId: todayDayId,
    mode: 'today',
    state,
  });

  if (recurringPattern.patternType === 'protein-carb-crowding' && signals.proteinCrowding) {
    return {
      id: 'today-recurring-pattern',
      category: 'pattern',
      priority: 96,
      description: `This is the same protein-heavy / carb-light pattern again — protein is already about ${Math.abs(round(signals.proteinDelta))} g over target while carbs are still about ${round(signals.carbDelta)} g short, so another protein-led choice would repeat the drift rather than improve the day.`,
      tone: 'warning',
    };
  }

  if (recurringPattern.patternType === 'fat-carb-crowding' && signals.fatCrowding) {
    return {
      id: 'today-recurring-pattern',
      category: 'pattern',
      priority: 96,
      description: `This looks like the same fat-heavy / carb-crowding pattern again — fat is already about ${Math.abs(round(signals.fatDelta))} g over target while carbs are still about ${round(signals.carbDelta)} g short, so the next move should stop the crowding instead of reinforcing it.`,
      tone: 'warning',
    };
  }

  if (recurringPattern.patternType === 'weekend-break' && signals.weekendBreak) {
    return {
      id: 'today-recurring-pattern',
      category: 'pattern',
      priority: 96,
      description: `This looks like the same weekend overshoot pattern again — today is already about ${Math.abs(round(signals.kcalDelta))} kcal over target, so the useful move is to stop the break from widening here rather than trying to explain it away with one more choice.`,
      tone: 'warning',
    };
  }

  return null;
}


export function suppressTodayLinesForRecurringPattern(lines = [], { recurringPatternLine = null, recurringPattern = null } = {}) {
  if (!recurringPatternLine || !recurringPattern?.patternType) {
    return lines.filter(Boolean);
  }

  const suppressedIds = new Set();

  if (recurringPattern.patternType === 'protein-carb-crowding') {
    suppressedIds.add('today-open-carb-room');
    suppressedIds.add('today-carb-flexibility');
    suppressedIds.add('today-protein-covered');
  }

  if (recurringPattern.patternType === 'fat-carb-crowding') {
    suppressedIds.add('today-open-carb-room');
    suppressedIds.add('today-carb-flexibility');
    suppressedIds.add('today-open-fat-over');
    suppressedIds.add('today-fat-over-constrained');
  }

  if (recurringPattern.patternType === 'weekend-break') {
    suppressedIds.add('today-open-carb-room');
    suppressedIds.add('today-carb-flexibility');
  }

  return lines.filter((line) => line && (!suppressedIds.has(line.id) || line.id === recurringPatternLine.id));
}

