function formatDelta(value, unit) {
  const rounded = Math.round(Number(value || 0));
  return `${rounded > 0 ? '+' : ''}${rounded} ${unit}`;
}

function getGoalImpactWeight(goal, category) {
  const weights = {
    cut: {
      calorie_surplus: 1.25,
      calorie_deficit: 0.74,
      carb_underfueling: 1.04,
      protein_low: 1.18,
      weekend_spillover: 1.16,
      volatility_high: 1.1,
      plateau_risk: 1.2,
      fat_low_sustainability: 0.96,
      logging_quality: 0.9,
      positive_execution: 0.84,
    },
    maintain: {
      calorie_surplus: 1.02,
      calorie_deficit: 1.02,
      carb_underfueling: 0.95,
      protein_low: 1,
      weekend_spillover: 1.06,
      volatility_high: 1.08,
      plateau_risk: 0.96,
      fat_low_sustainability: 1,
      logging_quality: 0.9,
      positive_execution: 0.86,
    },
    gain: {
      calorie_surplus: 0.84,
      calorie_deficit: 1.28,
      carb_underfueling: 1.22,
      protein_low: 1.12,
      weekend_spillover: 0.9,
      volatility_high: 1.06,
      plateau_risk: 0.9,
      fat_low_sustainability: 0.92,
      logging_quality: 0.9,
      positive_execution: 0.86,
    },
  };

  return weights[goal]?.[category] || 1;
}

function buildDiagnosis({
  id,
  category,
  severity,
  confidence,
  goal,
  persistenceWeight,
  actionabilityBonus,
  redundancyPenalty = 0,
  affectedMetrics,
  primaryFinding,
  evidence,
  explanation,
  goalImpact,
  bestNextAction,
  supportingChartIds,
}) {
  const severityWeight = Math.max(severity, 0.15);
  const confidenceWeight = Math.max(confidence, 0.2);
  const goalImpactWeight = getGoalImpactWeight(goal, category);
  const priorityScore = Number(
    (
      severityWeight * goalImpactWeight * persistenceWeight * confidenceWeight +
      actionabilityBonus -
      redundancyPenalty
    ).toFixed(3)
  );

  return {
    id,
    category,
    severity,
    confidence,
    priorityScore,
    affectedMetrics,
    primaryFinding,
    evidence,
    explanation,
    goalImpact,
    bestNextAction,
    supportingChartIds,
  };
}

