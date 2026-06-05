import { describe, expect, it } from 'vitest';

import {
  DASHBOARD_HIGHLIGHT_WIDGET_LIMIT,
  DEFAULT_ACTIVE_HIGHLIGHT_WIDGET_IDS,
  buildDashboardHighlightWidgets,
  sanitizeActiveHighlightWidgetIds,
} from './highlightsWidgets';

describe('sanitizeActiveHighlightWidgetIds', () => {
  it('removes duplicates and unknown ids while preserving order', () => {
    expect(
      sanitizeActiveHighlightWidgetIds([
        'protein-progress',
        'protein-progress',
        'unknown',
        'macro-split',
      ])
    ).toEqual(['protein-progress', 'macro-split']);
  });

  it('falls back to defaults when sanitized result becomes empty', () => {
    expect(sanitizeActiveHighlightWidgetIds(['missing-widget'])).toEqual(
      DEFAULT_ACTIVE_HIGHLIGHT_WIDGET_IDS
    );
  });

  it('never returns more than the configured widget cap', () => {
    const padded = [
      ...DEFAULT_ACTIVE_HIGHLIGHT_WIDGET_IDS,
      'protein-progress',
      'carbs-progress',
    ];

    expect(sanitizeActiveHighlightWidgetIds(padded).length).toBeLessThanOrEqual(
      DASHBOARD_HIGHLIGHT_WIDGET_LIMIT
    );
  });
});

describe('buildDashboardHighlightWidgets', () => {
  it('builds progress widgets with remaining copy when under goal', () => {
    const [widget] = buildDashboardHighlightWidgets({
      totals: { proteinG: 126 },
      target: { proteinG: 150 },
      activeWidgetIds: ['protein-progress'],
    });

    expect(widget.detailLine).toBe('126g / 150g');
    expect(widget.summaryLine).toBe('24g remaining');
    expect(widget.badge.label).toBe('Under');
  });

  it('builds progress widgets with excess copy when over goal', () => {
    const [widget] = buildDashboardHighlightWidgets({
      totals: { kcal: 2150 },
      target: { kcal: 2000 },
      activeWidgetIds: ['calories-progress'],
    });

    expect(widget.detailLine).toBe('2150kcal / 2000kcal');
    expect(widget.summaryLine).toBe('+150kcal excess');
    expect(widget.badge.label).toBe('Over');
  });

  it('builds macro split widgets from calorie share', () => {
    const [widget] = buildDashboardHighlightWidgets({
      totals: { proteinG: 150, carbsG: 200, fatG: 50 },
      activeWidgetIds: ['macro-split'],
    });

    expect(widget.detailLine).toBe('32% P • 43% C • 24% F');
    expect(widget.detailParts).toEqual([
      { key: 'protein', text: '32% P', color: 'var(--macro-protein)' },
      { key: 'separator-1', text: ' • ', color: 'var(--text-secondary)' },
      { key: 'carbs', text: '43% C', color: 'var(--macro-carbs)' },
      { key: 'separator-2', text: ' • ', color: 'var(--text-secondary)' },
      { key: 'fat', text: '24% F', color: 'var(--macro-fat)' },
    ]);
    expect(widget.summaryLine).toBe('1850 kcal');
  });
});
