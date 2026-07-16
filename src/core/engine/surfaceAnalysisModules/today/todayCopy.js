import { round, clampToPositive } from '../shared.js';
import { getFirmnessBand, getActionConfidencePrefix, getStrategicHarmonySentence } from '../../brainKernel/confidenceScoring.js';
import { summarizeMacroState } from './todayMacros.js';
import { getTodayTdeeContext, shouldCarryConstrainedRoom } from './todayState.js';


const EMPTY_DAY_GUIDANCE_BY_GOAL = Object.freeze({
  cut: Object.freeze([
    { title: 'A clean day can still start well', description: 'Nothing is logged yet, which means the best first move is simply getting the first meal in cleanly. One deliberate entry gives the cut a structure to build on.' },
    { title: 'The cut is still fully in your control', description: 'No food is logged yet today. Start with a protein-led meal and let the rest of the day build from there instead of reacting later.' },
    { title: 'An empty log is still a reset window', description: 'Today is still open. Logging the first meal early makes it easier to protect the deficit without needing a late correction.' },
    { title: 'Start simple and let the day tighten naturally', description: 'With no entries yet, the smartest move is a clean first meal that gives protein a head start and leaves the rest of the calories flexible.' },
    { title: 'You still have the full cut runway available', description: 'Nothing is committed yet today. A solid first entry keeps the day intentional instead of turning the evening into catch-up.' },
    { title: 'The first good decision still matters most', description: 'No meals are logged yet. Start with something easy to land, then let fitmacros help tighten the rest of the day around it.' },
  ]),
  gain: Object.freeze([
    { title: 'The day is still open for productive fuel', description: 'Nothing is logged yet today. A real first meal gets the gain phase moving and makes it easier to use the rest of the runway well.' },
    { title: 'There is still plenty of room to build the day', description: 'No entries are logged yet. Start with protein and enough energy so the day does not drift into under-fuelling.' },
    { title: 'You have full runway to make today count', description: 'An empty log is not a problem yet. Get the first proper meal in and build the rest of the gain day around it.' },
    { title: 'Start early enough that the surplus stays clean', description: 'No food is logged yet. A strong first meal makes the rest of the calories easier to land without forcing them late.' },
    { title: 'Today can still become a very usable gain day', description: 'Nothing is logged yet, so the main job is starting with a productive meal instead of leaving too much runway for later.' },
    { title: 'The best move now is simply getting started', description: 'With no entries yet, the gain phase still has full flexibility. Log the first meal and let the remaining calories work for you.' },
  ]),
  maintain: Object.freeze([
    { title: 'The day is still fully open', description: 'Nothing is logged yet today. Start with the first meal and let the rest of the day stay steady rather than reactive.' },
    { title: 'A quiet start can still become a balanced day', description: 'No food is logged yet. One normal, well-tracked meal is enough to give the day a clean baseline.' },
    { title: 'You still have full flexibility today', description: 'An empty log just means the day has not started on paper yet. Log the first meal and keep the rest simple and consistent.' },
    { title: 'Start with one good entry and build from there', description: 'Nothing is committed yet today. A clean first meal makes it much easier to keep the day stable without overthinking it.' },
    { title: 'Today can still land smoothly', description: 'No entries are logged yet. Start the log when the first meal happens, then use the rest of the day to stay even and predictable.' },
    { title: 'The easiest way to steady the day is to begin it', description: 'With no meals logged yet, the best move is simply tracking the first one and letting the pattern develop from there.' },
  ]),
});


export function getEmptyDayGuidance({ activeTarget = null } = {}) {
  const goal = activeTarget?.goal || 'maintain';
  const pool = EMPTY_DAY_GUIDANCE_BY_GOAL[goal] || EMPTY_DAY_GUIDANCE_BY_GOAL.maintain;
  const seed =
    round(activeTarget?.kcal || 0) +
    round(activeTarget?.proteinG || 0) +
    round(activeTarget?.carbsG || 0) +
    round(activeTarget?.fatG || 0);
  return pool[Math.abs(seed) % pool.length];
}


