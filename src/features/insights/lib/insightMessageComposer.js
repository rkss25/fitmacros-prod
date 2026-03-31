import { generateInsightAngles } from './insightAngleGenerator';
import { scoreInsightAngles } from './insightAngleScorer';
import { dedupeInsightAngles } from './insightDeduper';

function capitalize(value) {
  const text = String(value || '');
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : '';
}

function getConfidenceLabel(label) {
  if (label === 'high') return 'High confidence';
  if (label === 'medium') return 'Medium confidence';
  return 'Provisional read';
}

function getSeverityTone(severity) {
  if (severity >= 1) return 'off-track';
  if (severity >= 0.72) return 'mixed';
  return 'on-track';
}

function buildComposedFinding({ facts, finding }) {
  const candidates = dedupeInsightAngles(
    scoreInsightAngles({
      angles: generateInsightAngles({ finding, facts }),
      finding,
      facts,
    })
  );

  const takeBest = (section, limit = 1) =>
    candidates.filter((item) => item.section === section).slice(0, limit);

  const headline = takeBest('headline', 1)[0]?.text || finding.primaryFinding;
  const why = takeBest('why', 3).map((item) => item.text);
  const impact = takeBest('impact', 1)[0]?.text || finding.goalImpact;
  const projection = takeBest('projection', 1)[0]?.text || null;
  const action = takeBest('action', 1)[0]?.text || finding.bestNextAction;
  const reassurance = takeBest('reassurance', 1)[0]?.text || null;

  return {
    id: finding.id,
    category: finding.category,
    headline,
    why,
    impact,
    projection,
    action,
    reassurance,
    severityTone: getSeverityTone(finding.severity),
    confidenceLabel: getConfidenceLabel(facts.confidence?.label),
    relatedChartIds: finding.supportingChartIds || [],
    evidence: finding.evidence || [],
  };
}

function buildPatternLabel(facts) {
  if (facts.interactions.crowdOutMacro === 'fatG') {
    return 'Macro split is crowding out fuel.';
  }
  if (facts.trends.variability === 'chaotic') {
    return 'Execution is too volatile.';
  }
  if (facts.dayType.weekend.kcal > facts.dayType.weekday.kcal + 120) {
    return 'Weekends are shifting the outcome.';
  }
  return 'Pattern is broadly stable.';
}

export function composeInsightMessages({ facts, diagnoses }) {
  const primaryDiagnosis = diagnoses[0] || null;
  const secondaryDiagnoses = diagnoses.slice(1, 3);
  const heroCard = primaryDiagnosis
    ? buildComposedFinding({ facts, finding: primaryDiagnosis })
    : null;

  const secondaryCards = secondaryDiagnoses.map((finding) =>
    buildComposedFinding({ facts, finding })
  );

  const coreStatusCards = [
    {
      key: 'kcal',
      label: 'Calories',
      verdict:
        Math.abs(facts.deltas.kcal) <= Math.max(facts.targets.kcal * 0.06, 90)
          ? 'Near plan'
          : facts.deltas.kcal > 0
            ? 'Above plan'
            : 'Below plan',
      detail: `Avg ${Math.round(facts.avg.kcal)} kcal vs ${Math.round(facts.targets.kcal)} target`,
      meta: `${facts.withinBandDays.kcal || 0}/${facts.loggedDays} days inside corridor`,
      tone:
        Math.abs(facts.deltas.kcal) <= Math.max(facts.targets.kcal * 0.06, 90)
          ? 'on-track'
          : 'mixed',
    },
    {
      key: 'protein',
      label: 'Protein',
      verdict:
        (facts.hitRates.proteinFloor || 0) >= 85
          ? 'Floor protected'
          : (facts.hitRates.proteinFloor || 0) >= 70
            ? 'Mostly covered'
            : 'Needs attention',
      detail: `Avg ${Math.round(facts.avg.proteinG)} g vs ${Math.round(facts.targets.proteinG)} target`,
      meta: `${facts.hitRates.proteinFloor || 0}% sufficiency days`,
      tone: (facts.hitRates.proteinFloor || 0) >= 85 ? 'on-track' : 'mixed',
    },
    {
      key: 'carbs',
      label: 'Carbs',
      verdict:
        Math.abs(facts.deltas.carbsG) <= Math.max(facts.targets.carbsG * 0.1, 18)
          ? 'On target'
          : facts.deltas.carbsG > 0
            ? 'Above target'
            : 'Under-fueled',
      detail: `Avg ${Math.round(facts.avg.carbsG)} g vs ${Math.round(facts.targets.carbsG)} target`,
      meta: `${facts.lowDays.carbsG || 0} low-carb days`,
      tone:
        Math.abs(facts.deltas.carbsG) <= Math.max(facts.targets.carbsG * 0.1, 18)
          ? 'on-track'
          : 'mixed',
    },
    {
      key: 'fat',
      label: 'Fats',
      verdict:
        Math.abs(facts.deltas.fatG) <= Math.max(facts.targets.fatG * 0.1, 8)
          ? 'On target'
          : facts.deltas.fatG > 0
            ? 'Budget heavy'
            : 'Running low',
      detail: `Avg ${Math.round(facts.avg.fatG)} g vs ${Math.round(facts.targets.fatG)} target`,
      meta: `${facts.highDays.fatG || 0} high-fat days`,
      tone:
        Math.abs(facts.deltas.fatG) <= Math.max(facts.targets.fatG * 0.1, 8)
          ? 'on-track'
          : 'mixed',
    },
    {
      key: 'pattern',
      label: 'Pattern',
      verdict: capitalize(facts.trends.variability),
      detail: buildPatternLabel(facts),
      meta: `${facts.coverage}% logging coverage`,
      tone:
        facts.trends.variability === 'stable'
          ? 'on-track'
          : facts.trends.variability === 'oscillating'
            ? 'mixed'
            : 'off-track',
    },
  ];

  const evidenceChips = [
    `${facts.loggedDays}/${facts.periodDays} logged days`,
    `${facts.totalEntries} total entries`,
    getConfidenceLabel(facts.confidence?.label),
  ];

  const reportHeader = {
    title: 'FitMacros Smart Insights Report',
    subtitle: `${capitalize(facts.goal)} focus • ${facts.loggedDays} logged day${
      facts.loggedDays === 1 ? '' : 's'
    }`,
  };

  return {
    hero: heroCard
      ? {
          id: heroCard.id,
          verdict: heroCard.headline,
          why: heroCard.why,
          impact: heroCard.impact,
          projection: heroCard.projection,
          nextAction: heroCard.action,
          reassurance: heroCard.reassurance,
          confidenceLabel: heroCard.confidenceLabel,
          severityTone: heroCard.severityTone,
          evidence: heroCard.evidence.slice(0, 3),
        }
      : {
          id: 'empty-state',
          verdict: 'Keep logging to unlock a smarter coaching read.',
          why: [],
          impact: '',
          projection: null,
          nextAction: '',
          reassurance: null,
          confidenceLabel: 'Low confidence',
          severityTone: 'mixed',
          evidence: [],
        },
    secondaryCards,
    coreStatusCards,
    evidenceChips,
    reportHeader,
  };
}
