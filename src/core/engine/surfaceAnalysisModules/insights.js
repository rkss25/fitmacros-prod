import { round } from './shared.js';
import {
  buildEngineRangeContext,
  getAverageEngineDayTargetValue,
  resolveEngineDayTarget,
} from '../dailyContext/dailyContext.js';
import {
  buildRecurringPatternCard,
  getRecurringPatternHeaderLabel,
} from './recurringPatterns.js';
import { buildCorrectionMemory, getCorrectionMemoryForPattern } from '../brainKernel/correctionMemory.js';
import { getFirmnessBand, getPatternConfidenceSentence, getStrategicHarmonySentence } from '../brainKernel/confidenceScoring.js';
import { selectRecommendationCandidates, unwrapSelectedCandidatePayloads } from '../recommendations/recommendationCandidates.js';
import { buildInsightsWordingContext, joinInsightSentences, normalizeInsightSentenceCase } from './insightsWording.js';
import { buildProgramPhaseInterpretation } from '../programPhase/phaseInterpretation.js';
import { applyInsightsMemoryGuidanceToCards } from '../memory/memoryGuidance.js';

function buildMacroSynthesisCard({ averages = {}, activeTarget = null, wordingContext = null } = {}) {
  const proteinTarget = Number(activeTarget?.proteinG || 0);
  const carbsTarget = Number(activeTarget?.carbsG || 0);
  const fatTarget = Number(activeTarget?.fatG || 0);
  if (!proteinTarget || !carbsTarget || !fatTarget) return null;

  const proteinGap = round(averages.proteinG - proteinTarget);
  const carbsGap = round(averages.carbsG - carbsTarget);
  const fatGap = round(averages.fatG - fatTarget);

  const meaningful = [
    Math.abs(proteinGap) >= 20 ? `Protein ${proteinGap > 0 ? `is running about ${proteinGap}g high` : `is running about ${Math.abs(proteinGap)}g low`}` : null,
    Math.abs(carbsGap) >= 25 ? `Carbs ${carbsGap > 0 ? `are about ${carbsGap}g high` : `are about ${Math.abs(carbsGap)}g low`}` : null,
    Math.abs(fatGap) >= 10 ? `Fat ${fatGap > 0 ? `is about ${fatGap}g high` : `is about ${Math.abs(fatGap)}g low`}` : null,
  ].filter(Boolean);

  if (!meaningful.length) return null;

  const tone = carbsGap < -25 || fatGap > 10 ? 'warning' : proteinGap > 20 ? 'info' : 'positive';
  return {
    id: 'insights-macro-balance',
    title: meaningful.length > 1 ? 'Macro balance is not landing evenly' : 'Macro balance has one clear pressure point',
    description: joinInsightSentences(
      `${meaningful.join(', and ')}, which is shaping how sustainable the target feels in practice.`
    ),
    confidence: wordingContext?.confidence || 'medium',
    tone,
    score: 85,
  };
}