export function getTodaySummaryTitle({ state = 'open', goal = 'maintain', remaining = {}, targetKcal = 0, tdee = 0 } = {}) {
  const remainingKcal = Number(remaining.kcal || 0);
  const proteinGap = Number(remaining.proteinG || 0);
  const fatGap = Number(remaining.fatG || 0);

  if (state === 'closed') {
    const tdeeContext = getTodayTdeeContext({ remaining, targetKcal, tdee, goal });

    if (remainingKcal < -50) {
      if (tdeeContext?.tdeeGap > 0) {
        return `${Math.abs(round(remainingKcal))} kcal over budget — still about ${tdeeContext.tdeeGap} kcal below TDEE`;
      }
      if (tdeeContext?.tdeeGap < 0) {
        return `${Math.abs(round(remainingKcal))} kcal over budget — now about ${Math.abs(tdeeContext.tdeeGap)} kcal above TDEE`;
      }
      if (goal === 'cut') {
        return `${Math.abs(round(remainingKcal))} kcal over budget — protect the deficit from here`;
      }
      return `${Math.abs(round(remainingKcal))} kcal over budget — stop here and reset tomorrow`;
    }

    if (tdeeContext?.tdeeGap > 0) {
      return `No calorie room left — still about ${tdeeContext.tdeeGap} kcal below TDEE`;
    }
    if (tdeeContext?.tdeeGap < 0) {
      return `No calorie room left — now about ${Math.abs(tdeeContext.tdeeGap)} kcal above TDEE`;
    }
    if (goal === 'gain') {
      return `No calorie room left — reset tomorrow more cleanly`;
    }
    return `No calorie room left — the day is done`;
  }

  if (state === 'nearly_closed') {
    const kcalText = `${clampToPositive(remaining.kcal)} kcal left`;
    if (proteinGap > 20) {
      return `${kcalText} with protein still ${round(proteinGap)} g short — any last move has to be very selective`;
    }
    if (fatGap < -10) {
      return `${kcalText} but fat already ${Math.abs(round(fatGap))} g over — the finish has to stay lighter`;
    }
    return `${kcalText} — the finish needs to stay controlled`;
  }

  if (state === 'constrained') {
    const kcalText = `${clampToPositive(remaining.kcal)} kcal left`;
    if (goal === 'gain' && clampToPositive(remaining.kcal) >= 250) {
      return `${kcalText} — do not leave the day under-fuelled`;
    }
    if (shouldCarryConstrainedRoom({ remaining, goal, state })) {
      return `${kcalText} — the paper room is less useful than a clean stop here`;
    }
    if (goal === 'cut') {
      return `${kcalText} — the next move should protect the cut`;
    }
    return `${kcalText} — the next choice matters`;
  }

  // Open day
  const kcalText = `${clampToPositive(remaining.kcal)} kcal left`;
  if (goal === 'gain' && clampToPositive(remaining.kcal) >= 400) {
    return `${kcalText} — the day is open enough to finish productively`;
  }
  if (goal === 'cut') {
    return `${kcalText} — cleaner choices will pay off more than filler calories`;
  }
  return `${kcalText} — the day is still open and flexible`;
}


