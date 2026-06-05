import EngineSmartInsightsList from '../../../components/ui/EngineSmartInsightsList';

export default function ProjectionAnalysisSection({ insights = [], scenario = {}, metrics = {} }) {
  const analysisItems = normalizeProjectionInsights(insights, { scenario, metrics });

  return (
    <EngineSmartInsightsList
      label="ANALYSIS"
      insights={analysisItems}
      emptyTitle="No projection read yet"
      emptyDescription="Adjust the configuration to generate a clearer read on timeline, macro support, and risk."
      hideWhenEmpty={false}
      grouped
      defaultExpanded
    />
  );
}

function normalizeProjectionInsights(insights, context) {
  if (!Array.isArray(insights)) {
    return [];
  }

  return insights
    .filter(Boolean)
    .map((insight, index) => ({
      id: insight.id || `projection-analysis-${index}`,
      title: getInsightTitle(insight, index, context),
      description: insight.description || insight.body || '',
      tone: normalizeTone(insight.tone),
      statusLabel: insight.statusLabel || getStatusLabel(insight.tone),
    }))
    .filter((insight) => insight.title || insight.description);
}

function getInsightTitle(insight, index, { scenario, metrics }) {
  const title = String(insight.title || '').trim();

  if (title && title.toLowerCase() !== 'scenario read') {
    return title;
  }

  if (index === 0) {
    return getPrimaryReadTitle({ scenario, metrics, tone: insight.tone });
  }

  return title || 'Projection read';
}

function getPrimaryReadTitle({ scenario = {}, metrics = {}, tone = '' }) {
  const goal = String(scenario.goal || '').toLowerCase();
  const toneLabel = String(tone || '').toLowerCase();

  if (metrics.targetLikelyReached) {
    if (goal === 'gain') return 'Gain path looks reachable';
    if (goal === 'maintain') return 'Maintenance path looks steady';
    return 'Cut path looks reachable';
  }

  if (toneLabel === 'warning' || toneLabel === 'danger') {
    if (goal === 'gain') return 'Gain path needs review';
    if (goal === 'maintain') return 'Maintenance path needs review';
    return 'Cut path needs review';
  }

  if (goal === 'gain') return 'Gain trajectory';
  if (goal === 'maintain') return 'Maintenance trajectory';
  return 'Cut trajectory';
}

function normalizeTone(tone) {
  if (tone === 'success') return 'positive';
  if (tone === 'warning') return 'warning';
  if (tone === 'danger') return 'warning';
  if (tone === 'default') return 'info';
  return tone || 'info';
}

function getStatusLabel(tone) {
  if (tone === 'success') return 'On track';
  if (tone === 'warning' || tone === 'danger') return 'Review';
  return 'Info';
}
