import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(resolve(process.cwd(), 'src/modernization-preview', path), 'utf8');

describe('shared Light and Dark visual foundations', () => {
  const theme = read('foundation/theme.ts');
  const tokens = read('foundation/tokens.ts');
  const previewText = read('components/PreviewText.tsx');
  const patterns = read('components/AppPatterns.tsx');
  const cards = read('components/Cards.tsx');
  const records = read('components/Records.tsx');
  const surface = read('components/PreviewSurface.tsx');

  it('retains approved semantic resting surfaces in both themes', () => {
    for (const value of [
      "canvas: '#F7F9F8'", "surface: '#FFFFFF'", "surfaceEntry: '#FFFFFF'",
      "surfaceNeutral: '#F3F4F4'", "canvas: '#101214'", "surface: '#151719'",
      "surfaceEntry: '#151719'", "surfaceNeutral: '#1D2123'", "surfaceRaised: '#191C1F'",
    ]) expect(theme).toContain(value);
    expect(theme).not.toContain("surfaceNeutral: '#0F1113'");
    expect(surface).toContain('backgroundColor: theme.colors.surfaceEntry');
    expect(surface).toContain('backgroundColor: theme.colors.surfaceRaised');
  });

  it('separates neutral, accent and semantic inset responsibilities', () => {
    expect(patterns).toContain("tone === 'semantic' && color");
    expect(patterns).toContain("tone === 'accent'");
    expect(patterns).toContain('theme.accent.surface');
    expect(patterns).toContain('theme.colors.surfaceNeutral');
  });

  it('uses shared line heights for all text roles', () => {
    for (const [role, height] of Object.entries({
      caption: 17, detail: 19, body: 22, label: 19,
      section: 23, title: 28, hero: 34,
    })) {
      expect(tokens).toContain(`    ${role}: ${height},`);
      expect(previewText).toContain(`lineHeight: previewTypography.lineHeight.${role}`);
    }
  });

  it('migrates shared section, preferences and both record-row paths', () => {
    expect(cards).toContain('sectionTitle: { flexShrink: 1 }');
    expect(cards).not.toContain('fontSize: 17');
    expect(cards).not.toContain('styles.subtitle');
    expect(patterns).not.toContain('styles.preferenceText');
    expect(records).toContain('<PreviewText variant="detail" tone="muted" numberOfLines={1}>{detail}</PreviewText>');
    expect(records).not.toContain('styles.rowTitle');
    expect(records).not.toContain('styles.rowDetail');
  });
});
