import { classifyCorrectionActionFamily } from '../../brainKernel/correctionFamilies.js';
import { shouldCarryConstrainedRoom } from './todayState.js';
import { buildClosedDayLines, buildConstrainedDayLines, buildOpenDayLines } from './todayCopy.js';

export function classifyTodayActionFamily({
  remaining = {},
  goal = 'maintain',
  state = 'open',
  recurringPattern = null,
  recurringPatternLine = null,
  correctionMemory = null,
} = {}) {
  return classifyCorrectionActionFamily({
    state,
    goal,
    remainingKcal: Number(remaining.kcal || 0),
    proteinGap: Number(remaining.proteinG || 0),
    fatGap: Number(remaining.fatG || 0),
    recurringPatternType: recurringPattern?.patternType || null,
    hasRecurringPatternLine: Boolean(recurringPatternLine),
    shouldDeferConstrainedRoom: shouldCarryConstrainedRoom({ remaining, goal, state }),
    correctionMemory,
  });
}


export function buildTodayActionLines({ remaining = {}, goal = 'maintain', state = 'open' } = {}) {
  if (state === 'closed') {
    return buildClosedDayLines({ remaining, goal });
  }

  if (state === 'nearly_closed' || state === 'constrained') {
    return buildConstrainedDayLines({ remaining, goal, state });
  }

  return buildOpenDayLines({ remaining, goal });
}

