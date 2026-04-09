function round(value) {
  return Math.round(Number(value || 0));
}

function formatSignedGrams(value) {
  const normalized = round(value);
  return `${normalized > 0 ? '+' : ''}${normalized}g`;
}

function getMacroLabel(key) {
  if (key === 'protein') return 'protein';
  if (key === 'carbs') return 'carbs';
  if (key === 'fat') return 'fat';
  return 'macros';
}

function clampToPositive(value) {
  return Math.max(round(value), 0);
}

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

function getEmptyDayGuidance({ activeTarget = null } = {}) {
  const goal = activeTarget?.goal || 'maintain';
  const pool = EMPTY_DAY_GUIDANCE_BY_GOAL[goal] || EMPTY_DAY_GUIDANCE_BY_GOAL.maintain;
  const seed =
    round(activeTarget?.kcal || 0) +
    round(activeTarget?.proteinG || 0) +
    round(activeTarget?.carbsG || 0) +
    round(activeTarget?.fatG || 0);
  return pool[Math.abs(seed) % pool.length];
}

function getGoalProfile(goal = 'maintain') {
  if (goal === 'cut') {
    return {
      goal: 'cut',
      closedKcalThreshold: 120,
      nearlyClosedKcalThreshold: 260,
      constrainedKcalThreshold: 550,
      allowedTemplateCalorieOvershoot: 20,
      templateMinRemainingKcal: 180,
      fatOverThreshold: -10,
      proteinOverThreshold: -35,
      summaryTone: 'warning',
    };
  }

  if (goal === 'gain') {
    return {
      goal: 'gain',
      closedKcalThreshold: 90,
      nearlyClosedKcalThreshold: 220,
      constrainedKcalThreshold: 500,
      allowedTemplateCalorieOvershoot: 70,
      templateMinRemainingKcal: 220,
      fatOverThreshold: -12,
      proteinOverThreshold: -45,
      summaryTone: 'positive',
    };
  }

  return {
    goal: 'maintain',
    closedKcalThreshold: 100,
    nearlyClosedKcalThreshold: 240,
    constrainedKcalThreshold: 520,
    allowedTemplateCalorieOvershoot: 40,
    templateMinRemainingKcal: 180,
    fatOverThreshold: -12,
    proteinOverThreshold: -40,
    summaryTone: 'info',
  };
}

function classifyTodayState({ remaining = {}, goal = 'maintain' } = {}) {
  const goalProfile = getGoalProfile(goal);
  const remainingKcal = Number(remaining.kcal || 0);

  if (remainingKcal <= goalProfile.closedKcalThreshold) {
    return 'closed';
  }

  if (remainingKcal <= goalProfile.nearlyClosedKcalThreshold) {
    return 'nearly_closed';
  }

  if (remainingKcal <= goalProfile.constrainedKcalThreshold) {
    return 'constrained';
  }

  return 'open';
}

function getTodayTdeeContext({ remaining = {}, targetKcal = 0, tdee = 0 } = {}) {
  const resolvedTargetKcal = Number(targetKcal || 0);
  const resolvedTdee = Number(tdee || 0);

  if (resolvedTargetKcal <= 0 || resolvedTdee <= 0) {
    return null;
  }

  const consumedKcal = resolvedTargetKcal - Number(remaining.kcal || 0);
  return {
    consumedKcal: round(consumedKcal),
    tdeeGap: round(resolvedTdee - consumedKcal),
    tdee: round(resolvedTdee),
  };
}