function buildAdaptiveCard(engineOutput = null, calorieContext = {}) {
  const adaptive = engineOutput?.adaptive || null;
  const behavior = engineOutput?.behavior || null;
  const targets = engineOutput?.targets || null;
  const execution = engineOutput?.execution || null;
  const goal = calorieContext.goal || targets?.active?.goal || 'maintain';

  // Execution quality signals — all relative to the user's own active target
  const loggingCoverage = Number(behavior?.loggingCoverage?.score ?? 0);
  const adherenceScore = Number(behavior?.adherence?.score ?? behavior?.calorieAdherence?.score ?? 0);
  const weightTrend = adaptive?.targetAnalysis?.weightTrend || null;
  const trendDirection = weightTrend?.direction || null;
  const trendReady = weightTrend?.ready === true;
  const confidenceLabel = adaptive?.targetAnalysis?.confidence?.label || null;
  const recommendationType = adaptive?.recommendation?.type || null;

  // Calorie context for weight projection
  const avgCalories = Number(execution?.actual?.averageLoggedKcal ?? calorieContext.avgCalories ?? 0);
  const targetKcal = Number(execution?.planned?.averageTargetKcal ?? calorieContext.targetKcal ?? 0);
  const calorieGap = Number(execution?.deltas?.kcalVsTarget ?? calorieContext.calorieGap ?? 0);
  const loggedDays = calorieContext.loggedDays || [];
  const avgProtein = Number(calorieContext.avgProtein || 0);
  const targetProtein = Number(calorieContext.targetProtein || 0);
  const tdee = Number(calorieContext.tdee || 0);
  const wordingContext = calorieContext.wordingContext || null;
  const programPhaseContext = calorieContext.programPhaseContext || engineOutput?.context?.programPhase || null;
  const phaseInterpretation = buildProgramPhaseInterpretation({
    programPhaseContext,
    activeTarget: targets?.active,
    averageIntakeKcal: avgCalories,
    tdee,
    weightTrend,
  });
  const phaseEnergySentence = phaseInterpretation.energySentence || '';
  const rangeLead = wordingContext?.analysedPhrase || (loggedDays.length >= 14 ? `${Math.round(loggedDays.length / 7)} weeks` : `${loggedDays.length} days`);
  const evidenceSentence = wordingContext?.evidenceSentence || "";

  // Suppress types that are about alignment with the system recommendation
  const alignmentJudgmentTypes = new Set([
    'consider_revised_recommendation',
    'fix_target_first',
  ]);

  const isAlignmentJudgment = alignmentJudgmentTypes.has(recommendationType);

  // ── TDEE-based weight projection ──────────────────────────────────────────
  // This runs FIRST because it doesn't depend on the adaptive system.
  // It's pure math: avg logged intake vs TDEE = real deficit/surplus.
  // Works regardless of adaptive confidence, trend data, or recommendation type.
  const hasCalorieData = avgCalories > 0 && loggedDays.length >= 7;
  const hasTdee = tdee > 0;

  if (hasCalorieData && hasTdee) {
    const realDeficit = round(tdee - avgCalories); // positive = deficit, negative = surplus
    const weeklyKgChange = Math.abs(realDeficit * 7) / 7700;
    const inDeficit = realDeficit > 50;
    const inSurplus = realDeficit < -50;
    const proteinAdequate = avgProtein >= targetProtein * 0.85;
    const proteinNote = proteinAdequate
      ? 'Protein intake is high enough to support muscle preservation.'
      : `Protein is averaging ${avgProtein} g against a ${targetProtein} g target — closing that gap would better protect lean mass.`;
    const weeksText = rangeLead;
    const targetNote = targetKcal ? ` Target is ${targetKcal} kcal (${goal === 'cut' ? 'cut' : goal === 'gain' ? 'gain' : 'maintenance'}).` : '';

    if (inDeficit) {
      return {
        id: 'insights-adaptive-outlook',
        title: `${weeksText}: avg deficit is ${realDeficit} kcal — estimated loss ~${weeklyKgChange.toFixed(2)} kg/week`,
        description: joinInsightSentences(evidenceSentence, `TDEE is ${tdee} kcal and average intake is ${avgCalories} kcal, putting you in a daily deficit of about ${realDeficit} kcal.${targetNote} ${proteinNote}`, phaseEnergySentence),
        tone: phaseInterpretation.energy?.tone || (goal === 'cut' ? 'positive' : 'info'),
        score: 86,
      };
    }

    if (inSurplus) {
      return {
        id: 'insights-adaptive-outlook',
        title: `${weeksText}: avg surplus is ${Math.abs(realDeficit)} kcal — estimated gain ~${weeklyKgChange.toFixed(2)} kg/week`,
        description: joinInsightSentences(evidenceSentence, `TDEE is ${tdee} kcal and average intake is ${avgCalories} kcal, putting you in a daily surplus of about ${Math.abs(realDeficit)} kcal.${targetNote} ${proteinNote}`, phaseEnergySentence),
        tone: phaseInterpretation.energy?.tone || (goal === 'gain' ? 'positive' : 'warning'),
        score: 86,
      };
    }

    // Near maintenance
    return {
      id: 'insights-adaptive-outlook',
      title: `${weeksText}: intake is landing close to TDEE`,
      description: joinInsightSentences(evidenceSentence, `TDEE is ${tdee} kcal and average intake is ${avgCalories} kcal — the gap is small enough that weight should be relatively stable week to week.${targetNote} ${proteinNote}`, phaseEnergySentence),
      tone: phaseInterpretation.energy?.tone || (goal === 'maintain' ? 'positive' : 'info'),
      score: 75,
    };
  }

  // ── Adaptive system checks ────────────────────────────────────────────────
  // Only reached when TDEE projection isn't available.

  // Not enough data for adaptive system to say anything meaningful
  if (loggingCoverage < 40 || !confidenceLabel || ['very_low'].includes(confidenceLabel)) {
    // If we have calorie data but no TDEE, still try target-based fallback
    if (hasCalorieData && targetKcal > 0) {
      const gapVsTarget = round(avgCalories - targetKcal);
      const weeksText = rangeLead;
      if (Math.abs(gapVsTarget) >= 50) {
        return {
          id: 'insights-adaptive-outlook',
          title: `${weeksText}: average intake is ${Math.abs(gapVsTarget)} kcal ${gapVsTarget > 0 ? 'above' : 'below'} target`,
          description: joinInsightSentences(evidenceSentence, `Average intake is ${avgCalories} kcal against the ${targetKcal} kcal target. Complete your profile to unlock TDEE-based weight change estimates.`),
          tone: gapVsTarget > 0 ? 'warning' : 'info',
          score: 60,
        };
      }
    }
    return {
      id: 'insights-adaptive-outlook',
      title: `${rangeLead}: adaptive read is still building`,
      description: joinInsightSentences(evidenceSentence, 'Log consistently for a few more days to unlock a meaningful read of how your execution is tracking against your active target.'),
      tone: 'info',
      score: 40,
    };
  }

  // Goal-aligned trend read — purely about the user's execution vs their goal
  if (trendReady && trendDirection) {
    const goalExpected = goal === 'cut' ? 'down' : goal === 'gain' ? 'up' : 'flat';
    const trendAligned = trendDirection === goalExpected || (goalExpected === 'flat' && ['flat', 'slight_down', 'slight_up'].includes(trendDirection));

    if (trendAligned) {
      const trendLabel = goal === 'cut'
        ? 'Weight trend is moving in the right direction for a cut'
        : goal === 'gain'
          ? 'Weight trend is moving in the right direction for a gain phase'
          : 'Weight trend is holding steady, consistent with a maintenance target';

      const desc = goal === 'cut'
        ? `Recent weigh-ins show a downward trend, which is aligned with the cut target. Keep execution consistent and avoid over-correcting based on single-day fluctuations.`
        : goal === 'gain'
          ? `Recent weigh-ins show an upward trend, which is aligned with the gain target. The key is keeping the rate gradual enough to stay mostly lean.`
          : `Recent weigh-ins are holding relatively stable, which matches the maintenance intent. Day-to-day variance is normal — the average is what matters.`;

      return {
        id: 'insights-adaptive-outlook',
        title: trendLabel,
        description: desc,
        tone: 'positive',
        score: 72,
      };
    }

    // Trend is opposite to goal — actionable signal
    if (goal === 'cut' && trendDirection === 'up') {
      return {
        id: 'insights-adaptive-outlook',
        title: 'Weight trend is moving against the cut target',
        description: `Recent weigh-ins are trending upward while the goal is a cut. This could be a logging gap, a calorie creep pattern, or a temporary retention spike — but it is worth watching the next few days closely.`,
        tone: 'warning',
        score: 75,
      };
    }

    if (goal === 'gain' && trendDirection === 'down') {
      return {
        id: 'insights-adaptive-outlook',
        title: 'Weight trend is moving against the gain target',
        description: `Recent weigh-ins are trending downward while the goal is a gain phase. The calorie target may not be high enough in practice, or logging gaps may be hiding under-eating.`,
        tone: 'warning',
        score: 75,
      };
    }
  }

  // Execution quality read without trend data — based on adherence/logging
  if (!isAlignmentJudgment && recommendationType === 'keep_current_target') {
    return {
      id: 'insights-adaptive-outlook',
      title: 'Execution is tracking well against the active target',
      description: joinInsightSentences(evidenceSentence, `Logging coverage and adherence quality are strong enough to trust the pattern. The active target looks viable based on these logged days.`),
      tone: 'positive',
      score: 65,
    };
  }

  if (recommendationType === 'improve_logging_first') {
    return {
      id: 'insights-adaptive-outlook',
      title: 'More consistent logging would sharpen the read',
      description: joinInsightSentences(evidenceSentence, `The trend is readable but the confidence is limited by logging gaps. A few more fully-logged days would give a much cleaner picture of how execution is tracking against the target.`),
      tone: 'info',
      score: 58,
    };
  }

  if (recommendationType === 'consider_raising_calories' && !isAlignmentJudgment) {
    return {
      id: 'insights-adaptive-outlook',
      title: 'The cut pace looks harder to sustain than the numbers suggest',
      description: `The current deficit looks aggressive relative to recent execution quality. That is not necessarily a problem, but it does increase the risk of a compensation spike on harder days.`,
      tone: 'info',
      score: 62,
    };
  }

  if (recommendationType === 'consider_lowering_calories' && !isAlignmentJudgment) {
    return {
      id: 'insights-adaptive-outlook',
      title: 'Calorie execution is running above what the goal requires',
      description: `Recent trend and adherence data suggest intake is consistently above what the stated goal phase needs. The pattern is readable — this is worth addressing deliberately rather than leaving it as background drift.`,
      tone: 'warning',
      score: 62,
    };
  }

  // Not enough calorie data for projection — fall back to adherence quality
  if (adherenceScore > 0 && adherenceScore < 60) {
    return {
      id: 'insights-adaptive-outlook',
      title: 'Adherence is drifting from the active target',
      description: `Calorie adherence is at ${adherenceScore}% across these logged days, which means the daily execution is not matching the set target consistently. This could mean the target is too ambitious, or that untracked meals are quietly shifting the pattern.`,
      tone: 'warning',
      score: 64,
    };
  }

  if (loggingCoverage > 0 && loggingCoverage < 60) {
    return {
      id: 'insights-adaptive-outlook',
      title: 'Logging gaps are limiting what can be learned',
      description: joinInsightSentences(evidenceSentence, `Only ${loggingCoverage}% of days were logged. The pattern is hard to trust with that much missing — a few more consistently logged days would sharpen the read significantly.`),
      tone: 'info',
      score: 58,
    };
  }

  // Truly nothing useful to say
  return null;
}

