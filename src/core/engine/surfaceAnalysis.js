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
  const remainingProtein = Number(remaining.proteinG || 0);
  const remainingFat = Number(remaining.fatG || 0);

  if (
    remainingKcal <= goalProfile.closedKcalThreshold ||
    (remainingKcal <= goalProfile.nearlyClosedKcalThreshold &&
      (remainingProtein <= goalProfile.proteinOverThreshold ||
        remainingFat <= goalProfile.fatOverThreshold))
  ) {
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

function getTodaySummaryTitle({ state = 'open', goal = 'maintain', remaining = {} } = {}) {
  const remainingKcal = clampToPositive(remaining.kcal);
  const proteinGap = Number(remaining.proteinG || 0);
  const fatGap = Number(remaining.fatG || 0);

  if (state === 'closed') {
    if (goal === 'cut') {
      return 'Today is effectively closed — protect the deficit from here';
    }

    if (goal === 'gain') {
      return 'Today is effectively closed — reset tomorrow more cleanly';
    }

    return 'Today is effectively closed — the cleaner move is to stop here';
  }

  if (state === 'nearly_closed') {
    if (proteinGap > 20) {
      return 'The day is tight now, so any last move has to be very selective';
    }

    if (fatGap < -10) {
      return 'The day is still recoverable, but the finish has to stay lighter';
    }

    return 'Today is still manageable, but the finish needs to stay controlled';
  }

  if (state === 'constrained') {
    if (goal === 'gain' && remainingKcal >= 250) {
      return 'There is still useful runway left, so do not leave the day under-fuelled by accident';
    }

    if (goal === 'cut') {
      return 'There is still room to finish well, but the next move should protect the cut';
    }

    return 'There is still room to finish well, but the next choice matters';
  }

  if (goal === 'gain' && remainingKcal >= 400) {
    return 'The day is still open enough to finish productively';
  }

  if (goal === 'cut') {
    return 'The day is still open, but cleaner choices will pay off more than filler calories';
  }

  return 'The day is still open and flexible if the next move stays structured';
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

function buildTodayRunwayLine({ remaining = {}, state = 'open', goal = 'maintain' } = {}) {
  const kcal = clampToPositive(remaining.kcal);
  const macros = summarizeMacroState({ remaining });
  const fragments = [`You still have about ${kcal} kcal left.`];

  if (macros.proteinLow) {
    fragments.push(`Protein is ${round(macros.protein)} g short.`);
  } else if (macros.proteinOver) {
    fragments.push(`Protein is ${Math.abs(round(macros.protein))} g over.`);
  }

  if (macros.fatOver) {
    fragments.push(`Fat is ${Math.abs(round(macros.fat))} g over.`);
  } else if (macros.fatTight) {
    fragments.push(`Only about ${clampToPositive(macros.fat)} g fat is left.`);
  }

  if (state !== 'closed' && state !== 'nearly_closed' && macros.carbsMeaningful && kcal > 220) {
    fragments.push(`Carbs still have about ${round(macros.carbs)} g open.`);
  } else if ((state === 'closed' || state === 'nearly_closed') && macros.carbsMeaningful) {
    fragments.push('That carb room is only open on paper now, not meaningfully usable tonight.');
  }

  if (goal === 'cut' && state === 'closed') {
    fragments.push('The cleaner move is to stop here and carry any leftover flexibility into tomorrow.');
  }

  return fragments.join(' ');
}

function buildClosedDayLines({ remaining = {}, goal = 'maintain' } = {}) {
  const macros = summarizeMacroState({ remaining });
  const lines = [
    {
      id: 'today-close-day',
      category: 'close',
      priority: 100,
      description:
        goal === 'cut'
          ? 'Calories are effectively gone, so the practical move now is to stop here and protect the cut rather than trying to force one more correction meal.'
          : goal === 'gain'
            ? 'The day is effectively closed already, so a forced extra meal now is less useful than reopening tomorrow with a cleaner setup.'
            : 'The numbers now point more toward finishing the day here than trying to use every last gram that still looks open on paper.',
      tone: 'warning',
    },
  ];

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

  if (macros.proteinLow) {
    lines.push({
      id: 'today-protein-gap',
      category: 'constraint',
      priority: 90,
      description:
        goal === 'gain'
          ? `You still need around ${round(macros.protein)} g of protein, and leaving too much of that runway unused works against a productive gain day. The next meal should still be protein-led.`
          : `You still need around ${round(macros.protein)} g of protein, so the next meal should be built around a leaner protein source before spending the rest of the calorie runway on extras.`,
      tone: 'warning',
    });
  } else if (macros.proteinOver && Number(remaining.kcal || 0) <= 350) {
    lines.push({
      id: 'today-protein-covered',
      category: 'constraint',
      priority: 82,
      description: `Protein is already about ${Math.abs(round(macros.protein))} g over target, so there is no need to keep forcing another protein-heavy meal if calories or fat are getting tight.`,
      tone: 'info',
    });
  }

  if (macros.fatOver) {
    lines.push({
      id: 'today-fat-over-constrained',
      category: 'constraint',
      priority: 88,
      description: `Fat is already about ${Math.abs(round(macros.fat))} g over target, so the rest of the day should stay lighter and avoid oily add-ons or fried choices that quietly widen the drift.`,
      tone: 'warning',
    });
  } else if (macros.fatTight) {
    lines.push({
      id: 'today-fat-tight',
      category: 'constraint',
      priority: 84,
      description: `Fat only has about ${clampToPositive(macros.fat)} g left, so any next meal needs to stay relatively lean if you want the day to finish cleanly.`,
      tone: 'warning',
    });
  }

  if (goal === 'gain' && Number(remaining.kcal || 0) >= 300) {
    lines.push({
      id: 'today-gain-runway',
      category: 'runway',
      priority: 80,
      description: `You still have about ${clampToPositive(remaining.kcal)} kcal available, so leaving too much of that runway unused would make the day under-productive for a gain phase.`,
      tone: 'positive',
    });
  } else if (goal === 'cut') {
    lines.push({
      id: 'today-cut-finish',
      category: 'runway',
      priority: 78,
      description: 'The day is still recoverable, but the cleaner finish now is staying controlled rather than grazing through the remaining room.',
      tone: 'info',
    });
  }

  if (macros.carbsMeaningful && Number(remaining.kcal || 0) > 260 && !macros.fatOver && state !== 'nearly_closed') {
    lines.push({
      id: 'today-carb-flexibility',
      category: 'support',
      priority: 65,
      description: `Carbs still have about ${round(macros.carbs)} g available, which gives you some flexibility as long as the choice still respects the bigger calorie and fat picture.`,
      tone: 'positive',
    });
  }

  return lines;
}

function buildOpenDayLines({ remaining = {}, goal = 'maintain' } = {}) {
  const macros = summarizeMacroState({ remaining });
  const lines = [];

  if (goal === 'gain' && Number(remaining.kcal || 0) > 350) {
    lines.push({
      id: 'today-open-gain-runway',
      category: 'runway',
      priority: 88,
      description: `You still have about ${round(remaining.kcal)} kcal available, which is meaningful runway for a gain phase. Leaving too much of it unused would make the day under-productive for the goal.`,
      tone: 'warning',
    });
  } else if (goal === 'cut') {
    lines.push({
      id: 'today-open-cut-runway',
      category: 'runway',
      priority: 80,
      description: `You still have about ${round(remaining.kcal)} kcal available, but the cleaner play is still using that room deliberately instead of spending it on random extras.`,
      tone: 'info',
    });
  } else {
    lines.push({
      id: 'today-open-maintain-runway',
      category: 'runway',
      priority: 78,
      description: `You still have about ${round(remaining.kcal)} kcal available, so there is room to finish the day in a stable way without forcing a hard correction.`,
      tone: 'positive',
    });
  }

  if (macros.proteinLow) {
    lines.push({
      id: 'today-open-protein-gap',
      category: 'constraint',
      priority: 86,
      description: `Protein is still short by about ${round(macros.protein)} g, so the next meal should still be anchored around protein rather than letting carbs or fats lead the decision.`,
      tone: 'warning',
    });
  } else if (macros.fatTight) {
    lines.push({
      id: 'today-open-fat-tight',
      category: 'constraint',
      priority: 76,
      description: `Fat only has about ${clampToPositive(macros.fat)} g left, so cleaner low-fat choices will keep the rest of the day easier to land.`,
      tone: 'warning',
    });
  }

  if (macros.carbsMeaningful && Number(remaining.kcal || 0) > 300) {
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

  const score =
    proteinHelp * 4 +
    carbHelp * (goal === 'gain' ? 1.6 : 0.9) +
    calorieUse * (goal === 'gain' ? 0.05 : 0.015) -
    Math.max(0, -projectedRemainingKcal) * 7 -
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

function findTemplateSuggestion({ templates = [], remaining = {}, goal = 'maintain', state = 'open' } = {}) {
  if (!Array.isArray(templates) || !templates.length) {
    return null;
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
  return candidates[0] || null;
}

function buildTemplateSuggestionLine({ suggestion = null, goal = 'maintain' } = {}) {
  if (!suggestion?.template?.name) {
    return null;
  }

  const portionText =
    suggestion.portion === 1
      ? 'A full portion'
      : suggestion.portion === 0.75
        ? 'About three quarters of a portion'
        : 'About half a portion';

  const fitText = `${portionText} of ${suggestion.template.name} comes out to about ${suggestion.kcal} kcal with ${suggestion.proteinG} g protein, ${suggestion.carbsG} g carbs, and ${suggestion.fatG} g fat.`;

  return {
    id: `today-template-suggestion-${goal}`,
    category: 'template',
    priority: goal === 'gain' ? 76 : 74,
    description:
      goal === 'gain'
        ? `${fitText} That is a workable way to use the remaining runway without turning the finish into random calories.`
        : goal === 'cut'
          ? `${fitText} It is one of the cleaner fits from your saved templates for closing the day without overshooting the main constraints.`
          : `${fitText} It is one of the more stable fits from your saved templates for the rest of today.`,
    tone: 'positive',
  };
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

  if (!targetKcal || todayEntriesCount <= 0) {
    return [
      {
        id: 'today-guidance-empty',
        title: 'Start logging to unlock today guidance',
        description:
          'Today works best once the first meal is logged. After that, fitmacros can tell you what matters most, what numbers are still open, and which saved meals fit the rest of the day best.',
        tone: 'info',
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
  const templateLine = buildTemplateSuggestionLine({
    suggestion: findTemplateSuggestion({ templates, remaining, goal, state }),
    goal,
  });

  const lines = selectTodayLines(
    [
      {
        id: 'today-summary-detail',
        category: 'runway-summary',
        priority: 95,
        description: buildTodayRunwayLine({ remaining, goal, state }),
        tone: state === 'closed' ? 'warning' : 'info',
      },
      ...actionLines,
      templateLine,
    ],
    { state }
  );

  return [
    {
      id: 'today-summary',
      title: getTodaySummaryTitle({ state, goal, remaining }),
      description: lines[0]?.description || '',
      tone: summaryTone,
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

function buildAdaptiveCard(engineOutput = null) {
  const recommendation = engineOutput?.recommendations?.primary || engineOutput?.adaptive?.recommendation || null;
  const confidence = recommendation?.confidence || engineOutput?.adaptive?.targetAnalysis?.confidence || null;
  const rationale = recommendation?.rationale || 'Adaptive interpretation is available, but the current data only supports a limited read.';

  if (!recommendation?.type) {
    return {
      id: 'insights-adaptive-outlook',
      title: 'Adaptive outlook is still warming up',
      description: 'Keep logging consistently and add recent weigh-ins to strengthen the adaptive read against your actual active target.',
      tone: 'info',
      score: 40,
    };
  }

  let description = rationale;
  if (confidence?.label) {
    description = `${description} Confidence: ${String(confidence.label).replaceAll('_', ' ')}.`;
  }

  return {
    id: 'insights-adaptive-outlook',
    title: 'Adaptive outlook',
    description,
    tone: recommendation?.type === 'keep_current_target' ? 'positive' : 'info',
    score: 60,
  };
}

function rankInsightCards(cards = []) {
  return cards
    .filter(Boolean)
    .sort((left, right) => Number(right.score || 0) - Number(left.score || 0))
    .slice(0, 5)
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

  if (targetKcal) {
    cards.push({
      id: 'insights-calories',
      title:
        Math.abs(calorieGap) <= 100
          ? 'Calories are averaging close to target'
          : calorieGap > 0
            ? 'Calories are averaging above the active target'
            : 'Calories are averaging below the active target',
      description:
        Math.abs(calorieGap) <= 100
          ? `Average intake is ${avgCalories} kcal against a ${targetKcal} kcal target. The main opportunity now is reducing day-to-day swings rather than changing the target itself.`
          : calorieGap > 0
            ? `Average intake is ${avgCalories} kcal, about +${calorieGap} kcal over target. This is a pattern issue, not a one-off spike.`
            : `Average intake is ${avgCalories} kcal, about ${calorieGap} kcal versus target. This may be fine for the phase, but it still needs to feel sustainable in real life.`,
      tone: Math.abs(calorieGap) <= 100 ? 'positive' : calorieGap > 0 ? 'warning' : 'info',
      score: Math.abs(calorieGap) <= 100 ? 90 : 88,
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

  cards.push(buildAdaptiveCard(engineOutput));
  return rankInsightCards(cards);
}