export function diagnoseInsights(facts) {
  const diagnoses = [];
  const goal = facts.goal;
  const confidence = Number(facts.confidence?.score || 0);
  const kcalTarget = Number(facts.targets?.kcal || 0);
  const kcalDelta = Number(facts.deltas?.kcal || 0);
  const proteinDelta = Number(facts.deltas?.proteinG || 0);
  const carbDelta = Number(facts.deltas?.carbsG || 0);
  const fatDelta = Number(facts.deltas?.fatG || 0);
  const loggedDays = Math.max(Number(facts.loggedDays || 0), 1);
  const kcalSeverity = Math.min(Math.abs(kcalDelta) / Math.max(kcalTarget * 0.12, 120), 1.4);
  const weekendGap = Number(facts.dayType?.weekend?.kcal || 0) - Number(facts.dayType?.weekday?.kcal || 0);
  const lastWeeklyDrift = Number((facts.trends?.weeklyDrift || []).slice(-1)[0]?.drift || 0);

  if (facts.logging.confidence === 'low' || facts.logging.coverage < 65) {
    diagnoses.push(
      buildDiagnosis({
        id: 'logging-quality',
        category: 'logging_quality',
        severity: 1.06,
        confidence,
        goal,
        persistenceWeight: 1,
        actionabilityBonus: 0.34,
        affectedMetrics: ['kcal', 'proteinG', 'carbsG', 'fatG'],
        primaryFinding: 'Logging confidence is weak for this range.',
        evidence: [
          `${facts.logging.coverage}% of the selected days were logged.`,
          `${facts.logging.lowEntryDays} days look sparse or incomplete.`,
        ],
        explanation:
          'This range still shows a pattern, but sparse days reduce confidence because the app cannot fully separate true intake from partial logging.',
        goalImpact:
          'Lower-confidence data makes it harder to trust whether the current pattern is genuinely helping your goal.',
        bestNextAction:
          'Complete more full days before making a meaningful plan change.',
        supportingChartIds: ['calories-vs-target', 'macro-coverage-comparison'],
      })
    );
  }

  if (kcalDelta > Math.max(kcalTarget * 0.06, 90)) {
    diagnoses.push(
      buildDiagnosis({
        id: 'calorie-surplus',
        category: 'calorie_surplus',
        severity: kcalSeverity,
        confidence,
        goal,
        persistenceWeight: facts.highDays.kcal / loggedDays + 0.5,
        actionabilityBonus: 0.28,
        affectedMetrics: ['kcal'],
        primaryFinding: 'Calories are running above plan often enough to matter.',
        evidence: [
          `Average intake is ${formatDelta(kcalDelta, 'kcal')} versus target.`,
          `${facts.highDays.kcal} of ${loggedDays} logged days were above your calorie corridor.`,
          weekendGap > 0
            ? `Weekends run ${formatDelta(weekendGap, 'kcal')} higher than weekdays.`
            : `The back half of the range is ${formatDelta(facts.trends.previousPeriodDelta, 'kcal')} versus the front half.`,
        ],
        explanation:
          weekendGap > 120
            ? 'The surplus is not just random noise. Weekend structure is loose enough to change the weekly outcome.'
            : 'The surplus is persistent rather than a one-off spike, so the average is drifting high on repeat.',
        goalImpact:
          goal === 'cut'
            ? 'For a cut, this slows fat-loss progress because the intended deficit is no longer being held consistently enough.'
            : goal === 'maintain'
              ? 'For maintenance, this increases the chance of slow upward drift because intake is sitting above plan too often.'
              : 'For a gain phase, extra calories can help, but this looks looser than a controlled surplus and may create avoidable spillover.',
        bestNextAction:
          weekendGap > 120
            ? 'Keep your weekday structure and tighten the first high-risk weekend eating window first.'
            : 'Remove one repeat calorie source or portion that shows up most days instead of compensating with aggressive low days.',
        supportingChartIds: ['calories-vs-target', 'weekday-weekend-pattern', 'weekly-drift-summary'],
      })
    );
  }

  if (kcalDelta < -Math.max(kcalTarget * 0.06, 90)) {
    diagnoses.push(
      buildDiagnosis({
        id: 'calorie-deficit',
        category: 'calorie_deficit',
        severity: kcalSeverity,
        confidence,
        goal,
        persistenceWeight: facts.lowDays.kcal / loggedDays + 0.45,
        actionabilityBonus: 0.24,
        affectedMetrics: ['kcal'],
        primaryFinding: 'Calories are landing below plan on repeat.',
        evidence: [
          `Average intake is ${formatDelta(kcalDelta, 'kcal')} versus target.`,
          `${facts.lowDays.kcal} of ${loggedDays} logged days were below your calorie corridor.`,
          `Recovery after higher days is ${facts.recovery.reboundRate}%.`,
        ],
        explanation:
          facts.recovery.reboundRate < 40
            ? 'This looks like a structured shortfall with poor rebound, which can make the routine feel increasingly uneven.'
            : 'The range is consistently under target, so this is not just one light day but a recurring shortfall.',
        goalImpact:
          goal === 'gain'
            ? 'For a gain phase, this directly works against progress because the plan is not supplying enough energy to support the intended surplus.'
            : goal === 'maintain'
              ? 'For maintenance, this can drag energy and recovery down while making the plan harder to hold consistently.'
              : 'For a cut, some deficit is expected, but this pattern looks deeper than planned and may make adherence more fragile.',
        bestNextAction:
          'Add a repeatable calorie anchor to the part of the day that is most often missed instead of relying on catch-up eating later.',
        supportingChartIds: ['calories-vs-target', 'weekly-drift-summary'],
      })
    );
  }

  if ((facts.hitRates.proteinFloor || 0) < 70) {
    diagnoses.push(
      buildDiagnosis({
        id: 'protein-low',
        category: 'protein_low',
        severity: Math.min(Math.abs(proteinDelta) / Math.max(facts.targets.proteinG * 0.12, 15), 1.2),
        confidence,
        goal,
        persistenceWeight: facts.lowDays.proteinG / loggedDays + 0.55,
        actionabilityBonus: 0.3,
        affectedMetrics: ['proteinG'],
        primaryFinding: 'Protein coverage is not reliable enough yet.',
        evidence: [
          `Protein sufficiency was met on ${facts.hitRates.proteinFloor || 0}% of logged days.`,
          `${facts.lowDays.proteinG} days fell below the daily protein floor.`,
          `Average protein is ${formatDelta(proteinDelta, 'g')} versus target.`,
        ],
        explanation:
          'Protein is best judged as a floor, not an exact bullseye. Right now the floor is being missed often enough to weaken support quality.',
        goalImpact:
          goal === 'cut'
            ? 'During a cut, unreliable protein makes the diet harder to hold while reducing muscle-support quality.'
            : goal === 'gain'
              ? 'During a gain, low protein weakens the quality of the surplus because muscle support is not covered consistently.'
              : 'For maintenance, this lowers recovery support and reduces plan quality even when calories look acceptable.',
        bestNextAction:
          'Lock in one dependable protein anchor meal that repeats every day before adjusting smaller macro details.',
        supportingChartIds: ['macro-trends', 'macro-coverage-comparison'],
      })
    );
  }

  if (carbDelta < -Math.max(facts.targets.carbsG * 0.12, 20)) {
    diagnoses.push(
      buildDiagnosis({
        id: facts.interactions.crowdOutMacro ? 'carb-crowdout' : 'carb-underfueling',
        category: 'carb_underfueling',
        severity: Math.min(Math.abs(carbDelta) / Math.max(facts.targets.carbsG * 0.15, 25), 1.25),
        confidence,
        goal,
        persistenceWeight: facts.lowDays.carbsG / loggedDays + 0.55,
        actionabilityBonus: 0.32,
        affectedMetrics: ['carbsG', facts.interactions.crowdOutMacro].filter(Boolean),
        primaryFinding:
          facts.interactions.crowdOutMacro === 'fatG'
            ? 'Carbs look squeezed out by higher-fat choices.'
            : facts.interactions.crowdOutMacro === 'proteinG'
              ? 'Carbs are being displaced even though protein is already covered.'
              : 'Carb intake is repeatedly low for the current plan.',
        evidence: [
          `Average carbs are ${formatDelta(carbDelta, 'g')} versus target.`,
          `${facts.lowDays.carbsG} days were below the carb range.`,
          facts.interactions.crowdOutMacro === 'fatG'
            ? `Fat is ${formatDelta(fatDelta, 'g')} while calories remain close to target.`
            : `Protein sufficiency still held on ${facts.hitRates.proteinFloor || 0}% of days.`,
        ],
        explanation:
          facts.interactions.crowdOutMacro === 'fatG'
            ? 'This looks more like macro misallocation than simply high calories. The calorie budget is being spent in a way that leaves fuel support low.'
            : 'Calories alone do not tell the full story here. The plan is protecting some intake, but daily fuel support is still consistently light.',
        goalImpact:
          goal === 'gain'
            ? 'For a gain phase, repeated low carbs make the surplus harder to express cleanly because energy availability is staying weaker than planned.'
            : goal === 'cut'
              ? 'For a cut, carbs do not need to be maximal, but repeated under-fueling can still hurt performance, routine quality, and sustainability.'
              : 'For maintenance, this makes the plan feel flatter and less balanced even when total calories look reasonable.',
        bestNextAction:
          facts.interactions.crowdOutMacro === 'fatG'
            ? 'Trade a small amount of fat from one repeat meal into carbs before changing calories overall.'
            : 'Add a deliberate carb anchor around the time of day when intake is usually lowest instead of trying to patch the total at night.',
        supportingChartIds: ['macro-trends', 'macro-coverage-comparison', 'weekday-weekend-pattern'],
      })
    );
  }

  if (weekendGap > Math.max(kcalTarget * 0.07, 120) && facts.dayType.weekend.kcal > 0 && facts.dayType.weekday.kcal > 0) {
    diagnoses.push(
      buildDiagnosis({
        id: 'weekend-spillover',
        category: 'weekend_spillover',
        severity: 0.9,
        confidence,
        goal,
        persistenceWeight: 1.05,
        actionabilityBonus: 0.26,
        redundancyPenalty: 0.08,
        affectedMetrics: ['kcal', 'carbsG', 'fatG'],
        primaryFinding: 'Weekends are materially looser than weekdays.',
        evidence: [
          `Weekend calories are ${formatDelta(weekendGap, 'kcal')} above weekdays.`,
          `Weekend carbs are ${formatDelta(facts.dayType.weekend.carbsG - facts.dayType.weekday.carbsG, 'g')} versus weekdays.`,
          `Weekend fat is ${formatDelta(facts.dayType.weekend.fatG - facts.dayType.weekday.fatG, 'g')} versus weekdays.`,
        ],
        explanation:
          'The issue is not a lack of weekday control. The range shows that weekends are breaking the structure and changing the weekly outcome.',
        goalImpact:
          'When weekends repeatedly override the rest of the week, progress depends more on a few loose days than on the overall plan quality.',
        bestNextAction:
          'Keep your weekday setup and pre-decide one weekend rule that controls the first meal or highest-calorie eating window.',
        supportingChartIds: ['weekday-weekend-pattern', 'weekly-drift-summary'],
      })
    );
  }

  if (facts.trends.variability === 'chaotic' || (facts.trends.variability === 'oscillating' && Math.abs(kcalDelta) > 120)) {
    diagnoses.push(
      buildDiagnosis({
        id: 'volatility-high',
        category: 'volatility_high',
        severity: facts.trends.variability === 'chaotic' ? 0.98 : 0.78,
        confidence,
        goal,
        persistenceWeight: 0.98,
        actionabilityBonus: 0.2,
        redundancyPenalty: 0.1,
        affectedMetrics: ['kcal', 'carbsG', 'fatG'],
        primaryFinding: 'The plan is being executed too unevenly across the range.',
        evidence: [
          `Daily intake is classified as ${facts.trends.variability}.`,
          `${facts.withinBandDays.kcal || 0} of ${loggedDays} days stayed inside the calorie corridor.`,
          `The last weekly drift shown is ${formatDelta(lastWeeklyDrift, 'kcal')}.`,
        ],
        explanation:
          'The average can look more stable than the lived pattern. Bigger swings make the plan harder to repeat and can hide where the real friction sits.',
        goalImpact:
          goal === 'cut'
            ? 'During a cut, volatility can make hunger and adherence feel worse even before the weekly average fully falls apart.'
            : goal === 'gain'
              ? 'During a gain, volatility makes the surplus less controlled and harder to direct productively.'
              : 'For maintenance, volatility raises the risk of unplanned drift because routine is not staying steady enough.',
        bestNextAction:
          'Reduce the swing between your lightest and heaviest repeat day before making any bigger macro change.',
        supportingChartIds: ['calories-vs-target', 'daily-pattern-map', 'weekly-drift-summary'],
      })
    );
  }

  if (goal === 'cut' && kcalDelta > -Math.max(kcalTarget * 0.02, 30) && lastWeeklyDrift >= -Math.max(kcalTarget * 0.08, 180)) {
    diagnoses.push(
      buildDiagnosis({
        id: 'plateau-risk',
        category: 'plateau_risk',
        severity: 0.88,
        confidence,
        goal,
        persistenceWeight: 0.95,
        actionabilityBonus: 0.22,
        redundancyPenalty: 0.12,
        affectedMetrics: ['kcal'],
        primaryFinding: 'The current cut is drifting close to maintenance-like pressure.',
        evidence: [
          `Average calories are only ${formatDelta(kcalDelta, 'kcal')} versus target.`,
          `Latest weekly drift is ${formatDelta(lastWeeklyDrift, 'kcal')}.`,
          `${facts.withinBandDays.kcal || 0}/${loggedDays} days stayed inside the calorie corridor.`,
        ],
        explanation:
          'The issue is not only being above target on isolated days. The range is starting to lose enough deficit pressure that progress can flatten.',
        goalImpact:
          'This raises plateau risk because the plan is no longer reliably creating the pressure a cut needs to keep moving.',
        bestNextAction:
          'Tighten the biggest repeat calorie leak or the loosest day-type before cutting more calories across the whole week.',
        supportingChartIds: ['calories-vs-target', 'weekly-drift-summary'],
      })
    );
  }

  if ((facts.lowDays.fatG || 0) >= Math.max(3, Math.floor(loggedDays * 0.35)) && fatDelta < -Math.max((facts.targets.fatG || 0) * 0.12, 8)) {
    diagnoses.push(
      buildDiagnosis({
        id: 'fat-low-sustainability',
        category: 'fat_low_sustainability',
        severity: 0.72,
        confidence,
        goal,
        persistenceWeight: 0.88,
        actionabilityBonus: 0.16,
        redundancyPenalty: 0.08,
        affectedMetrics: ['fatG', 'kcal'],
        primaryFinding: 'Fats are running low often enough to affect plan quality.',
        evidence: [
          `Average fats are ${formatDelta(fatDelta, 'g')} versus target.`,
          `${facts.lowDays.fatG} days landed below the fat range.`,
          `Calories are ${formatDelta(kcalDelta, 'kcal')} versus target on average.`,
        ],
        explanation:
          'This is not automatically a progress killer, but repeated low-fat days can make the plan feel flatter and less sustainable than it needs to be.',
        goalImpact:
          'This can make routine quality, satisfaction, and overall stability feel weaker even if the calorie direction still looks workable.',
        bestNextAction:
          'Bring fats back toward baseline consistency before forcing calories lower across the whole week.',
        supportingChartIds: ['macro-trends', 'macro-coverage-comparison'],
      })
    );
  }

  if (diagnoses.length === 0) {
    diagnoses.push(
      buildDiagnosis({
        id: 'positive-execution',
        category: 'positive_execution',
        severity: 0.65,
        confidence,
        goal,
        persistenceWeight: 1,
        actionabilityBonus: 0.16,
        affectedMetrics: ['kcal', 'proteinG', 'carbsG', 'fatG'],
        primaryFinding: 'This range is broadly aligned with the current target.',
        evidence: [
          `Calories are ${formatDelta(kcalDelta, 'kcal')} versus target on average.`,
          `Protein floor coverage is ${facts.hitRates.proteinFloor || 0}% across the range.`,
          `${facts.coverage}% of days were logged.`,
        ],
        explanation:
          'The numbers show a usable base pattern rather than a major miss, so the main job is to preserve consistency instead of forcing a bigger correction.',
        goalImpact:
          'A steadier pattern gives the selected goal a better chance to work because fewer days are meaningfully off-plan.',
        bestNextAction:
          'Keep the structure that is already working and only fine-tune the weakest macro if the next range repeats the same small miss.',
        supportingChartIds: ['calories-vs-target', 'macro-coverage-comparison'],
      })
    );
  }

  return diagnoses.sort((left, right) => right.priorityScore - left.priorityScore);
}