const INSIGHTS_MIN_SCORE = 55;

function getInsightCardDedupeKey(card = {}) {
  if (card.id === 'insights-protein-adherence') return 'macro.protein.balance';
  if (card.id === 'insights-weekend-pattern') return 'calorie.weekend.pattern';

  if (card.id === 'insights-recurring-pattern') {
    if (card.patternType === 'weekend-break') return 'calorie.weekend.pattern';
    if (card.patternType === 'protein-carb-crowding') return 'macro.protein.balance';
    if (card.patternType === 'fat-carb-crowding') return 'macro.balance.crowding';
    return `recurring.${card.patternType || 'pattern'}`;
  }

  if (card.id === 'insights-macro-balance') {
    if (/protein/i.test(card.description || '')) return 'macro.protein.balance';
    if (/carbs|fat/i.test(card.description || '')) return 'macro.balance.crowding';
    return 'macro.balance';
  }

  if (card.id === 'insights-adaptive-outlook') return 'adaptive.outlook';
  if (card.id === 'insights-calories') return 'calorie.range.adherence';
  if (card.id === 'insights-pattern-clean') return 'range.pattern.clean';
  if (card.id === 'insights-trust') return 'range.confidence';
  if (card.id === 'insights-logging-consistency') return 'logging.coverage';

  return card.id || 'insights.card';
}

