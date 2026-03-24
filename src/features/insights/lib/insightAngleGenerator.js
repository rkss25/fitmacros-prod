function clamp(value, min, max) {
  return Math.min(Math.max(Number(value || 0), min), max);
}

function formatSigned(value, unit) {
  const rounded = Math.round(Number(value || 0));
  return `${rounded > 0 ? '+' : ''}${rounded}${unit ? ` ${unit}` : ''}`.trim();
}

function formatPercent(value) {
  return `${Math.round(Number(value || 0))}%`;
}

function getPrimaryStrength(facts) {
  const strengths = [
    {
      key: 'protein_floor',
      score: Number(facts.hitRates?.proteinFloor || 0),
      text:
        (facts.hitRates?.proteinFloor || 0) >= 85
          ? `Protein floor is holding on ${formatPercent(facts.hitRates?.proteinFloor)} of logged days.`
          : null,
    },
    {
      key: 'calorie_control',
      score:
        facts.loggedDays > 0
          ? Math.round(((facts.withinBandDays?.kcal || 0) / facts.loggedDays) * 100)
          : 0,
      text:
        facts.loggedDays > 0 &&
        (facts.withinBandDays?.kcal || 0) / facts.loggedDays >= 0.55
          ? `${facts.withinBandDays?.kcal}/${facts.loggedDays} days stayed inside the calorie corridor.`
          : null,
    },
    {
      key: 'logging',
      score: Number(facts.coverage || 0),
      text:
        (facts.coverage || 0) >= 80
          ? `${facts.coverage}% of the selected range is logged, so the read is grounded in enough data.`
          : null,
    },
  ].filter((item) => item.text);

  return strengths.sort((left, right) => right.score - left.score)[0] || null;
}

function getPreviousPeriodAngle(facts, diagnosis) {
  const delta = Number(facts.trends?.previousPeriodDelta || 0);
  if (Math.abs(delta) < 70) {
    return null;
  }

  if (diagnosis.category === 'calorie_surplus') {
    return delta > 0
      ? `The last part of the range is ${formatSigned(delta, 'kcal')} higher than the first part, so drift is still building rather than settling.`
      : `The last part of the range is ${formatSigned(delta, 'kcal')} lower than the first part, so there is at least some correction starting to show.`;
  }

  if (diagnosis.category === 'calorie_deficit') {
    return delta < 0
      ? `The last part of the range is ${formatSigned(delta, 'kcal')} lower than the first part, so the shortfall is getting deeper across the range.`
      : `The last part of the range is ${formatSigned(delta, 'kcal')} higher than the first part, so intake is trying to rebound.`;
  }

  return delta > 0
    ? `The back half of the range is ${formatSigned(delta, 'kcal')} higher than the front half.`
    : `The back half of the range is ${formatSigned(delta, 'kcal')} lower than the front half.`;
}

function getGoalProjectionAngle(facts, diagnosis) {
  const avgKcalDelta = Number(facts.deltas?.kcal || 0);
  const monthlyDrift = Math.round(avgKcalDelta * 30);
  const monthlyKgEquivalent = Math.abs(monthlyDrift / 7700);
  const label = monthlyKgEquivalent >= 0.45 ? `${monthlyKgEquivalent.toFixed(1)} kg` : null;

  if (diagnosis.category === 'calorie_surplus' && facts.goal === 'cut') {
    return label
      ? `If this average holds for a month, the excess energy roughly equates to about ${label} of drag versus the current plan.`
      : 'If this average holds, fat-loss pace is likely to slow before the plan feels fully broken.';
  }

  if (diagnosis.category === 'calorie_deficit' && facts.goal === 'gain') {
    return label
      ? `If this average holds for a month, the energy gap roughly equates to about ${label} of missed gain potential versus the current plan.`
      : 'If this average holds, gain pace is likely to remain softer than intended.';
  }

  if (diagnosis.category === 'carb_underfueling') {
    return facts.goal === 'gain'
      ? 'If unchanged, performance quality is likely to flatten before the scale clearly reflects the issue.'
      : 'If unchanged, energy and workout quality are likely to feel worse before scale progress fully stalls.';
  }

  if (diagnosis.category === 'weekend_spillover') {
    return 'If unchanged, the weekly average will keep being shaped more by a few loose days than by the structure you hold during the rest of the week.';
  }

  if (diagnosis.category === 'volatility_high') {
    return 'If unchanged, adherence is more likely to weaken before the averages fully reveal the cost.';
  }

  if (diagnosis.category === 'fat_low_sustainability') {
    return 'If unchanged, routine quality may feel harder to sustain because the plan is running too lean on repeat.';
  }

  if (diagnosis.category === 'protein_low') {
    return facts.goal === 'cut'
      ? 'If unchanged, the cut may still reduce scale weight, but muscle-support quality and recovery will stay weaker than planned.'
      : 'If unchanged, progress quality will stay lower because the most important macro floor is still not locked in.';
  }

  return null;
}

