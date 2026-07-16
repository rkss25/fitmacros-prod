import { round } from '../shared.js';
import { getDayIdValue, buildRecurringPatternProfile } from '../recurringPatterns.js';
import { buildCorrectionMemory, getCorrectionMemoryForPattern } from '../../brainKernel/correctionMemory.js';
import { getEmptyDayGuidance, getTodaySummaryTitle, buildTodayActionFamilyLine, buildTemplateSuggestionLines, getTodayStatusLabel, buildTodaySummaryDescription } from './todayCopy.js';
import { classifyTodayState } from './todayState.js';
import { classifyTodayActionFamily, buildTodayActionLines } from './todayActionFamilies.js';
import { buildTodayRecurringPatternLine, suppressTodayLinesForRecurringPattern } from './todayRecurringPatterns.js';
import { findTemplateSuggestions } from './todayTemplateFit.js';
import { selectTodayLines } from './todayCandidates.js';
import { applyTodayMemoryGuidanceToLines, buildTodayMemoryGuidance } from '../../memory/memoryGuidance.js';

export function analyzeTodaySurface({
  totals = {},
  activeTarget = null,
  todayEntriesCount = 0,
  templates = [],
  historyDays = [],
  todayDayId = null,
  engineOutput = null,
  memory = null,
} = {}) {
  const targetKcal = Number(activeTarget?.kcal || 0);
  const targetProtein = Number(activeTarget?.proteinG || 0);
  const targetCarbs = Number(activeTarget?.carbsG || 0);
  const targetFat = Number(activeTarget?.fatG || 0);
  const goal = activeTarget?.goal || 'maintain';
  const tdee = Number(activeTarget?.tdee || 0);

  if (!targetKcal || todayEntriesCount <= 0) {
    const emptyGuidance = getEmptyDayGuidance({ activeTarget });

    return [
      {
        id: 'today-guidance-empty',
        title: emptyGuidance.title,
        description: emptyGuidance.description,
        tone: 'info',
        statusLabel: 'Open',
        isSummary: true,
      },
    ];
  }

  const remaining = {
    kcal: round(targetKcal - Number(totals?.kcal || 0)),
    proteinG: round(targetProtein - Number(totals?.proteinG || 0)),
    carbsG: round(targetCarbs - Number(totals?.carbsG || 0)),
    fatG: round(targetFat - Number(totals?.fatG || 0)),
  };

  const state = classifyTodayState({ remaining, goal });
  const summaryTone = state === 'closed' || state === 'nearly_closed' ? 'warning' : goal === 'gain' ? 'positive' : 'info';
  const recurringPatternHistory = Array.isArray(historyDays)
    ? historyDays.filter((day) => {
      const dayId = getDayIdValue(day);
      const totals = day?.totals || {};
      const hasLoggedData =
        Number(day?.entryCount || 0) > 0 ||
        Number(totals?.kcal || 0) > 0 ||
        Number(totals?.proteinG || 0) > 0 ||
        Number(totals?.carbsG || 0) > 0 ||
        Number(totals?.fatG || 0) > 0;
      return hasLoggedData && (!todayDayId || dayId !== todayDayId);
    })
    : [];
  const computedRecurringPattern = buildRecurringPatternProfile({
    loggedDays: recurringPatternHistory,
    activeTarget,
    goal,
  });
  const brainMemory = memory || engineOutput?.memory || null;
  const initialMemoryGuidance = buildTodayMemoryGuidance({
    memory: brainMemory,
    remaining,
    state,
    todayDayId,
    recurringPattern: computedRecurringPattern,
  });
  const recurringPattern = initialMemoryGuidance.suppressRecurringPattern ? null : computedRecurringPattern;
  const recurringPatternLine = recurringPattern
    ? buildTodayRecurringPatternLine({
        recurringPattern,
        totals,
        activeTarget,
        state,
        todayDayId,
      })
    : null;
  const correctionMemoryMap = buildCorrectionMemory({ loggedDays: recurringPatternHistory, activeTarget });
  const correctionMemory = recurringPattern
    ? getCorrectionMemoryForPattern(correctionMemoryMap, recurringPattern?.patternType)
    : null;
  const classifiedActionFamily = classifyTodayActionFamily({ remaining, goal, state, recurringPattern, recurringPatternLine, correctionMemory });
  const actionFamily = initialMemoryGuidance.preferredActionFamily && classifiedActionFamily === 'controlled_finish'
    ? initialMemoryGuidance.preferredActionFamily
    : classifiedActionFamily;
  const actionFamilyLine = buildTodayActionFamilyLine({ actionFamily, remaining, goal, recurringPattern, correctionMemory });
  const actionLines = buildTodayActionLines({ remaining, goal, state });
  const templateSuggestions = findTemplateSuggestions({
    templates,
    remaining,
    goal,
    state,
    actionFamily,
    recurringPattern,
  });
  const templateLines = buildTemplateSuggestionLines({
    suggestions: templateSuggestions,
    remaining,
    goal,
    actionFamily,
  });

  const candidateLines = suppressTodayLinesForRecurringPattern(
    [
      recurringPatternLine,
      actionFamilyLine,
      ...actionLines,
      ...templateLines,
    ],
    { recurringPatternLine, recurringPattern }
  );
  const lines = selectTodayLines(
    applyTodayMemoryGuidanceToLines(candidateLines, initialMemoryGuidance),
    { state }
  );

  return [
    {
      id: 'today-summary',
      title: getTodaySummaryTitle({ state, goal, remaining, targetKcal, tdee }),
      description: buildTodaySummaryDescription({ remaining, state, goal, targetKcal, tdee, actionFamily, recurringPattern, correctionMemory }),
      tone: summaryTone,
      statusLabel: getTodayStatusLabel({ state, goal, remaining }),
      isSummary: true,
      ...(initialMemoryGuidance.canInfluenceGuidance
        ? {
            memoryInfluenced: true,
            memoryPatternTypes: initialMemoryGuidance.memoryPatternTypes,
            evidenceIds: initialMemoryGuidance.memoryEvidenceIds,
            signalIds: initialMemoryGuidance.memorySignalIds,
          }
        : {}),
    },
    ...lines,
  ];
}

