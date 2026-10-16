import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(resolve(process.cwd(), 'src/modernization-preview', path), 'utf8');

describe('Phase 3 shared control presentation and consumer migration', () => {
  const tokens = read('foundation/tokens.ts');
  const theme = read('foundation/theme.ts');
  const controls = read('components/Controls.tsx');
  const buttons = read('components/Button.tsx');
  const workspace = read('components/FoodWorkspace.tsx');
  const calendar = read('components/DatePickerLauncher.tsx');
  const food = read('screens/PreviewFoodScreen.tsx');
  const history = read('screens/PreviewHistoryScreen.tsx');
  const insights = read('screens/PreviewInsightsScreen.tsx');
  const analytics = read('components/Analytics.tsx');
  const more = read('screens/PreviewMoreScreen.tsx');

  it('binds primary, compact and date track dimensions and typography to shared contracts', () => {
    for (const definition of [
      'primaryTabHeight: 46', 'secondaryTabHeight: 38',
      'dateRangeHeight: 44', 'filterPillHeight: 34',
      'fontSize: 13', 'fontSize: previewTypography.size.caption',
    ]) expect(tokens).toContain(definition);
    for (const use of [
      'previewControlGeometry.primaryTabHeight',
      'previewControlGeometry.secondaryTabHeight',
      'previewControlGeometry.dateRangeHeight',
      'previewControlGeometry.filterPillHeight',
      'previewControlTypography.primaryTab',
      'previewControlTypography.secondary',
    ]) expect(controls).toContain(use);
    expect(controls).not.toContain('styles.segmentLabel');
    expect(controls).not.toContain('styles.segmentCompactLabel');
    expect(controls).not.toContain('styles.rangeOptionLabel');
    expect(controls).not.toContain('fontSize: 11, lineHeight: 13, fontWeight:');
  });

  it('gives tabs, date tracks, filter pills, action tiles and the Search clear a unified resting surface', () => {
    expect(controls).toContain('backgroundColor: theme.colors.surfaceNeutral,');
    expect(controls).not.toContain('range ? theme.colors.surfaceSecondary : theme.colors.surfaceNeutral');
    expect(controls).not.toContain('backgroundColor: theme.colors.surfaceSecondary, borderColor: theme.colors.border');
    expect(controls).toContain('quiet && { backgroundColor: theme.colors.surfaceEntry }');
    expect(controls).not.toContain('quiet && { backgroundColor: theme.colors.canvas }');
    expect(buttons).toContain('styles.actionTile, { backgroundColor: theme.colors.surfaceNeutral }');
    expect(buttons).toContain('backgroundColor: theme.colors.surfaceNeutralStrong');
    expect(buttons).not.toContain('strongSurface');
    expect(workspace).not.toContain('strongSurface');
    expect(calendar).toContain('backgroundColor: theme.colors.surfaceNeutral');
    expect(calendar).toContain('backgroundColor: theme.colors.surfaceNeutralStrong');
    expect(calendar).not.toContain('backgroundColor: active ? theme.colors.surfaceNeutral : theme.colors.surfaceNeutral');
    expect(theme).toContain("surfaceNeutral: '#F3F4F4'");
    expect(theme).toContain("surfaceNeutral: '#1D2123'");
  });

  it('migrates every primary mode and equivalent secondary control consumer to shared owners', () => {
    expect(workspace).toContain('<SegmentedControl<PreviewFoodMode>');
    expect(workspace).not.toContain('          compact\n          borderless');
    expect(history).toContain('<SegmentedControl<PreviewHistoryMode>');
    expect(insights).toContain('<SegmentedControl<PreviewInsightsMode>');
    expect(workspace).toContain('<QuickFilterRow<PrimaryFilter>');
    expect(workspace).toContain('<QuickFilterRow<SecondaryFilter>');
    expect(history).toContain('<RangeSelector<HistoryRange>');
    expect(insights).toContain('<RangeSelector<InsightRange>');
    expect(analytics).toContain('<RangeSelector<Metric>');
    expect(analytics).toContain("<SegmentedControl<'total' | 'average'>");
    expect(more).toContain('<SelectionChips<PreviewThemeMode>');
    expect(food).toContain('<QuickLogMethodGrid actions={[');
  });

  it('preserves date interaction while retiring duplicate local typography', () => {
    expect(calendar).toContain('borderColor: active ? theme.accent.base : theme.colors.border');
    expect(calendar).toContain('inRange && !endpoint');
    expect(calendar).toContain('endpoint && { backgroundColor: theme.accent.base }');
    expect(calendar).not.toContain('styles.rangeFieldLabel');
    expect(calendar).not.toContain('styles.rangeFieldValue');
    expect(controls).toContain('usePreviewRovingTabList');
    expect(controls).toContain("accessibilityRole=\"tab\"");
  });
});