function getCauseAngle(facts, diagnosis) {
  if (diagnosis.category === 'carb_underfueling' && facts.interactions?.crowdOutMacro === 'fatG') {
    return 'This looks more like calorie allocation drift than a pure calorie problem: fat is taking room that would normally support carbs.';
  }

  if (diagnosis.category === 'weekend_spillover') {
    return 'The issue is not an all-week collapse. The structure is materially weaker on weekends than on weekdays.';
  }

  if (diagnosis.category === 'volatility_high') {
    return 'The average is being produced by swings, not by stable execution, so the week looks more controlled on paper than it feels in practice.';
  }

  if (diagnosis.category === 'plateau_risk') {
    return 'The weekly drift is getting too close to maintenance-like territory, so the plan is losing pressure.';
  }

  if (diagnosis.category === 'fat_low_sustainability') {
    return 'The issue is not just low fat on one day. The range shows repeated low-fat intake alongside a broader low-energy pattern.';
  }

  return diagnosis.explanation || null;
}

function getRelationshipAngle(facts, diagnosis) {
  const kcalDelta = Number(facts.deltas?.kcal || 0);
  const carbsDelta = Number(facts.deltas?.carbsG || 0);
  const fatDelta = Number(facts.deltas?.fatG || 0);

  if (diagnosis.category === 'carb_underfueling') {
    if (Math.abs(kcalDelta) <= Math.max((facts.targets?.kcal || 0) * 0.06, 90)) {
      return 'Calories are not far from target overall, which points to a distribution problem more than a total-intake problem.';
    }

    return `Carbs are ${formatSigned(carbsDelta, 'g')} while fat is ${formatSigned(fatDelta, 'g')}, so the macro split is doing more of the damage than the calorie line alone.`;
  }

  if (diagnosis.category === 'protein_low') {
    return `Protein floor held on ${formatPercent(facts.hitRates?.proteinFloor)} of days, which is not strong enough yet to treat protein as solved.`;
  }

  if (diagnosis.category === 'calorie_surplus' || diagnosis.category === 'calorie_deficit') {
    return `The average calorie drift is ${formatSigned(kcalDelta, 'kcal')} per day, and the weekly drift bars show whether that pressure is compounding or correcting.`;
  }

  if (diagnosis.category === 'volatility_high') {
    return `Calories are averaging ${formatSigned(kcalDelta, 'kcal')}, but the day-to-day swing is strong enough that the average hides the real experience.`;
  }

  return null;
}

function getPatternAngles(facts, diagnosis) {
  const patterns = [];
  const weekendKcalGap = Number(facts.dayType?.weekend?.kcal || 0) - Number(facts.dayType?.weekday?.kcal || 0);

  if (diagnosis.category === 'carb_underfueling') {
    patterns.push(`Carbs fell below target on ${facts.lowDays?.carbsG || 0} of ${facts.loggedDays} logged days.`);
    if (Math.abs(weekendKcalGap) > 0) {
      patterns.push(
        weekendKcalGap > 120
          ? 'The pattern is looser on weekends, but weekday carb support is still too light for the target.'
          : 'This is not just a weekend issue. The lighter carb pattern is showing up across the week.'
      );
    }
  }

  if (diagnosis.category === 'protein_low') {
    patterns.push(`The protein floor was missed on ${facts.lowDays?.proteinG || 0} logged days.`);
  }

  if (diagnosis.category === 'weekend_spillover') {
    patterns.push(`Weekend calories run ${formatSigned(weekendKcalGap, 'kcal')} above weekdays.`);
    patterns.push(
      `Weekend fat runs ${formatSigned(
        Number(facts.dayType?.weekend?.fatG || 0) - Number(facts.dayType?.weekday?.fatG || 0),
        'g'
      )} versus weekdays.`
    );
  }

  if (diagnosis.category === 'volatility_high') {
    patterns.push(`Daily intake pattern is classified as ${facts.trends?.variability || 'unknown'} across the selected range.`);
  }

  if (diagnosis.category === 'fat_low_sustainability') {
    patterns.push(`Fat landed low on ${facts.lowDays?.fatG || 0} of ${facts.loggedDays} logged days.`);
  }

  if (diagnosis.category === 'plateau_risk') {
    patterns.push(`Recent weekly drift is ${formatSigned((facts.trends?.weeklyDrift || []).slice(-1)[0]?.drift || 0, 'kcal')} in the latest week shown.`);
  }

  const previousPeriod = getPreviousPeriodAngle(facts, diagnosis);
  if (previousPeriod) {
    patterns.push(previousPeriod);
  }

  return patterns;
}

