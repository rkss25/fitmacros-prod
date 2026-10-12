import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(resolve(process.cwd(), path), 'utf8');

describe('shared food workspace controls section', () => {
  const workspace = read('src/modernization-preview/components/FoodWorkspace.tsx');

  it('groups exactly the tabs, shared search, and Quick Log methods in the canonical section surface', () => {
    const opening = workspace.indexOf('<PreviewSurface style={styles.foodControlSection}>');
    const ending = workspace.indexOf('</PreviewSurface>', opening);
    const section = workspace.slice(opening, ending);
    expect(opening).toBeGreaterThan(0);
    expect(ending).toBeGreaterThan(opening);
    expect(section).toContain('<SegmentedControl<PreviewFoodMode>');
    expect(section).toContain('borderless');
    expect(section).toContain('<SearchField');
    expect(section).toContain('{quickActions}');
    expect(section).not.toContain('<QuickFilterRow');
    expect(workspace.indexOf('{primaryFilter && primaryOptions')).toBeGreaterThan(ending);
    expect(workspace).toContain('foodControlSection:');
  });

  it('reuses the same shared action tiles with an opt-in contrasting surface', () => {
    const buttons = read('src/modernization-preview/components/Button.tsx');
    const screen = read('src/modernization-preview/screens/PreviewFoodScreen.tsx');
    expect(workspace).toContain('<ActionTileButton');
    expect(workspace).toContain('strongSurface');
    expect(buttons).toContain('strongSurface = false');
    expect(buttons).toContain('strongSurface ? theme.colors.surfaceNeutralStrong : theme.colors.surfaceNeutral');
    expect(screen).toContain('<QuickLogMethodGrid actions={[');
    for (const key of ["key: 'photo'", "key: 'barcode'", "key: 'voice'", "key: 'manual'"]) {
      expect(screen).toContain(key);
    }
  });
});