export function buildTodaySummaryOpener({ remaining = {}, state = 'open', goal = 'maintain', targetKcal = 0, tdee = 0 } = {}) {
  const kcal = clampToPositive(remaining.kcal);
  const macros = summarizeMacroState({ remaining });

  // Closed day: lead with actual numbers — macro details are in the detail lines below
  if (state === 'closed') {
    const tdeeContext = getTodayTdeeContext({ remaining, targetKcal, tdee, goal });

    if (Number(remaining.kcal || 0) < -50) {
      if (tdeeContext?.tdeeGap > 0) {
        return `Even with the ${Math.abs(round(remaining.kcal))} kcal overshoot, intake is still about ${tdeeContext.tdeeGap} kcal below TDEE — the miss is real, but it has not spilled past maintenance, so the smart move is to stop here and recover tomorrow.`;
      }
      if (tdeeContext?.tdeeGap < 0) {
        return `Even after the ${Math.abs(round(remaining.kcal))} kcal overshoot, intake is now about ${Math.abs(tdeeContext.tdeeGap)} kcal above TDEE — the day has spilled past maintenance, so stop here before the miss compounds further.`;
      }
      if (goal === 'cut') {
        return `The day is ${Math.abs(round(remaining.kcal))} kcal over target, so the best move now is damage control — stop here and protect what is left of the cut instead of widening the overshoot.`;
      }
      return `The day ran ${Math.abs(round(remaining.kcal))} kcal past the target. Any extra food now adds noise rather than value.`;
    }
    if (tdeeContext?.tdeeGap > 0) {
      return `No calorie room is left, but intake is still about ${tdeeContext.tdeeGap} kcal below TDEE — stop here, because finishing below maintenance is smarter than chasing leftover macros on paper.`;
    }
    if (tdeeContext?.tdeeGap < 0) {
      return `No calorie room is left and intake is now about ${Math.abs(tdeeContext.tdeeGap)} kcal above TDEE — the useful move is to stop here and reset tomorrow cleanly.`;
    }
    if (goal === 'gain') {
      return `No calorie room is left, and the day has run its course for useful fuelling — a forced extra meal now adds noise rather than productive gain.`;
    }
    return kcal === 0
      ? `No calorie room is left, so the day is effectively done without needing to chase the last few grams on paper.`
      : `Only about ${kcal} kcal remain, so the day is close enough to done that finishing here beats chasing the last few grams on paper.`;
  }

  // Nearly closed: lead with the dominant constraint
  if (state === 'nearly_closed') {
    if (macros.proteinLow && macros.fatOver) {
      return `About ${kcal} kcal remain, but fat is already over and protein is still ${round(macros.protein)} g short — the only useful move is a very lean protein source or nothing.`;
    }
    if (macros.proteinLow) {
      return `About ${kcal} kcal remain and protein is still ${round(macros.protein)} g short, so any last move should be a lean protein source rather than extras.`;
    }
    if (macros.fatOver) {
      return `About ${kcal} kcal remain but fat is already ${Math.abs(round(macros.fat))} g over — the finish needs to stay very light or skip entirely.`;
    }
    return `About ${kcal} kcal remain with the day in good shape, so a small structured finish is still possible if it stays controlled.`;
  }

  // Constrained: lead with the most actionable signal
  if (state === 'constrained') {
    if (goal === 'gain' && macros.proteinLow) {
      return `${kcal} kcal are still available and protein is ${round(macros.protein)} g short — a protein-led meal here would make the day genuinely productive for a gain phase.`;
    }
    if (goal === 'gain') {
      return `${kcal} kcal are still available, which is meaningful runway for a gain phase — leaving too much of this unused would make the day under-productive.`;
    }
    if (goal === 'cut' && macros.fatOver) {
      return `${kcal} kcal remain but fat is already ${Math.abs(round(macros.fat))} g over — the cleaner finish keeps the next choice lean and protects the deficit.`;
    }
    if (shouldCarryConstrainedRoom({ remaining, goal, state })) {
      return `${kcal} kcal are technically still available, but the useful job is already done for tonight. The remaining paper room is better carried into tomorrow than spent on a token finish now.`;
    }
    if (goal === 'cut') {
      return `${kcal} kcal remain, so there is still room to finish well — the cut is protected as long as the next choice stays deliberate rather than habitual.`;
    }
    if (macros.proteinLow) {
      return `${kcal} kcal are still available and protein is ${round(macros.protein)} g short — a protein-led meal now would close the main gap cleanly.`;
    }
    return `${kcal} kcal are still available, so there is room to finish the day without forcing a hard correction.`;
  }

  // Open day: lead with goal-relevant framing
  if (goal === 'gain' && macros.proteinLow) {
    return `${kcal} kcal are available and protein is ${round(macros.protein)} g short — the day is wide open and a protein-anchored meal would make a real difference for a gain phase.`;
  }
  if (goal === 'gain') {
    return `${kcal} kcal are available, which is substantial runway — using it well matters more for a gain phase than saving it.`;
  }
  if (goal === 'cut' && macros.fatOver) {
    return `${kcal} kcal remain but fat is already ${Math.abs(round(macros.fat))} g over — the day is still open, but the constraint to manage is fat, not calories.`;
  }
  if (goal === 'cut') {
    return `${kcal} kcal remain, so there is real room left — the cut stays protected as long as the next meal is chosen with some intention.`;
  }
  if (macros.proteinLow) {
    return `${kcal} kcal are available and protein is ${round(macros.protein)} g short — the day is open and a protein-led choice now would close the main gap.`;
  }
  return `${kcal} kcal are available, so the day is open and flexible — a structured next meal will keep things landing cleanly.`;
}


