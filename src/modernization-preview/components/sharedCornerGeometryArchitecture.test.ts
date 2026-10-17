import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(resolve(process.cwd(), 'src/modernization-preview', path), 'utf8');

describe('shared authenticated corner geometry', () => {
  const tokens = read('foundation/tokens.ts');
  const form = read('components/FormControl.tsx');
  const overlays = read('components/Overlays.tsx');
  const theme = read('foundation/theme.ts');
  const controls = read('components/Controls.tsx');
  const datePicker = read('components/DatePickerLauncher.tsx');
  const records = read('components/Records.tsx');
  const foodModal = read('components/FoodModalContent.tsx');

  it('defines semantic geometry alongside the approved existing section and inset shapes', () => {
    for (const token of [
      'primaryRadius: 22',
      'modalRadius: 24',
      'fieldRadius: 14',
      'insetRadius: 16',
      'compactControlRadius: 12',
    ]) expect(tokens).toContain(token);
  });

  it('uses the same input radius for its visual field and real SVG label-notch outline', () => {
    expect(form).toContain('const radius = previewAuthenticatedSurfaceGeometry.fieldRadius;');
    expect(form).toContain('fieldSize.width > 2 * previewAuthenticatedSurfaceGeometry.fieldRadius');
    expect(form).toContain('borderRadius: previewAuthenticatedSurfaceGeometry.fieldRadius');
    expect(form).toContain('notchedOutlinePath');
    expect(form).toContain('onFocusChange={setFocused}');
  });

  it('uses role-specific modal and compact popover radii without changing surface ownership', () => {
    expect(overlays).toContain('borderRadius: previewAuthenticatedSurfaceGeometry.modalRadius');
    expect(overlays).toContain('composerPanel: {');
    expect(overlays).toContain('borderRadius: previewAuthenticatedSurfaceGeometry.modalRadius');
    expect(overlays).not.toContain('styles.detailsPanel');
    expect(overlays).not.toContain('styles.confirmationPanel');
    expect(overlays).toContain('borderRadius: previewAuthenticatedSurfaceGeometry.compactControlRadius');
    expect(overlays).toContain('<PreviewSurface');
    expect(overlays).toContain('<PreviewFocusScrollView');
    const surface = read('components/PreviewSurface.tsx');
    expect(surface).toContain('previewAuthenticatedSurfaceGeometry.primaryRadius');
    expect(foodModal).toContain('<InsetSurface style={styles.detailsPanel}>');
    expect(foodModal).not.toContain('detailsPanel: { borderRadius:');
    const patterns = read('components/AppPatterns.tsx');
    expect(patterns).toContain('insetSurface: { borderRadius: previewAuthenticatedSurfaceGeometry.insetRadius');
  });

  it('keeps authenticated neutral surface roles minimal and consistently consumed', () => {
    expect(theme).not.toContain('surfaceSection:');
    expect(theme).not.toContain('surfaceSoft:');
    for (const source of [controls, datePicker, records]) {
      expect(source).not.toContain('theme.colors.surfaceSoft');
    }
    expect(controls).toContain('theme.colors.surfaceNeutral');
    expect(datePicker).toContain('theme.colors.surfaceNeutral');
    expect(records).toContain('theme.colors.surfaceNeutral');
  });

  it('keeps tabs/pills rounded while using a shared selection-card radius', () => {
    const controls = read('components/Controls.tsx');
    expect(controls).toContain('segmentedIndicator:');
    expect(controls).toContain('borderRadius: previewRadii.pill');
    expect(controls).toContain('selectionCard: { borderRadius: previewRadii.card');
  });
});