export function generateInsightAngles({ finding, facts }) {
  const strength = getPrimaryStrength(facts);
  const candidates = [];

  const push = (angle) => {
    if (!angle?.text) return;
    candidates.push({
      findingId: finding.id,
      findingCategory: finding.category,
      scoreBase: Number(angle.scoreBase || 0),
      overlapTags: angle.overlapTags || [],
      section: angle.section,
      text: angle.text,
      evidenceKeys: angle.evidenceKeys || [],
      angleType: angle.angleType,
      confidenceFloor: angle.confidenceFloor ?? 0,
      severityWeight: angle.severityWeight ?? 1,
      actionability: angle.actionability ?? 0,
      noveltyHint: angle.noveltyHint ?? angle.angleType,
    });
  };

  push({
    angleType: 'headline',
    section: 'headline',
    text: finding.primaryFinding,
    scoreBase: 1.2,
    overlapTags: [finding.category, 'main_truth'],
    actionability: 0.15,
  });

  getPatternAngles(facts, finding).forEach((text, index) =>
    push({
      angleType: index === 0 ? 'pattern' : 'comparison',
      section: 'why',
      text,
      scoreBase: 0.9 - index * 0.04,
      overlapTags: [finding.category, `pattern-${index}`],
      noveltyHint: `pattern-${index}`,
    })
  );

  push({
    angleType: 'cause',
    section: 'why',
    text: getCauseAngle(facts, finding),
    scoreBase: 1.0,
    overlapTags: [finding.category, 'cause'],
    noveltyHint: 'cause',
  });

  push({
    angleType: 'relationship',
    section: 'why',
    text: getRelationshipAngle(facts, finding),
    scoreBase: 0.94,
    overlapTags: [finding.category, 'relationship'],
    noveltyHint: 'relationship',
  });

  push({
    angleType: 'impact',
    section: 'impact',
    text: finding.goalImpact,
    scoreBase: 1.05,
    overlapTags: [finding.category, 'impact'],
    noveltyHint: 'impact',
  });

  const projection = getGoalProjectionAngle(facts, finding);
  push({
    angleType: 'projection',
    section: 'projection',
    text: projection,
    scoreBase: 0.9,
    overlapTags: [finding.category, 'projection'],
    noveltyHint: 'projection',
    confidenceFloor: 0.58,
  });

  push({
    angleType: 'action',
    section: 'action',
    text: finding.bestNextAction,
    scoreBase: 1.1,
    overlapTags: [finding.category, 'action'],
    actionability: 1,
    noveltyHint: 'action',
  });

  if (strength?.text) {
    push({
      angleType: 'reinforcement',
      section: 'reassurance',
      text: strength.text,
      scoreBase: 0.75,
      overlapTags: [strength.key, 'strength'],
      noveltyHint: `strength-${strength.key}`,
    });
  }

  const deprioritizeText =
    finding.category === 'carb_underfueling' && (facts.hitRates?.proteinFloor || 0) >= 80
      ? 'Protein is already holding well enough that it does not need to be the first thing you adjust.'
      : finding.category === 'weekend_spillover'
        ? 'Weekday structure is not the main problem here, so avoid fixing the part of the week that is already working.'
        : null;

  push({
    angleType: 'deprioritize',
    section: 'reassurance',
    text: deprioritizeText,
    scoreBase: 0.72,
    overlapTags: ['deprioritize', finding.category],
    noveltyHint: `deprioritize-${finding.category}`,
  });

  if (facts.goal === 'cut' && finding.category === 'protein_low' && clamp(facts.hitRates?.proteinFloor || 0, 0, 100) < 60) {
    push({
      angleType: 'muscle_retention',
      section: 'impact',
      text: 'During a cut, this increases the chance that weight loss quality becomes worse because muscle support is not being covered consistently enough.',
      scoreBase: 0.98,
      overlapTags: ['protein_low', 'muscle_retention'],
      noveltyHint: 'muscle-retention-risk',
    });
  }

  if ((facts.lowDays?.fatG || 0) >= Math.max(3, Math.floor(facts.loggedDays * 0.35))) {
    push({
      angleType: 'sustainability',
      section: 'impact',
      text: 'Running fats too low on repeat can make the plan feel flatter, less satisfying, and harder to hold day after day.',
      scoreBase: 0.82,
      overlapTags: ['fat_low', 'sustainability'],
      noveltyHint: 'mood-sustainability',
    });
  }

  if (facts.trends?.variability === 'chaotic') {
    push({
      angleType: 'risk',
      section: 'impact',
      text: 'The bigger risk here is not only the average. It is that the routine is starting to behave in a way that is harder to repeat consistently.',
      scoreBase: 0.8,
      overlapTags: ['variability', 'risk'],
      noveltyHint: 'variability-risk',
    });
  }

  return candidates;
}
