import EngineSmartInsightsList from '../../../components/ui/EngineSmartInsightsList';

export default function ProjectionAnalysisSection({ insights = [] }) {
  const analysisItems = normalizeProjectionInsights(insights);

  return (
    <EngineSmartInsightsList
      label="ANALYSIS"
      insights={analysisItems}
      emptyTitle="No projection analysis yet"
      emptyDescription="Adjust the simulator inputs to generate a clearer read on timeline, macro support, and risk."
      hideWhenEmpty={false}
      grouped
      defaultExpanded
    />
  );
}

function normalizeProjectionInsights(insights) {
  if (!Array.isArray(insights)) {
    return [];
  }

  return insights
    .filter(Boolean)
    .map((insight, index) => ({
      id: insight.id || `projection-analysis-${index}`,
      title: insight.title || 'Projection read',
      description: insight.description || insight.body || '',
      tone: normalizeTone(insight.tone),
      statusLabel: insight.statusLabel || getStatusLabel(insight.tone),
    }))
    .filter((insight) => insight.title || insight.description);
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