export function buildClosedDayLines({ remaining = {}, goal = 'maintain' } = {}) {
  const macros = summarizeMacroState({ remaining });
  // Note: the "stop here" message lives in buildTodaySummaryOpener for closed days.
  // Detail lines here add only NEW information: constraint specifics and carry-forward.
  const lines = [];

  if (macros.proteinOver && macros.fatOver) {
    lines.push({
      id: 'today-protein-fat-over',
      category: 'constraint',
      priority: 90,
      description: `Protein is already about ${Math.abs(round(macros.protein))} g over target and fat is about ${Math.abs(round(macros.fat))} g over, so extra food now is more likely to widen the drift than improve the day.`,
      tone: 'warning',
    });
  } else if (macros.proteinOver) {
    lines.push({
      id: 'today-protein-over',
      category: 'constraint',
      priority: 85,
      description: `Protein is already about ${Math.abs(round(macros.protein))} g over target, so another protein-heavy meal is not the job anymore tonight.`,
      tone: 'info',
    });
  } else if (macros.fatOver) {
    lines.push({
      id: 'today-fat-over',
      category: 'constraint',
      priority: 85,
      description: `Fat is already about ${Math.abs(round(macros.fat))} g over target, so any extra food now is more likely to widen the drift than help the day.`,
      tone: 'warning',
    });
  }

  if (macros.carbsMeaningful) {
    lines.push({
      id: 'today-carry-forward',
      category: 'carry',
      priority: 80,
      description:
        goal === 'cut'
          ? `Carbs may still look open by about ${round(macros.carbs)} g, but with calories effectively gone they are better left unused and carried as tomorrow energy flexibility.`
          : goal === 'gain'
            ? `Carbs may still look open by about ${round(macros.carbs)} g, but tonight is not the right place to chase them. Use that flexibility tomorrow when it can support a cleaner gain day.`
            : `Carbs may still look open by about ${round(macros.carbs)} g, but that room is not meaningfully usable anymore tonight. It is better to leave it unused than force food into a closed day.`,
      tone: 'info',
    });
  }

  return lines;
}