function getInsightCardCategory(card = {}) {
  if (/protein/i.test(card.id || '') || /protein/i.test(card.description || '')) return 'protein';
  if (/macro|carb|fat/i.test(card.id || '') || /carbs|fat/i.test(card.description || '')) return 'macros';
  if (/logging|trust|pattern-clean/i.test(card.id || '')) return 'consistency';
  if (/adaptive|weight/i.test(card.id || '')) return 'weightTrend';
  return 'calories';
}

function getInsightCardSeverity(card = {}) {
  if (card.tone === 'warning') return 'warning';
  if (card.tone === 'positive') return 'good';
  return 'info';
}

function toInsightCandidate(card = {}) {
  return {
    id: card.id,
    dedupeKey: getInsightCardDedupeKey(card),
    category: getInsightCardCategory(card),
    severity: getInsightCardSeverity(card),
    priorityScore: Number(card.score || 0),
    confidence: card.confidence || 'medium',
    evidence: {
      ...(card.evidence || {}),
      patternType: card.patternType || null,
      title: card.title || '',
    },
    evidenceIds: card.evidenceIds || card.evidence?.memoryEvidenceIds || [],
    signalIds: card.signalIds || card.evidence?.memorySignalIds || [],
    brainEvidence: card.brainEvidence || [],
    brainSignals: card.brainSignals || [],
    confidenceSource: card.memoryInfluenced ? 'computed_brain_memory' : '',
    tone: card.tone || 'info',
    screenEligibility: ['insights'],
    wordingKey: card.wordingKey || card.id,
    source: 'insights-surface',
    payload: card,
  };
}