function getTodaySummaryTitle({ state = 'open', goal = 'maintain', remaining = {}, targetKcal = 0, tdee = 0 } = {}) {
  const remainingKcal = Number(remaining.kcal || 0);
  const proteinGap = Number(remaining.proteinG || 0);
  const fatGap = Number(remaining.fatG || 0);

  if (state === 'closed') {
    const tdeeContext = getTodayTdeeContext({ remaining, targetKcal, tdee });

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

function summarizeMacroState({ remaining = {} } = {}) {
  const protein = Number(remaining.proteinG || 0);
  const carbs = Number(remaining.carbsG || 0);
  const fat = Number(remaining.fatG || 0);

  return {
    protein,
    carbs,
    fat,
    proteinOver: protein < -20,
    proteinLow: protein > 25,
    fatOver: fat < -8,
    fatTight: fat >= 0 && fat <= 12,
    carbsMeaningful: carbs > 35,
  };
}

function buildTodaySummaryOpener({ remaining = {}, state = 'open', goal = 'maintain', targetKcal = 0, tdee = 0 } = {}) {
  const kcal = clampToPositive(remaining.kcal);
  const macros = summarizeMacroState({ remaining });

  // Closed day: lead with actual numbers — macro details are in the detail lines below
  if (state === 'closed') {
    const tdeeContext = getTodayTdeeContext({ remaining, targetKcal, tdee });

    if (Number(remaining.kcal || 0) < -50) {
      if (tdeeContext?.tdeeGap > 0) {
        return `The calorie budget is ${Math.abs(round(remaining.kcal))} kcal over, but intake is still running about ${tdeeContext.tdeeGap} kcal below TDEE — stop here instead of turning a contained overshoot into a bigger one.`;
      }
      if (tdeeContext?.tdeeGap < 0) {
        return `The calorie budget is ${Math.abs(round(remaining.kcal))} kcal over and intake is now about ${Math.abs(tdeeContext.tdeeGap)} kcal above TDEE — stop here before the overshoot compounds further.`;
      }
      if (goal === 'cut') {
        return `The calorie budget is ${Math.abs(round(remaining.kcal))} kcal over — stop here and protect the deficit rather than compounding the overshoot.`;
      }
      return `The day ran ${Math.abs(round(remaining.kcal))} kcal past the target. Any extra food now adds noise rather than value.`;
    }
    if (tdeeContext?.tdeeGap > 0) {
      return `Your calorie balance is effectively used, but intake is still about ${tdeeContext.tdeeGap} kcal below TDEE — finishing here is better than chasing leftover macros on paper.`;
    }
    if (tdeeContext?.tdeeGap < 0) {
      return `Your calorie balance is effectively used and intake is now about ${Math.abs(tdeeContext.tdeeGap)} kcal above TDEE — the useful move is to stop here and reset tomorrow cleanly.`;
    }
    if (goal === 'gain') {
      return `With just ${kcal} kcal left, the day has run its course for useful fuelling — a forced extra meal adds noise rather than productive gain.`;
    }
    return `With just ${kcal} kcal left, the numbers are close enough to done that finishing here beats chasing the last few grams on paper.`;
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

function buildClosedDayLines({ remaining = {}, goal = 'maintain' } = {}) {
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

function buildConstrainedDayLines({ remaining = {}, goal = 'maintain', state = 'constrained' } = {}) {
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

  if (macros.carbsMeaningful && Number(remaining.kcal || 0) > 260 && !macros.fatOver && state !== 'nearly_closed') {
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

function buildOpenDayLines({ remaining = {}, goal = 'maintain' } = {}) {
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

function buildTodayActionLines({ remaining = {}, goal = 'maintain', state = 'open' } = {}) {
  if (state === 'closed') {
    return buildClosedDayLines({ remaining, goal });
  }

  if (state === 'nearly_closed' || state === 'constrained') {
    return buildConstrainedDayLines({ remaining, goal, state });
  }

  return buildOpenDayLines({ remaining, goal });
}

function scoreTemplateFit({ template = {}, portion = 1, remaining = {}, goal = 'maintain', state = 'open' } = {}) {
  const templateKcal = Number(template?.kcal || 0) * portion;
  const templateProtein = Number(template?.proteinG || 0) * portion;
  const templateCarbs = Number(template?.carbsG || 0) * portion;
  const templateFat = Number(template?.fatG || 0) * portion;
  const goalProfile = getGoalProfile(goal);
  const projectedRemainingKcal = Number(remaining.kcal || 0) - templateKcal;
  const projectedRemainingProtein = Number(remaining.proteinG || 0) - templateProtein;
  const projectedRemainingFat = Number(remaining.fatG || 0) - templateFat;
  const projectedRemainingCarbs = Number(remaining.carbsG || 0) - templateCarbs;
  const remainingKcal = Number(remaining.kcal || 0);

  if (state === 'closed' || state === 'nearly_closed' || remainingKcal < goalProfile.templateMinRemainingKcal) {
    return null;
  }

  if (templateKcal <= 0 || templateKcal > remainingKcal + goalProfile.allowedTemplateCalorieOvershoot) {
    return null;
  }

  if (goal !== 'gain' && remainingKcal > 0 && Number(template?.kcal || 0) > remainingKcal * 0.7) {
    return null;
  }

  if (goal !== 'gain' && remainingKcal > 0 && templateKcal > remainingKcal * 0.7) {
    return null;
  }

  if (projectedRemainingFat < Math.min(goalProfile.fatOverThreshold, Number(remaining.fatG || 0) - 6)) {
    return null;
  }

  if (Number(remaining.proteinG || 0) <= goalProfile.proteinOverThreshold && templateProtein > 12) {
    return null;
  }

  if (goal !== 'gain' && projectedRemainingKcal < -20) {
    return null;
  }

  const proteinHelp = Number(remaining.proteinG || 0) > 0 ? Math.min(Number(remaining.proteinG || 0), templateProtein) : 0;
  const carbHelp = Number(remaining.carbsG || 0) > 0 ? Math.min(Number(remaining.carbsG || 0), templateCarbs) : 0;
  const calorieUse = Math.min(Math.max(remainingKcal, 0), templateKcal);

  const calorieOvershootPenalty =
    goal === 'gain'
      ? Math.max(0, -projectedRemainingKcal) * 7
      : Math.max(0, templateKcal - remainingKcal * 0.6) * 0.4;

  const score =
    proteinHelp * 4 +
    carbHelp * (goal === 'gain' ? 1.6 : 0.9) +
    calorieUse * (goal === 'gain' ? 0.05 : 0.015) -
    calorieOvershootPenalty -
    Math.max(0, -projectedRemainingFat) * 10 -
    Math.max(0, -projectedRemainingProtein) * (Number(remaining.proteinG || 0) < 0 ? 5 : 1.5) -
    Math.max(0, -projectedRemainingCarbs) * 2;

  if (score <= 10) {
    return null;
  }

  return {
    portion,
    score,
    kcal: round(templateKcal),
    proteinG: round(templateProtein),
    carbsG: round(templateCarbs),
    fatG: round(templateFat),
    projectedRemainingKcal: round(projectedRemainingKcal),
    projectedRemainingProtein: round(projectedRemainingProtein),
    projectedRemainingCarbs: round(projectedRemainingCarbs),
    projectedRemainingFat: round(projectedRemainingFat),
  };
}

function findTemplateSuggestions({ templates = [], remaining = {}, goal = 'maintain', state = 'open', limit = 2 } = {}) {
  if (!Array.isArray(templates) || !templates.length) {
    return [];
  }

  const candidates = [];
  const portions = [1, 0.75, 0.5];

  templates.forEach((template) => {
    portions.forEach((portion) => {
      const fit = scoreTemplateFit({ template, portion, remaining, goal, state });
      if (!fit) return;
      candidates.push({ template, ...fit });
    });
  });

  candidates.sort((left, right) => right.score - left.score);

  // Deduplicate by template id — only keep the best portion per template
  const seen = new Set();
  const unique = [];
  for (const candidate of candidates) {
    if (seen.has(candidate.template.id)) continue;
    seen.add(candidate.template.id);
    unique.push(candidate);
    if (unique.length >= limit) break;
  }

  return unique;
}

function buildTemplateSuggestionLines({ suggestions = [], remaining = {}, goal = 'maintain' } = {}) {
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
      fitContext = goal === 'cut'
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

function selectTodayLines(lines = [], { state = 'open' } = {}) {
  const deduped = lines.filter(Boolean).filter(
    (item, index, array) =>
      item?.description && array.findIndex((candidate) => candidate.id === item.id) === index
  );

  const byCategory = new Map();
  deduped.forEach((line) => {
    const existing = byCategory.get(line.category);
    if (!existing || Number(line.priority || 0) > Number(existing.priority || 0)) {
      byCategory.set(line.category, line);
    }
  });

  const selected = Array.from(byCategory.values()).sort(
    (left, right) => Number(right.priority || 0) - Number(left.priority || 0)
  );

  const limit = state === 'closed' ? 4 : state === 'nearly_closed' ? 3 : 4;
  return selected.slice(0, limit);
}

function getTodayStatusLabel({ state = 'open', goal = 'maintain', remaining = {} } = {}) {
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

export function analyzeTodaySurface({
  totals = {},
  activeTarget = null,
  todayEntriesCount = 0,
  templates = [],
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
  const actionLines = buildTodayActionLines({ remaining, goal, state });
  const templateLines = buildTemplateSuggestionLines({
    suggestions: findTemplateSuggestions({ templates, remaining, goal, state }),
    remaining,
    goal,
  });

  const lines = selectTodayLines(
    [
      ...actionLines,
      ...templateLines,
    ],
    { state }
  );

  return [
    {
      id: 'today-summary',
      title: getTodaySummaryTitle({ state, goal, remaining, targetKcal, tdee }),
      description: buildTodaySummaryOpener({ remaining, state, goal, targetKcal, tdee }),
      tone: summaryTone,
      statusLabel: getTodayStatusLabel({ state, goal, remaining }),
      isSummary: true,
    },
    ...lines,
  ];
}

function buildMacroSynthesisCard({ averages = {}, activeTarget = null } = {}) {
  const proteinTarget = Number(activeTarget?.proteinG || 0);
  const carbsTarget = Number(activeTarget?.carbsG || 0);
  const fatTarget = Number(activeTarget?.fatG || 0);
  if (!proteinTarget || !carbsTarget || !fatTarget) return null;

  const proteinGap = round(averages.proteinG - proteinTarget);
  const carbsGap = round(averages.carbsG - carbsTarget);
  const fatGap = round(averages.fatG - fatTarget);

  const meaningful = [
    Math.abs(proteinGap) >= 20 ? `protein ${proteinGap > 0 ? `is running about ${proteinGap}g high` : `is running about ${Math.abs(proteinGap)}g low`}` : null,
    Math.abs(carbsGap) >= 25 ? `carbs ${carbsGap > 0 ? `are about ${carbsGap}g high` : `are about ${Math.abs(carbsGap)}g low`}` : null,
    Math.abs(fatGap) >= 10 ? `fat ${fatGap > 0 ? `is about ${fatGap}g high` : `is about ${Math.abs(fatGap)}g low`}` : null,
  ].filter(Boolean);

  if (!meaningful.length) return null;

  const tone = carbsGap < -25 || fatGap > 10 ? 'warning' : proteinGap > 20 ? 'info' : 'positive';
  return {
    id: 'insights-macro-balance',
    title: meaningful.length > 1 ? 'Macro balance is not landing evenly' : 'Macro balance has one clear pressure point',
    description: `Across this range, ${meaningful.join(', and ')}, which is shaping how sustainable the target feels in practice.`,
    tone,
    score: 85,
  };
}

function buildAdaptiveCard(engineOutput = null, calorieContext = {}) {
  const adaptive = engineOutput?.adaptive || null;
  const behavior = engineOutput?.behavior || null;
  const targets = engineOutput?.targets || null;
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
  const avgCalories = Number(calorieContext.avgCalories || 0);
  const targetKcal = Number(calorieContext.targetKcal || 0);
  const calorieGap = Number(calorieContext.calorieGap || 0);
  const loggedDays = calorieContext.loggedDays || [];
  const avgProtein = Number(calorieContext.avgProtein || 0);
  const targetProtein = Number(calorieContext.targetProtein || 0);
  const tdee = Number(calorieContext.tdee || 0);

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
    const weeksText = loggedDays.length >= 14 ? `${Math.round(loggedDays.length / 7)} weeks` : `${loggedDays.length} days`;
    const targetNote = targetKcal ? ` Target is ${targetKcal} kcal (${goal === 'cut' ? 'cut' : goal === 'gain' ? 'gain' : 'maintenance'}).` : '';

    if (inDeficit) {
      return {
        id: 'insights-adaptive-outlook',
        title: `Based on ${weeksText} of data, you are in an avg deficit of ${realDeficit} kcal — estimated loss ~${weeklyKgChange.toFixed(2)} kg/week`,
        description: `TDEE is ${tdee} kcal and average intake is ${avgCalories} kcal, putting you in a daily deficit of about ${realDeficit} kcal.${targetNote} ${proteinNote}`,
        tone: goal === 'cut' ? 'positive' : 'info',
        score: 86,
      };
    }

    if (inSurplus) {
      return {
        id: 'insights-adaptive-outlook',
        title: `Based on ${weeksText} of data, you are in an avg surplus of ${Math.abs(realDeficit)} kcal — estimated gain ~${weeklyKgChange.toFixed(2)} kg/week`,
        description: `TDEE is ${tdee} kcal and average intake is ${avgCalories} kcal, putting you in a daily surplus of about ${Math.abs(realDeficit)} kcal.${targetNote} ${proteinNote}`,
        tone: goal === 'gain' ? 'positive' : 'warning',
        score: 86,
      };
    }

    // Near maintenance
    return {
      id: 'insights-adaptive-outlook',
      title: `Based on ${weeksText} of data, intake is landing close to TDEE — weight should be stable`,
      description: `TDEE is ${tdee} kcal and average intake is ${avgCalories} kcal — the gap is small enough that weight should be relatively stable week to week.${targetNote} ${proteinNote}`,
      tone: goal === 'maintain' ? 'positive' : 'info',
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
      const weeksText = loggedDays.length >= 14 ? `${Math.round(loggedDays.length / 7)} weeks` : `${loggedDays.length} days`;
      if (Math.abs(gapVsTarget) >= 50) {
        return {
          id: 'insights-adaptive-outlook',
          title: `Based on ${weeksText} of data, average intake is ${Math.abs(gapVsTarget)} kcal ${gapVsTarget > 0 ? 'above' : 'below'} target`,
          description: `Average intake is ${avgCalories} kcal against the ${targetKcal} kcal target. Complete your profile to unlock TDEE-based weight change estimates.`,
          tone: gapVsTarget > 0 ? 'warning' : 'info',
          score: 60,
        };
      }
    }
    return {
      id: 'insights-adaptive-outlook',
      title: 'Adaptive read is still building',
      description: 'Log consistently for a few more days to unlock a meaningful read of how your execution is tracking against your active target.',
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
      description: `Logging coverage and adherence quality are strong enough to trust the pattern. The active target looks viable based on how the last period actually played out.`,
      tone: 'positive',
      score: 65,
    };
  }

  if (recommendationType === 'improve_logging_first') {
    return {
      id: 'insights-adaptive-outlook',
      title: 'More consistent logging would sharpen the read',
      description: `The trend is readable but the confidence is limited by logging gaps. A few more fully-logged days would give a much cleaner picture of how execution is tracking against the target.`,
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
      description: `Calorie adherence is at ${adherenceScore}% over this range, which means the daily execution is not matching the set target consistently. This could mean the target is too ambitious, or that untracked meals are quietly shifting the pattern.`,
      tone: 'warning',
      score: 64,
    };
  }

  if (loggingCoverage > 0 && loggingCoverage < 60) {
    return {
      id: 'insights-adaptive-outlook',
      title: 'Logging gaps are limiting what can be learned',
      description: `Only ${loggingCoverage}% of days were logged in this range. The pattern is hard to trust with that much missing — a few more consistently logged days would sharpen the read significantly.`,
      tone: 'info',
      score: 58,
    };
  }

  // Truly nothing useful to say
  return null;
}

const INSIGHTS_MIN_SCORE = 55;

function rankInsightCards(cards = []) {
  const filtered = cards
    .filter(Boolean)
    .filter((card) => Number(card.score || 0) >= INSIGHTS_MIN_SCORE);

  const nonAdaptiveStrongCount = filtered.filter(
    (card) => card.id !== 'insights-adaptive-outlook' && Number(card.score || 0) >= 75
  ).length;

  return filtered
    .filter((card) => !(
      card.id === 'insights-adaptive-outlook'
      && Number(card.score || 0) <= 60
      && nonAdaptiveStrongCount >= 2
    ))
    .sort((left, right) => Number(right.score || 0) - Number(left.score || 0))
    .slice(0, 6)
    .map(({ score, ...rest }) => rest);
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
  const rangeDays = Array.isArray(historyDays)
    ? historyDays.filter((day) => {
        if (!range?.startDate || !range?.endDate) return true;
        const dayKey = day?.dayId || day?.date;
        return dayKey >= range.startDate && dayKey <= range.endDate;
      })
    : [];

  const loggedDays = rangeDays.filter((day) => Number(day?.entryCount || day?.entries?.length || 0) > 0);
  if (!loggedDays.length) {
    return [];
  }

  const averages = getAverageTotals(loggedDays);
  const avgCalories = averages.kcal;
  const targetKcal = Number(activeTarget?.kcal || 0);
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
      description: `Average intake is ${avgCalories} kcal against a ${targetKcal} kcal target, day-to-day swing is about ${calorieStdDev} kcal, and ${loggedDays.length} of ${rangeDays.length} days were logged. There is no major pattern problem here — the main opportunity is just keeping the consistency running.`,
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
        description:
          caloriesOnTarget
            ? `Average intake is ${avgCalories} kcal against a ${targetKcal} kcal target. The main opportunity now is reducing day-to-day swings rather than changing the target itself.`
            : calorieGap > 0
              ? `Average intake is ${avgCalories} kcal, about +${calorieGap} kcal over target. This is a pattern issue, not a one-off spike.`
              : `Average intake is ${avgCalories} kcal, about ${calorieGap} kcal versus target. This may be fine for the phase, but it still needs to feel sustainable in real life.`,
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
          ? `Daily swing is about ${calorieStdDev} kcal, so the average is being held together by higher and lower days cancelling each other out.`
          : loggingCoverage >= 85
            ? `${loggedDays.length} of ${rangeDays.length} days were logged, and day-to-day swing is about ${calorieStdDev} kcal. That makes the main trend reliable enough to act on.`
            : `${loggedDays.length} of ${rangeDays.length} days were logged in this range. The pattern can still be read, but confidence is lower because too many days are missing.`,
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

  const macroSynthesis = buildMacroSynthesisCard({ averages, activeTarget });
  if (macroSynthesis) {
    cards.push(macroSynthesis);
  }

  // Protein-specific card when protein drift is significant but not captured by macro synthesis
  const avgProtein = round(averages.proteinG);
  const targetProtein = Number(activeTarget?.proteinG || 0);
  if (targetProtein && Math.abs(avgProtein - targetProtein) >= 30) {
    const proteinGap = round(avgProtein - targetProtein);
    const proteinHitDays = loggedDays.filter((d) => {
      const p = Number(d?.totals?.proteinG || 0);
      return Math.abs(p - targetProtein) / targetProtein <= 0.15;
    }).length;
    cards.push({
      id: 'insights-protein-adherence',
      title: proteinGap > 0 ? 'Protein is consistently running high' : 'Protein is consistently running short',
      description: proteinGap > 0
        ? `Average protein is ${avgProtein} g against a ${targetProtein} g target (+${proteinGap} g). Hit the target on ${proteinHitDays} of ${loggedDays.length} logged days. This may be fine if intentional, but it is pulling calories away from other macros.`
        : `Average protein is ${avgProtein} g against a ${targetProtein} g target (${proteinGap} g). Hit the target on ${proteinHitDays} of ${loggedDays.length} logged days. Consistently missing protein undermines the quality of the calorie pattern.`,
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
        title: 'Less than half the days in this range were logged',
        description: `${loggedDays.length} of ${rangeDays.length} days had entries. The averages are based only on logged days, which may paint an incomplete picture if the unlogged days had different eating patterns.`,
        tone: 'warning',
        score: 76,
      });
    }
  }

  cards.push(buildAdaptiveCard(engineOutput, { avgCalories, targetKcal, calorieGap, loggedDays, avgProtein: round(averages.proteinG), targetProtein: Number(activeTarget?.proteinG || 0), goal: activeTarget?.goal, tdee: Number(engineOutput?.physiology?.tdee || 0) }));

  const ranked = rankInsightCards(cards);

  // Build a smart header based on what the strongest findings actually say
  const headerTitle = buildInsightsHeaderTitle({ ranked, calorieGap, caloriesOnTarget, loggedDays, rangeDays, goal: activeTarget?.goal });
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

function buildInsightsHeaderTitle({ ranked = [], calorieGap = 0, caloriesOnTarget = false, loggedDays = [], rangeDays = [], goal = 'maintain' } = {}) {
  const count = ranked.length;
  const hasWarning = ranked.some((c) => c.tone === 'warning');
  const allPositive = ranked.every((c) => c.tone === 'positive');
  const dayCount = loggedDays.length;

  if (allPositive && count > 0) {
    return `${dayCount} days analysed — the pattern is on track`;
  }

  if (hasWarning && !caloriesOnTarget && calorieGap > 0) {
    const goalLabel = goal === 'cut' ? 'cut' : goal === 'gain' ? 'gain' : 'target';
    return `${dayCount} days analysed — calorie drift is the main pressure on the ${goalLabel}`;
  }

  if (hasWarning) {
    return `${dayCount} days analysed — ${count} finding${count !== 1 ? 's' : ''} worth reviewing`;
  }

  return `${dayCount} days analysed across this range`;
}

// ─── Shared metric status vocabulary ────────────────────────────────────────
// Single source of truth for status labels and badge styling across all
// dashboard surfaces: hero cards, highlight widgets, and guidance badges.
// This replaces the previously fragmented getCalorieTone / getHighlightProgressTone.

export function getMetricStatus({ actual = 0, target = 0 } = {}) {
  const safeActual = Number(actual || 0);
  const safeTarget = Number(target || 0);

  if (safeTarget <= 0) {
    return {
      label: 'No data',
      color: 'var(--text-muted)',
      background: 'color-mix(in srgb, var(--text) 6%, transparent)',
      borderColor: 'color-mix(in srgb, var(--text-muted-ui) 18%, var(--divider))',
    };
  }

  if (safeActual > safeTarget) {
    return {
      label: 'Over',
      color: 'var(--danger, #dc2626)',
      background: 'color-mix(in srgb, var(--danger, #dc2626) 12%, transparent)',
      borderColor: 'color-mix(in srgb, var(--danger, #dc2626) 18%, var(--divider))',
    };
  }

  const deviation = safeTarget > 0 ? Math.abs(safeActual - safeTarget) / safeTarget : 0;

  if (deviation <= 0.05) {
    return {
      label: 'On target',
      color: 'var(--success, #16a34a)',
      background: 'color-mix(in srgb, var(--success, #16a34a) 12%, transparent)',
      borderColor: 'color-mix(in srgb, var(--success, #16a34a) 18%, var(--divider))',
    };
  }

  if (deviation <= 0.15) {
    return {
      label: 'Close',
      color: 'var(--warning, #ca8a04)',
      background: 'color-mix(in srgb, var(--warning, #ca8a04) 12%, transparent)',
      borderColor: 'color-mix(in srgb, var(--warning, #ca8a04) 18%, var(--divider))',
    };
  }

  return {
    label: 'Under',
    color: 'var(--warning, #ca8a04)',
    background: 'color-mix(in srgb, var(--warning, #ca8a04) 12%, transparent)',
    borderColor: 'color-mix(in srgb, var(--warning, #ca8a04) 18%, var(--divider))',
  };
}
