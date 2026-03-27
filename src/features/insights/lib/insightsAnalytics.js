import {
  getDayEntryCount,
  normalizeDayTotals,
  sortDaySummaries,
} from '../../../domain/dailyLogs';
import { buildInsightFacts } from './insightFactsBuilder';
import { diagnoseInsights } from './insightDiagnosisEngine';
import { composeInsightMessages } from './insightMessageComposer';

function formatShortDate(dayId) {
  const [year, month, day] = String(dayId || '').split('-').map(Number);
  if (!year || !month || !day) {
    return String(dayId || '');
  }

  return new Date(year, month - 1, day).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

function sum(values) {
  return values.reduce((total, value) => total + Number(value || 0), 0);
}

function average(values) {
  return values.length ? Math.round(sum(values) / values.length) : 0;
}

function computeRange(target, tolerance = 0.08) {
  const safeTarget = Number(target || 0);
  const delta = Math.round(safeTarget * tolerance);
  return {
    min: Math.max(0, safeTarget - delta),
    max: safeTarget + delta,
  };
}

function calculateMetricStatus(actual, target, options = {}) {
  const { tolerance = 0.08, higherIsFine = false, lowerBoundOnly = false } = options;
  const safeTarget = Number(target || 0);
  const safeActual = Number(actual || 0);

  if (safeTarget <= 0) {
    return { tone: 'neutral', label: 'No target' };
  }

  if (lowerBoundOnly) {
    return safeActual >= safeTarget
      ? { tone: 'good', label: 'Covered' }
      : { tone: 'warn', label: 'Below floor' };
  }

  const delta = safeActual - safeTarget;
  const ratio = Math.abs(delta) / safeTarget;

  if (higherIsFine && safeActual >= safeTarget) {
    return { tone: 'good', label: 'Covered' };
  }

  if (ratio <= tolerance) {
    return { tone: 'good', label: 'On target' };
  }

  if (delta > 0) {
    return { tone: 'warn', label: 'Above target' };
  }

  return { tone: 'cool', label: 'Below target' };
}

function formatDelta(delta, unit) {
  const rounded = Math.round(delta || 0);
  const sign = rounded > 0 ? '+' : '';
  return `${sign}${rounded}${unit}`;
}

function buildHero({ averages, activeTarget, adherenceDays, loggedDays }) {
  const calorieDelta = averages.kcal - Number(activeTarget?.kcal || 0);
  const proteinCoverage = adherenceDays.proteinFloor;
  const carbDelta = averages.carbsG - Number(activeTarget?.carbsG || 0);
  const fatDelta = averages.fatG - Number(activeTarget?.fatG || 0);

  if (Math.abs(calorieDelta) > 180) {
    return {
      title: 'What matters most right now',
      statement:
        calorieDelta > 0
          ? 'Your intake is sitting above plan more often than it should.'
          : 'Your intake is running below plan and likely under-fueling the week.',
      confidence: loggedDays >= 10 ? 'High confidence' : 'Medium confidence',
      context: `${Math.abs(calorieDelta)} kcal ${calorieDelta > 0 ? 'above' : 'below'} target on average`,
      action:
        calorieDelta > 0
          ? 'Tighten one repeatable meal first instead of trying to fix the whole day.'
          : 'Bring intake closer to plan before trying to optimize the fine details.',
    };
  }

  if (proteinCoverage < Math.max(4, loggedDays - 2)) {
    return {
      title: 'What matters most right now',
      statement: 'Protein consistency is the biggest gap in this range.',
      confidence: loggedDays >= 10 ? 'High confidence' : 'Medium confidence',
      context: `${proteinCoverage}/${loggedDays} days cleared the protein floor`,
      action: 'Lock a dependable protein anchor into the same meal each day.',
    };
  }

  if (carbDelta < -35 && fatDelta > 8) {
    return {
      title: 'What matters most right now',
      statement: 'Your macro split is crowding out fuel more than your calories suggest.',
      confidence: 'Medium confidence',
      context: `${Math.abs(carbDelta)}g carbs below target while fat sits ${fatDelta}g high`,
      action: 'Shift some easy fats into carbs before changing total calories.',
    };
  }

  return {
    title: 'What matters most right now',
    statement: 'Your current pattern looks fairly stable, with execution being the main lever now.',
    confidence: loggedDays >= 10 ? 'High confidence' : 'Medium confidence',
    context: `${loggedDays} logged days across this range`,
    action: 'Keep repeating what is working and tighten only one weak habit at a time.',
  };
}

function buildCoreStatus({ averages, activeTarget, adherenceDays, loggedDays }) {
  const metrics = [
    {
      key: 'kcal',
      label: 'Calories',
      actual: averages.kcal,
      target: Number(activeTarget?.kcal || 0),
      suffix: ' kcal',
      options: { tolerance: 0.08 },
      micro: `${formatDelta(averages.kcal - Number(activeTarget?.kcal || 0), ' kcal')} avg drift`,
    },
    {
      key: 'proteinG',
      label: 'Protein',
      actual: averages.proteinG,
      target: Number(activeTarget?.proteinG || 0),
      suffix: ' g',
      options: { lowerBoundOnly: true, higherIsFine: true },
      micro: `${adherenceDays.proteinFloor}/${loggedDays} days above floor`,
    },
    {
      key: 'carbsG',
      label: 'Carbs',
      actual: averages.carbsG,
      target: Number(activeTarget?.carbsG || 0),
      suffix: ' g',
      options: { tolerance: 0.1 },
      micro: `${formatDelta(averages.carbsG - Number(activeTarget?.carbsG || 0), 'g')} vs target`,
    },
    {
      key: 'fatG',
      label: 'Fats',
      actual: averages.fatG,
      target: Number(activeTarget?.fatG || 0),
      suffix: ' g',
      options: { tolerance: 0.1 },
      micro: `${formatDelta(averages.fatG - Number(activeTarget?.fatG || 0), 'g')} vs target`,
    },
  ];

  return metrics.map((metric) => ({
    key: metric.key,
    label: metric.label,
    value: `${metric.actual}${metric.suffix}`,
    target: metric.target > 0 ? `Target ${metric.target}${metric.suffix}` : 'No target',
    status: calculateMetricStatus(metric.actual, metric.target, metric.options),
    micro: metric.micro,
  }));
}

function buildCharts({ selectedDays, averages, activeTarget, loggedDays }) {
  const labels = selectedDays.map((day) => formatShortDate(day.dayId));
  const kcalTarget = Number(activeTarget?.kcal || 0);
  const proteinTarget = Number(activeTarget?.proteinG || 0);
  const carbTarget = Number(activeTarget?.carbsG || 0);
  const fatTarget = Number(activeTarget?.fatG || 0);

  const caloriePoints = selectedDays.map((day) => Number(day.totals.kcal || 0));
  const proteinPoints = selectedDays.map((day) => Number(day.totals.proteinG || 0));
  const carbsPoints = selectedDays.map((day) => Number(day.totals.carbsG || 0));
  const fatPoints = selectedDays.map((day) => Number(day.totals.fatG || 0));

  const calorieBand = computeRange(kcalTarget, 0.08);
  const proteinBand = { min: proteinTarget, max: Math.round(proteinTarget * 1.25) };

  let cumulative = 0;
  const driftPoints = selectedDays.map((day) => {
    cumulative += Number(day.totals.kcal || 0) - kcalTarget;
    return cumulative;
  });

  const heatmapRows = [
    {
      key: 'calories',
      label: 'Calories',
      cells: caloriePoints.map((value) => ({
        state: value > calorieBand.max ? 'high' : value < calorieBand.min ? 'low' : 'good',
        value,
      })),
    },
    {
      key: 'protein',
      label: 'Protein',
      cells: proteinPoints.map((value) => ({
        state: value >= proteinTarget ? 'good' : 'low',
        value,
      })),
    },
    {
      key: 'carbs',
      label: 'Carbs',
      cells: carbsPoints.map((value) => ({
        state: value >= carbTarget * 0.9 ? 'good' : value <= carbTarget * 0.75 ? 'low' : 'mid',
        value,
      })),
    },
    {
      key: 'fats',
      label: 'Fats',
      cells: fatPoints.map((value) => ({
        state: value > fatTarget * 1.12 ? 'high' : value < fatTarget * 0.85 ? 'low' : 'good',
        value,
      })),
    },
  ];

  return [
    {
      id: 'calories-vs-target',
      type: 'calories',
      title: 'Calories vs target',
      status: calculateMetricStatus(averages.kcal, kcalTarget, { tolerance: 0.08 }),
      primaryMetric: `${formatDelta(averages.kcal - kcalTarget, ' kcal')}`,
      primaryLabel: 'Average drift',
      question: 'Are you staying inside the intended lane?',
      takeaway:
        averages.kcal > calorieBand.max
          ? 'Most recent days are living above the target lane.'
          : averages.kcal < calorieBand.min
            ? 'Most recent days are landing below the target lane.'
            : 'Your recent intake is staying close to the target lane.',
      stats: [
        { label: 'Avg', value: `${averages.kcal} kcal` },
        { label: 'Target', value: `${kcalTarget} kcal` },
        { label: 'Days', value: String(loggedDays) },
      ],
      payload: {
        labels,
        points: caloriePoints,
        target: kcalTarget,
        band: calorieBand,
        unit: ' kcal',
      },
      report: {
        title: 'Calories report',
        summary: 'This view shows how daily intake moved around the target lane across the selected range.',
        read: 'The goal is not perfect precision each day; it is staying inside a disciplined operating lane often enough that the weekly pattern holds.',
        impact: 'When the line spends too much time above the band, progress slows. When it stays too far below, the plan becomes harder to sustain.',
        action: 'Correct the repeatable pattern first: one high-calorie meal, snack cluster, or under-planned part of the day.',
      },
    },
    {
      id: 'protein-hit-rate-tracker',
      type: 'protein',
      title: 'Protein consistency',
      status: calculateMetricStatus(averages.proteinG, proteinTarget, { lowerBoundOnly: true, higherIsFine: true }),
      primaryMetric: `${proteinPoints.filter((value) => value >= proteinTarget).length}/${loggedDays}`,
      primaryLabel: 'Days above minimum',
      question: 'Are you covering the protein floor consistently?',
      takeaway:
        proteinPoints.filter((value) => value >= proteinTarget).length >= Math.max(4, loggedDays - 2)
          ? 'Protein is being covered on most days.'
          : 'Protein dips are showing up often enough to matter.',
      stats: [
        { label: 'Avg', value: `${averages.proteinG} g` },
        { label: 'Floor', value: `${proteinTarget} g` },
        { label: 'Best', value: `${Math.max(...proteinPoints, 0)} g` },
      ],
      payload: {
        labels,
        points: proteinPoints,
        target: proteinTarget,
        band: proteinBand,
        unit: ' g',
      },
      report: {
        title: 'Protein report',
        summary: 'This view focuses on consistency against the minimum target rather than rewarding a vague percentage score.',
        read: 'Protein matters most when the floor is reliably covered. Overshooting occasionally is usually less important than repeated misses.',
        impact: 'Repeated dips weaken the quality of the overall plan even if calories look acceptable.',
        action: 'Use one dependable meal anchor or a standard backup option so the floor is easier to cover every day.',
      },
    },
    {
      id: 'weekly-drift-summary',
      type: 'drift',
      title: 'Drift trajectory',
      status: { tone: driftPoints[driftPoints.length - 1] > 0 ? 'warn' : 'good', label: driftPoints[driftPoints.length - 1] > 0 ? 'Drifting up' : 'Pulling back' },
      primaryMetric: `${formatDelta(driftPoints[driftPoints.length - 1] || 0, ' kcal')}`,
      primaryLabel: 'Cumulative drift',
      question: 'Is the range building momentum in the right direction?',
      takeaway: driftPoints[driftPoints.length - 1] > 0 ? 'The week is stacking surplus faster than it is correcting.' : 'The range is holding or correcting better than it is drifting.',
      stats: [
        { label: 'Start', value: labels[0] || '—' },
        { label: 'End', value: labels[labels.length - 1] || '—' },
        { label: 'Net', value: `${Math.round(driftPoints[driftPoints.length - 1] || 0)} kcal` },
      ],
      payload: {
        labels,
        points: driftPoints,
        target: 0,
        band: { min: -400, max: 400 },
        unit: ' kcal',
      },
      report: {
        title: 'Drift report',
        summary: 'This view shows whether the selected range is correcting itself or gradually walking away from the target.',
        read: 'A rising cumulative drift means the small misses are adding up instead of cancelling out.',
        impact: 'Even a modest average miss becomes meaningful when it keeps stacking for days.',
        action: 'Look for repeated drift drivers, not one-off days: weekends, restaurant meals, liquid calories, or evening snacking.',
      },
    },
    {
      id: 'macro-trends',
      type: 'pattern',
      title: 'Pattern map',
      status: { tone: 'neutral', label: 'Pattern view' },
      primaryMetric: `${loggedDays} days`,
      primaryLabel: 'Logged in range',
      question: 'Where do consistency gaps actually show up?',
      takeaway: 'Rows reveal whether the issue is total energy, protein coverage, or macro balance.',
      stats: [
        { label: 'Low', value: String(heatmapRows.flatMap((row) => row.cells).filter((cell) => cell.state === 'low').length) },
        { label: 'On target', value: String(heatmapRows.flatMap((row) => row.cells).filter((cell) => cell.state === 'good').length) },
        { label: 'High', value: String(heatmapRows.flatMap((row) => row.cells).filter((cell) => cell.state === 'high').length) },
      ],
      payload: { labels, rows: heatmapRows },
      report: {
        title: 'Pattern report',
        summary: 'This matrix strips out storytelling and shows the pattern directly across calories and macros.',
        read: 'Patterns matter more than isolated days. If the same row stays weak repeatedly, that is the real habit to attack.',
        impact: 'A pattern problem is usually easier to fix than a motivation problem because it points to a repeatable miss.',
        action: 'Identify which row is weak most often, then change the meal or day type that keeps producing it.',
      },
    },
  ];
}

function buildReportPayload({ facts, heroInsight, coreStatusCards, charts, diagnoses }) {
  return {
    dateRange: facts.dateRange,
    goal: facts.goal,
    confidenceLabel: heroInsight?.confidenceLabel || 'Low confidence',
    hero: heroInsight,
    statusCards: coreStatusCards,
    keyFindings: diagnoses.slice(0, 3).map((finding) => ({
      title: finding.primaryFinding,
      evidence: finding.evidence || [],
      impact: finding.goalImpact || '',
    })),
    nextAction: heroInsight?.nextAction || '',
    charts: charts.slice(0, 3),
  };
}

export function calculateInsightsAnalytics({ historyDays = [], activeTarget = null, selectedPeriodDays = 14 }) {
  const descendingDays = sortDaySummaries(historyDays, 'desc');
  const ascendingDays = [...descendingDays].reverse();
  const selectedDays = ascendingDays.slice(-selectedPeriodDays).map((day) => ({
    ...day,
    totals: normalizeDayTotals(day.totals || {}),
  }));

  if (!selectedDays.length) {
    return {
      periodDays: selectedPeriodDays,
      loggedDays: 0,
      totalEntries: 0,
      selectedDays: [],
      averages: { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 },
      hero: null,
      heroInsight: null,
      coreStatus: [],
      coreStatusCards: [],
      charts: [],
      diagnoses: [],
      reportPayload: {
        dateRange: { start: '', end: '' },
        goal: String(activeTarget?.goal || 'maintain'),
        confidenceLabel: 'Low confidence',
        hero: null,
        statusCards: [],
        keyFindings: [],
        nextAction: '',
        charts: [],
      },
    };
  }

  const kcalValues = selectedDays.map((day) => day.totals.kcal);
  const proteinValues = selectedDays.map((day) => day.totals.proteinG);
  const carbValues = selectedDays.map((day) => day.totals.carbsG);
  const fatValues = selectedDays.map((day) => day.totals.fatG);

  const averages = {
    kcal: average(kcalValues),
    proteinG: average(proteinValues),
    carbsG: average(carbValues),
    fatG: average(fatValues),
  };

  const adherenceDays = {
    proteinFloor: proteinValues.filter((value) => value >= Number(activeTarget?.proteinG || 0)).length,
  };

  const facts = buildInsightFacts({ historyDays, activeTarget, selectedPeriodDays });
  const diagnoses = diagnoseInsights(facts);
  const composed = composeInsightMessages({ facts, diagnoses });
  const charts = buildCharts({ selectedDays, averages, activeTarget, loggedDays: selectedDays.length });
  const hero = buildHero({ averages, activeTarget, adherenceDays, loggedDays: selectedDays.length });
  const coreStatus = buildCoreStatus({ averages, activeTarget, adherenceDays, loggedDays: selectedDays.length });
  const reportPayload = buildReportPayload({
    facts,
    heroInsight: composed.hero,
    coreStatusCards: composed.coreStatusCards,
    charts,
    diagnoses,
  });

  return {
    periodDays: selectedPeriodDays,
    loggedDays: selectedDays.length,
    totalEntries: sum(selectedDays.map((day) => getDayEntryCount(day))),
    selectedDays,
    averages,
    hero,
    heroInsight: composed.hero,
    coreStatus,
    coreStatusCards: composed.coreStatusCards,
    charts,
    diagnoses,
    evidenceChips: composed.evidenceChips,
    reportHeader: composed.reportHeader,
    reportPayload,
    facts,
  };
}

export function createInsightsAnalyticsCalculator() {
  let lastHistoryDays = null;
  let lastActiveTarget = null;
  let lastSelectedPeriodDays = null;
  let lastResult = null;

  return ({ historyDays = [], activeTarget = null, selectedPeriodDays = 14 }) => {
    if (
      historyDays === lastHistoryDays &&
      activeTarget === lastActiveTarget &&
      selectedPeriodDays === lastSelectedPeriodDays &&
      lastResult
    ) {
      return lastResult;
    }

    lastHistoryDays = historyDays;
    lastActiveTarget = activeTarget;
    lastSelectedPeriodDays = selectedPeriodDays;
    lastResult = calculateInsightsAnalytics({ historyDays, activeTarget, selectedPeriodDays });
    return lastResult;
  };
}

export const getInsightsAnalytics = createInsightsAnalyticsCalculator();