function normalizeInsightCardCopy(card = {}) {
  if (!card || typeof card !== 'object') return card;
  return {
    ...card,
    description: card.description ? normalizeInsightSentenceCase(card.description) : card.description,
  };
}

function rankInsightCards(cards = []) {
  const filtered = cards
    .filter(Boolean)
    .filter((card) => Number(card.score || 0) >= INSIGHTS_MIN_SCORE);

  const nonAdaptiveStrongCount = filtered.filter(
    (card) => card.id !== 'insights-adaptive-outlook' && Number(card.score || 0) >= 75
  ).length;

  const adaptiveSuppressed = filtered.filter((card) => !(
    card.id === 'insights-adaptive-outlook'
    && Number(card.score || 0) <= 60
    && nonAdaptiveStrongCount >= 2
  ));

  const selectedCandidates = selectRecommendationCandidates(
    adaptiveSuppressed.map(toInsightCandidate),
    { screen: 'insights', minPriorityScore: INSIGHTS_MIN_SCORE, maxItems: 6 }
  );

  return unwrapSelectedCandidatePayloads(selectedCandidates)
    .map(({ score, ...rest }) => rest)
    .map(normalizeInsightCardCopy);
}


function getAverageTotals(loggedDays = []) {
  if (!loggedDays.length) {
    return { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 };
  }

  const aggregate = loggedDays.reduce(
    (acc, day) => {
      acc.kcal += Number(day?.totals?.kcal || 0);
      acc.proteinG += Number(day?.totals?.proteinG || 0);
      acc.carbsG += Number(day?.totals?.carbsG || 0);
      acc.fatG += Number(day?.totals?.fatG || 0);
      return acc;
    },
    { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 }
  );

  return {
    kcal: round(aggregate.kcal / loggedDays.length),
    proteinG: round(aggregate.proteinG / loggedDays.length),
    carbsG: round(aggregate.carbsG / loggedDays.length),
    fatG: round(aggregate.fatG / loggedDays.length),
  };
}