export function buildConstrainedDayLines({ remaining = {}, goal = 'maintain', state = 'constrained' } = {}) {
  const macros = summarizeMacroState({ remaining });
  const lines = [];

  // The summary opener already leads with the kcal remaining and goal framing,
  // so detail lines should only add actionable constraint information.

  if (macros.proteinLow) {
    lines.push({
      id: 'today-protein-gap',
      category: 'constraint',
      priority: 90,
      description:
        goal === 'gain'
          ? `Protein is still ${round(macros.protein)} g short — the next meal should be protein-led to make this a productive gain day.`
          : `Protein is still ${round(macros.protein)} g short, so the next meal should be built around a leaner protein source before spending the rest on extras.`,
      tone: 'warning',
    });
  } else if (macros.proteinOver && Number(remaining.kcal || 0) <= 350) {
    lines.push({
      id: 'today-protein-covered',
      category: 'constraint',
      priority: 82,
      description: `Protein is already about ${Math.abs(round(macros.protein))} g over target, so there is no need to force another protein-heavy meal if calories or fat are getting tight.`,
      tone: 'info',
    });
  }

  if (macros.fatOver) {
    lines.push({
      id: 'today-fat-over-constrained',
      category: 'constraint',
      priority: 88,
      description: `Fat is already about ${Math.abs(round(macros.fat))} g over target, so the rest of the day should stay lighter — avoid oily add-ons or fried choices that quietly widen the drift.`,
      tone: 'warning',
    });
  } else if (macros.fatTight) {
    lines.push({
      id: 'today-fat-tight',
      category: 'constraint',
      priority: 84,
      description: `Fat only has about ${clampToPositive(macros.fat)} g left, so any next meal needs to stay relatively lean to finish the day cleanly.`,
      tone: 'warning',
    });
  }

  if (shouldCarryConstrainedRoom({ remaining, goal, state })) {
    lines.push({
      id: 'today-constrained-carry-forward',
      category: 'carry',
      priority: 76,
      description: `Carbs may still look open by about ${round(macros.carbs)} g, but the stronger move is to leave that flexibility for tomorrow instead of forcing a low-value finish tonight.`,
      tone: 'info',
    });
  } else if (macros.carbsMeaningful && Number(remaining.kcal || 0) > 260 && !macros.fatOver && state !== 'nearly_closed') {
    lines.push({
      id: 'today-carb-flexibility',
      category: 'support',
      priority: 65,
      description: `Carbs still have about ${round(macros.carbs)} g available, which gives flexibility as long as the choice still respects the bigger calorie and fat picture.`,
      tone: 'positive',
    });
  }

  return lines;
}


export function buildOpenDayLines({ remaining = {}, goal = 'maintain' } = {}) {
  const macros = summarizeMacroState({ remaining });
  const lines = [];

  // The summary opener already leads with the kcal number and goal framing,
  // so detail lines should only add NEW actionable information.

  if (macros.proteinLow) {
    lines.push({
      id: 'today-open-protein-gap',
      category: 'constraint',
      priority: 86,
      description: `Protein is still short by about ${round(macros.protein)} g, so the next meal should still be anchored around protein rather than letting carbs or fats lead the decision.`,
      tone: 'warning',
    });
  }

  if (macros.fatTight) {
    lines.push({
      id: 'today-open-fat-tight',
      category: 'constraint',
      priority: 76,
      description: `Fat only has about ${clampToPositive(macros.fat)} g left, so cleaner low-fat choices will keep the rest of the day easier to land.`,
      tone: 'warning',
    });
  } else if (macros.fatOver) {
    lines.push({
      id: 'today-open-fat-over',
      category: 'constraint',
      priority: 82,
      description: `Fat is already about ${Math.abs(round(macros.fat))} g over target, so the remaining meals should stay lean to avoid widening that drift further.`,
      tone: 'warning',
    });
  }

  if (macros.carbsMeaningful && Number(remaining.kcal || 0) > 300 && !macros.fatOver) {
    lines.push({
      id: 'today-open-carb-room',
      category: 'support',
      priority: 64,
      description: `Carbs still have about ${round(macros.carbs)} g available, so there is room for energy as long as the meal still respects the bigger calorie and fat picture.`,
      tone: 'positive',
    });
  }

  return lines;
}


