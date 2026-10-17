import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const base = resolve(process.cwd(), 'src/modernization-preview');
const read = (path: string) => readFileSync(resolve(base, path), 'utf8');

describe('Phase 5 unified Preview presentation contracts', () => {
  const tokens = read('foundation/tokens.ts');
  const patterns = read('components/AppPatterns.tsx');
  const foodOverlays = read('components/PreviewFoodOverlays.tsx');
  const historyOverlays = read('components/PreviewHistoryOverlays.tsx');
  const auth = read('components/Auth.tsx');

  it('keeps every Preview screen as shared-component composition, without a private style system', () => {
    const screens = readdirSync(resolve(base, 'screens')).filter((name) => name.endsWith('.tsx'));
    expect(screens).toHaveLength(8);
    for (const name of screens) {
      const source = read(`screens/${name}`);
      expect(source, name).not.toContain('StyleSheet.create(');
      expect(source, name).not.toMatch(/fontSize:\s*\d/);
      expect(source, name).not.toMatch(/backgroundColor:\s*['"]#/);
    }
  });

  it('centralizes dense and metric typography in one Light/Dark-independent foundation', () => {
    for (const role of [
      'micro', 'fine', 'small', 'caption', 'context', 'control',
      'helper', 'detail', 'ringValue', 'section', 'itemTitle', 'metricValue',
      'metricValueWide', 'scoreValue', 'display',
    ]) expect(tokens).toContain(`  ${role}: { fontSize:`);
    for (const name of [
      'Analytics', 'Auth', 'Onboarding', 'ProfileMorePremium',
      'Simulator', 'AppPatterns', 'DomainRows', 'Expandable',
      'Records', 'Shells', 'Controls', 'VoiceCaptureComposer', 'CameraCaptureShell',
    ]) {
      const source = read(`components/${name}.tsx`);
      expect(source, name).toContain('previewTextPresets.');
      expect(source, name).not.toMatch(/fontSize:\s*\d/);
    }
    const chart = read('charts/TrendChartShell.tsx');
    expect(chart).toContain('previewTextPresets.');
    expect(chart).not.toMatch(/fontSize:\s*\d/);
    expect(read('components/FormControl.tsx')).toContain('lineHeight: previewTypography.lineHeight.itemTitle');
    // Keep web's explicit 16px input focus floor to avoid iOS Safari zoom.
    expect(read('components/PreviewTextInput.tsx')).toContain('fontSize: 16');
  });

  it('reuses one photo-edit badge and modal nutrition spacing across Food and History', () => {
    expect(patterns).toContain('export function PhotoEditBadge()');
    expect(patterns).toContain('theme.colors.surfaceRaised');
    expect(patterns).toContain('theme.colors.divider');
    expect(read('components/index.ts')).toContain('PhotoEditBadge');
    expect(tokens).toContain('previewModalPresentation = Object.freeze(');
    for (const source of [foodOverlays, historyOverlays]) {
      expect(source).toContain('<PhotoEditBadge />');
      expect(source).toContain('style={previewModalPresentation.nutritionSummary}');
      expect(source).not.toContain('styles.photoBadge');
      expect(source).not.toContain('photoBadge: {');
      expect(source).not.toContain('styles.modalNutritionSummary');
      expect(source).not.toContain('modalNutritionSummary: {');
    }
  });

  it('applies the semantic theme to login decoration without changing authentication providers', () => {
    expect(auth).toContain('backgroundColor: theme.accent.surface');
    expect(auth).toContain('color={theme.accent.foreground}');
    expect(auth).not.toContain("#E9F7F1");
    expect(auth).toContain("provider === 'google'");
    expect(auth).toContain("provider === 'facebook'");
    expect(auth).toContain("provider === 'magic-email'");
  });

  it('does not invent separate component implementations for Dark mode', () => {
    const theme = read('foundation/theme.ts');
    expect(theme).toContain("surfaceNeutral: '#F3F4F4'");
    expect(theme).toContain("surfaceNeutral: '#1D2123'");
    expect(patterns).toContain('usePreviewTheme()');
    expect(read('components/PreviewSurface.tsx')).toContain('usePreviewTheme()');
  });
});