function getCalorieStdDev(loggedDays = [], avgKcal = 0) {
  if (!loggedDays.length) return 0;

  const variance = loggedDays.reduce((acc, day) => {
    const diff = Number(day?.totals?.kcal || 0) - avgKcal;
    return acc + diff * diff;
  }, 0) / loggedDays.length;

  return round(Math.sqrt(variance));
}

function getWeekendGap(loggedDays = []) {
  const weekends = loggedDays.filter((day) => {
    const date = new Date(`${day.dayId || day.date || ''}T00:00:00`);
    const weekday = date.getDay();
    return weekday === 5 || weekday === 6;
  });
  const weekdays = loggedDays.filter((day) => {
    const date = new Date(`${day.dayId || day.date || ''}T00:00:00`);
    const weekday = date.getDay();
    return weekday !== 5 && weekday !== 6;
  });

  if (!weekends.length || !weekdays.length) return 0;

  const avgWeekend = round(weekends.reduce((acc, day) => acc + Number(day?.totals?.kcal || 0), 0) / weekends.length);
  const avgWeekday = round(weekdays.reduce((acc, day) => acc + Number(day?.totals?.kcal || 0), 0) / weekdays.length);

  return avgWeekend - avgWeekday;
}


export function analyzeInsightsSurface({
  historyDays = [],
  activeTarget = null,
  range = null,
  engineOutput = null,
} = {}) {
  const rangeContext = buildEngineRangeContext({
    historyDays,
    range,
  });
  const rangeDays = rangeContext.days;
  const loggedDays = rangeContext.loggedDaySummaries;
  const wordingContext = buildInsightsWordingContext(rangeContext);
  if (!loggedDays.length) {
    return [];
  }

  const averages = getAverageTotals(loggedDays);
  const avgCalories = averages.kcal;
  const averageTarget = {
    ...activeTarget,
    kcal: getAverageEngineDayTargetValue(rangeDays, activeTarget, 'kcal'),
    proteinG: getAverageEngineDayTargetValue(rangeDays, activeTarget, 'proteinG'),
    carbsG: getAverageEngineDayTargetValue(rangeDays, activeTarget, 'carbsG'),
    fatG: getAverageEngineDayTargetValue(rangeDays, activeTarget, 'fatG'),
  };
  const targetKcal = Number(averageTarget?.kcal || 0);
  const calorieGap = round(avgCalories - targetKcal);
  const calorieStdDev = getCalorieStdDev(loggedDays, avgCalories);
  const weekendGap = getWeekendGap(loggedDays);
  const loggingCoverage = Number(engineOutput?.behavior?.loggingCoverage?.score || 0);
  const cards = [];

  const caloriesOnTarget = Math.abs(calorieGap) <= 100;
  const varianceClean = calorieStdDev < 300;
  const loggingStrong = loggingCoverage >= 85;

  // Merge calorie + trust into a single stronger card when both are positive
  if (targetKcal && caloriesOnTarget && varianceClean && loggingStrong) {
    cards.push({
      id: 'insights-pattern-clean',
      title: 'The pattern is landing cleanly',
      description: joinInsightSentences(wordingContext.shouldMentionConfidence ? wordingContext.confidenceSentence : '', `Average intake is ${avgCalories} kcal against a ${targetKcal} kcal target, and day-to-day swing is about ${calorieStdDev} kcal. There is no major pattern problem here — the main opportunity is just keeping the consistency running.`),
      tone: 'positive',
      score: 92,
    });
  } else {
    if (targetKcal) {
      cards.push({
        id: 'insights-calories',
        title:
          caloriesOnTarget
            ? 'Calories are averaging close to target'
            : calorieGap > 0
              ? 'Calories are averaging above the active target'
              : 'Calories are averaging below the active target',
        description: joinInsightSentences(
          '',
          caloriesOnTarget
            ? `Average intake is ${avgCalories} kcal against a ${targetKcal} kcal target. The main opportunity now is reducing day-to-day swings rather than changing the target itself.`
            : calorieGap > 0
              ? `Average intake is ${avgCalories} kcal, about +${calorieGap} kcal over target. This is an average across the logged days, not a one-off spike.`
              : `Average intake is ${avgCalories} kcal, about ${calorieGap} kcal versus target. This may be fine for the phase, but it still needs to feel sustainable in real life.`
        ),
        tone: caloriesOnTarget ? 'positive' : calorieGap > 0 ? 'warning' : 'info',
        score: caloriesOnTarget ? 90 : 88,
      });
    }

    cards.push({
      id: 'insights-trust',
      title:
        calorieStdDev >= 350
          ? 'The weekly average looks cleaner than the daily execution'
          : loggingCoverage >= 85
            ? 'The pattern is stable enough to trust'
            : 'The pattern is readable, but confidence is softer',
      description:
        calorieStdDev >= 350
          ? joinInsightSentences(wordingContext.evidenceSentence, `Daily swing is about ${calorieStdDev} kcal, so the average is being held together by higher and lower days cancelling each other out.`)
          : loggingCoverage >= 85
            ? `Day-to-day swing is about ${calorieStdDev} kcal. That makes the main trend reliable enough to act on.`
            : joinInsightSentences(wordingContext.evidenceSentence, `The pattern can still be read, but confidence is lower because too many days are missing.`),
      tone: calorieStdDev >= 350 ? 'warning' : loggingCoverage >= 85 ? 'positive' : 'info',
      score: calorieStdDev >= 350 ? 84 : 80,
    });
  }

  if (weekendGap >= 200) {
    cards.push({
      id: 'insights-weekend-pattern',
      title: 'Weekends are carrying most of the weekly drift',
      description: `Weekend intake is averaging about ${weekendGap} kcal above weekdays. The weekly pattern is probably breaking there more than on normal weekdays.`,
      tone: 'warning',
      score: 83,
    });
  }

  const recurringPatternCard = buildRecurringPatternCard({
    loggedDays,
    activeTarget,
    goal: activeTarget?.goal || 'maintain',
  });
  if (recurringPatternCard) {
    const correctionMemoryMap = buildCorrectionMemory({ loggedDays, activeTarget });
    const correctionMemory = getCorrectionMemoryForPattern(correctionMemoryMap, recurringPatternCard.patternType);
    const firmnessBand = getFirmnessBand({ recurringPattern: recurringPatternCard, correctionMemory });
    const confidenceSentence = getPatternConfidenceSentence({ firmnessBand, recurringPattern: recurringPatternCard, correctionMemory });
    const harmonySentence = getStrategicHarmonySentence({ firmnessBand });
    const extras = [correctionMemory?.note, confidenceSentence, harmonySentence].filter(Boolean).join(' ');
    cards.push(extras
      ? { ...recurringPatternCard, description: `${recurringPatternCard.description} ${extras}` }
      : recurringPatternCard);
  }

  const macroSynthesis = buildMacroSynthesisCard({ averages, activeTarget: averageTarget, wordingContext });
  if (macroSynthesis) {
    cards.push(macroSynthesis);
  }

  // Protein-specific card when protein drift is significant but not captured by macro synthesis
  const avgProtein = round(averages.proteinG);
  const targetProtein = Number(averageTarget?.proteinG || 0);
  if (targetProtein && Math.abs(avgProtein - targetProtein) >= 30) {
    const proteinGap = round(avgProtein - targetProtein);
    const proteinHitDays = loggedDays.filter((d) => {
      const dayProteinTarget = Number(resolveEngineDayTarget(d, activeTarget)?.proteinG || targetProtein);
      const p = Number(d?.totals?.proteinG || 0);
      return dayProteinTarget > 0 && Math.abs(p - dayProteinTarget) / dayProteinTarget <= 0.15;
    }).length;
    cards.push({
      id: 'insights-protein-adherence',
      title: proteinGap > 0 ? 'Protein is consistently running high' : 'Protein is consistently running short',
      description: joinInsightSentences(
        '',
        proteinGap > 0
          ? `Average protein is ${avgProtein} g against a ${targetProtein} g target (+${proteinGap} g). Hit the target on ${proteinHitDays} of ${loggedDays.length} logged days. This may be fine if intentional, but it is pulling calories away from other macros.`
          : `Average protein is ${avgProtein} g against a ${targetProtein} g target (${proteinGap} g). Hit the target on ${proteinHitDays} of ${loggedDays.length} logged days. Consistently missing protein undermines the quality of the calorie pattern.`
      ),
      tone: proteinGap > 0 ? 'info' : 'warning',
      score: 78,
    });
  }

  // Logging consistency card when coverage is notable
  if (loggingCoverage > 0 && loggedDays.length >= 3) {
    const coverageRatio = rangeDays.length > 0 ? loggedDays.length / rangeDays.length : 0;
    if (coverageRatio < 0.5) {
      cards.push({
        id: 'insights-logging-consistency',
        title: 'Less than half the selected days were logged',
        description: joinInsightSentences(wordingContext.evidenceSentence, `The averages are based only on logged days, which may paint an incomplete picture if the unlogged days had different eating patterns.`),
        tone: 'warning',
        score: 76,
      });
    }
  }

  cards.push(buildAdaptiveCard(engineOutput, { avgCalories, targetKcal, calorieGap, loggedDays, avgProtein: round(averages.proteinG), targetProtein: Number(averageTarget?.proteinG || 0), goal: activeTarget?.goal, tdee: Number(engineOutput?.physiology?.tdee || 0), wordingContext, programPhaseContext: engineOutput?.context?.programPhase || null }));

  const memoryAdjustedCards = applyInsightsMemoryGuidanceToCards(cards, engineOutput?.memory || null);
  const ranked = rankInsightCards(memoryAdjustedCards);

  // Build a smart header based on what the strongest findings actually say
  const headerTitle = buildInsightsHeaderTitle({ ranked, calorieGap, caloriesOnTarget, loggedDays, rangeDays, goal: activeTarget?.goal, rangeContext });
  const headerTone = ranked[0]?.tone || 'info';

  return [
    {
      id: 'insights-header',
      title: headerTitle,
      tone: headerTone,
      isSummary: true,
    },
    ...ranked,
  ];
}