export function buildTodayActionFamilyLine({ actionFamily = 'controlled_finish', remaining = {}, goal = 'maintain', recurringPattern = null, correctionMemory = null } = {}) {
  const remainingKcal = clampToPositive(remaining.kcal);
  const proteinGap = Number(remaining.proteinG || 0);
  const firmnessBand = getFirmnessBand({ recurringPattern, correctionMemory });
  const confidencePrefix = getActionConfidencePrefix({ firmnessBand });
  const strategy = ['stop_here', 'defer_to_tomorrow'].includes(actionFamily) ? 'fragile' : actionFamily === 'productive_completion' ? 'preferred' : 'default';
  const harmonySentence = getStrategicHarmonySentence({ firmnessBand, strategy });

  if (actionFamily === 'stop_here') {
    return {
      id: 'today-action-family',
      category: 'plan',
      priority: 95,
      description: goal === 'cut'
        ? `${confidencePrefix} stop here and protect the deficit instead of chasing paper-only macro room.`
        : `${confidencePrefix} stop here rather than forcing another low-value meal into a closed day.`,
      tone: 'warning',
    };
  }

  if (actionFamily === 'defer_to_tomorrow') {
    return {
      id: 'today-action-family',
      category: 'plan',
      priority: 94,
      description: `${correctionMemory?.note ? `${correctionMemory.note} ` : ''}${confidencePrefix} leave the technically open runway unused and carry that flexibility into tomorrow instead of forcing a token finish tonight.`,
      tone: 'info',
    };
  }

  if (actionFamily === 'lean_recovery') {
    const patternLabel = recurringPattern?.patternType === 'protein-carb-crowding'
      ? 'leaner carb-supportive choice'
      : recurringPattern?.patternType === 'fat-carb-crowding'
        ? 'leaner lower-fat choice'
        : 'lighter recovery choice';
    return {
      id: 'today-action-family',
      category: 'plan',
      priority: 93,
      description: proteinGap > 0
        ? `${correctionMemory?.note ? `${correctionMemory.note} ` : ''}${confidencePrefix} a ${patternLabel} that closes part of the remaining gap without repeating the same macro tradeoff again. ${harmonySentence}`
        : `${correctionMemory?.note ? `${correctionMemory.note} ` : ''}${confidencePrefix} a ${patternLabel} rather than another heavy meal that widens the drift further. ${harmonySentence}`,
      tone: 'positive',
    };
  }

  if (actionFamily === 'productive_completion') {
    return {
      id: 'today-action-family',
      category: 'plan',
      priority: 92,
      description: `${correctionMemory?.note ? `${correctionMemory.note} ` : ''}${confidencePrefix} a real finishing meal that uses the remaining runway productively instead of letting the day stay under-fuelled. ${harmonySentence}`,
      tone: 'positive',
    };
  }

  return {
    id: 'today-action-family',
    category: 'plan',
    priority: 88,
    description: remainingKcal > 0
      ? `${confidencePrefix} keep the finish controlled and deliberate so the day stays clean without creating a new correction problem. ${harmonySentence}`
      : `${confidencePrefix} keep the finish small and deliberate.`,
    tone: 'info',
  };
}


export function buildTemplateSuggestionLines({ suggestions = [], remaining = {}, goal = 'maintain', actionFamily = 'controlled_finish' } = {}) {
  if (!suggestions.length) return [];

  const remainingKcal = clampToPositive(remaining.kcal);
  const lines = [];

  suggestions.forEach((suggestion, index) => {
    if (!suggestion?.template?.name) return;

    const portionText =
      suggestion.portion === 1
        ? 'A full portion'
        : suggestion.portion === 0.75
          ? 'About three quarters'
          : 'About half a portion';

    const macroText = `${suggestion.kcal} kcal with ${suggestion.proteinG} g protein, ${suggestion.carbsG} g carbs, and ${suggestion.fatG} g fat`;

    // Be honest about whether the food closes the day or just covers part of it
    const coverageRatio = remainingKcal > 0 ? suggestion.kcal / remainingKcal : 1;
    let fitContext;
    if (coverageRatio >= 0.85) {
      fitContext = actionFamily === 'lean_recovery'
        ? 'That helps recover the day without repeating the same drift again.'
        : goal === 'cut'
          ? 'That would close the day cleanly without overshooting the main constraints.'
          : goal === 'gain'
            ? 'That would fill most of the remaining runway productively.'
            : 'That would bring the day to a clean finish.';
    } else if (coverageRatio >= 0.5) {
      fitContext = `That covers about ${Math.round(coverageRatio * 100)}% of the remaining runway — a reasonable step without overshooting.`;
    } else {
      fitContext = `That covers about ${Math.round(coverageRatio * 100)}% of the remaining runway, so it is a lighter move that leaves room for another choice later.`;
    }

    lines.push({
      id: `today-template-suggestion-${index}`,
      category: index === 0 ? 'template' : 'template-alt',
      priority: index === 0 ? (goal === 'gain' ? 76 : 74) : 60,
      description: `${portionText} of ${suggestion.template.name} comes out to about ${macroText}. ${fitContext}`,
      tone: 'positive',
    });
  });

  return lines;
}


