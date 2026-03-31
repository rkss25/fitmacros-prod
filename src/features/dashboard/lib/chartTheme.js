export const DASHBOARD_CHART_COLORS = Object.freeze({
  calories: 'var(--calories-widget-accent, #f59e0b)',
  protein: 'var(--macro-protein)',
  carbs: 'var(--macro-carbs)',
  fat: 'var(--macro-fat)',
  adherence: 'var(--success, #16a34a)',
  emptyTrack: 'color-mix(in srgb, var(--text) 10%, transparent)',
});

export function getDashboardChartColor(key) {
  return DASHBOARD_CHART_COLORS[key] || 'var(--text-muted)';
}