function buildInsightsHeaderTitle({ ranked = [], calorieGap = 0, caloriesOnTarget = false, loggedDays = [], rangeDays = [], goal = 'maintain', rangeContext = null } = {}) {
  const count = ranked.length;
  const hasWarning = ranked.some((c) => c.tone === 'warning');
  const allPositive = ranked.every((c) => c.tone === 'positive');
  const wordingContext = buildInsightsWordingContext(rangeContext || { loggedDays: loggedDays.length, totalDays: rangeDays.length });
  const prefix = wordingContext.headerPrefix;

  if (allPositive && count > 0) {
    return `${prefix} — the pattern is on track`;
  }

  const recurringPattern = ranked.find((c) => c.id === 'insights-recurring-pattern');
  if (recurringPattern) {
    return `${prefix} — ${getRecurringPatternHeaderLabel(recurringPattern)}`;
  }

  if (hasWarning && !caloriesOnTarget && calorieGap > 0) {
    const goalLabel = goal === 'cut' ? 'cut' : goal === 'gain' ? 'gain' : 'target';
    return `${prefix} — calorie drift is the main pressure on the ${goalLabel}`;
  }

  if (hasWarning) {
    return `${prefix} — ${count} finding${count !== 1 ? 's' : ''} worth reviewing`;
  }

  return `${prefix} — no major pattern conflict`;
}
