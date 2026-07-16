export { analyzeTodaySurface } from './todaySurface.js';

export { summarizeMacroState } from './todayMacros.js';
export {
  classifyTodayState,
  inferApproximateTdeeFromTarget,
  getTodayTdeeContext,
  shouldCarryConstrainedRoom,
} from './todayState.js';
export {
  getEmptyDayGuidance,
  getTodaySummaryTitle,
  buildTodaySummaryOpener,
  buildClosedDayLines,
  buildConstrainedDayLines,
  buildOpenDayLines,
  buildTodayActionFamilyLine,
  buildTemplateSuggestionLines,
  getTodayStatusLabel,
  buildTodaySummaryDescription,
} from './todayCopy.js';
export { classifyTodayActionFamily, buildTodayActionLines } from './todayActionFamilies.js';
export { buildTodayRecurringPatternLine, suppressTodayLinesForRecurringPattern } from './todayRecurringPatterns.js';
export { scoreTemplateFit, findTemplateSuggestions } from './todayTemplateFit.js';
export { toTodayCandidate, selectTodayLines } from './todayCandidates.js';