export function getTodayStatusLabel({ state = 'open', goal = 'maintain', remaining = {} } = {}) {
  const kcalRemaining = Number(remaining.kcal || 0);
  const proteinRemaining = Number(remaining.proteinG || 0);
  const fatRemaining = Number(remaining.fatG || 0);

  // Over on calories — this takes priority over "closed" because the user
  // blew past the target, not just finished it
  if (kcalRemaining < -80) {
    return 'Over';
  }

  // Materially over on macros AND calories are negative (not just used up)
  if (kcalRemaining < 0 && proteinRemaining < -50 && fatRemaining < -15) {
    return 'Over';
  }

  if (state === 'closed') {
    // Closed near target — the budget was used, not exceeded
    return 'Done';
  }

  // Under-fuelled for gain
  if (goal === 'gain' && kcalRemaining > 500) {
    return 'Under';
  }

  // Nearly closed but not over — still actionable
  if (state === 'nearly_closed') {
    if (fatRemaining < -10 || proteinRemaining < -30) {
      return 'Watch';
    }
    return 'On track';
  }

  // Constrained — depends on goal and dominant constraint
  if (state === 'constrained') {
    if (fatRemaining < -10) {
      return 'Watch';
    }
    return 'On track';
  }

  // Open — check macro pressure
  if (fatRemaining < -8) {
    return 'Watch';
  }

  return 'On track';
}


export function buildTodaySummaryDescription({
  remaining = {},
  state = 'open',
  goal = 'maintain',
  targetKcal = 0,
  tdee = 0,
  actionFamily = 'controlled_finish',
  recurringPattern = null,
  correctionMemory = null,
} = {}) {
  const firmnessBand = getFirmnessBand({ recurringPattern, correctionMemory });
  if (actionFamily === 'defer_to_tomorrow') {
    return `The technically open macros are not the real opportunity anymore — the smarter move is to leave that flexibility for tomorrow instead of forcing a token finish tonight. ${getStrategicHarmonySentence({ firmnessBand, strategy: 'fragile' })}`;
  }

  if (actionFamily === 'lean_recovery') {
    if (recurringPattern?.patternType === 'protein-carb-crowding') {
      return `The useful move now is a leaner carb-supportive finish, not another protein-led choice that repeats the same pattern again. ${getStrategicHarmonySentence({ firmnessBand })}`;
    }
    if (recurringPattern?.patternType === 'fat-carb-crowding') {
      return `The useful move now is a lighter lower-fat finish so the day stops repeating the same fat-heavy tradeoff again. ${getStrategicHarmonySentence({ firmnessBand })}`;
    }
    return `The useful move now is a lighter recovery choice that improves the day without creating a bigger correction problem. ${getStrategicHarmonySentence({ firmnessBand })}`;
  }

  if (actionFamily === 'productive_completion') {
    return `The day is still open enough to use productively, so a real finishing meal is still worth landing instead of leaving the runway unused. ${getStrategicHarmonySentence({ firmnessBand, strategy: 'preferred' })}`;
  }

  if (actionFamily === 'stop_here') {
    return buildTodaySummaryOpener({ remaining, state, goal, targetKcal, tdee });
  }

  return buildTodaySummaryOpener({ remaining, state, goal, targetKcal, tdee });
}

