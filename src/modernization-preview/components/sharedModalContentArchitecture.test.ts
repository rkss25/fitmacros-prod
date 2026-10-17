import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(resolve(process.cwd(), 'src/modernization-preview', path), 'utf8');

describe('Phase 4 canonical modal and Food Details presentation', () => {
  const food = read('components/FoodModalContent.tsx');
  const shell = read('components/Overlays.tsx');
  const patterns = read('components/AppPatterns.tsx');
  const previewText = read('components/PreviewText.tsx');
  const tokens = read('foundation/tokens.ts');
  const geometry = read('foundation/modalGeometry.ts');
  const overlays = read('components/PreviewFoodOverlays.tsx');

  it('inherits a single modal shell and role-based title/confirmation typography', () => {
    expect(shell).toContain('<PreviewSurface');
    expect(shell).toContain('variant="floating"');
    expect(shell).toContain('borderRadius: previewAuthenticatedSurfaceGeometry.modalRadius');
    expect(shell).toContain("variant={compact ? 'modalTitle' : 'section'}");
    expect(shell).toContain('variant="dialogTitle"');
    expect(shell).not.toContain('styles.detailsPanel');
    expect(shell).not.toContain('styles.confirmationPanel');
    expect(shell).not.toContain('compactComposerTitle:');
    expect(shell).not.toContain('fontSize: 22, lineHeight: 27');
    for (const name of ['itemTitle', 'modalTitle', 'dialogTitle']) {
      expect(previewText).toContain(`${name}: { fontSize: previewTypography.size.${name}`);
      expect(tokens).toContain(`    ${name}: `);
    }
  });

  it('keeps the Details label at the shared inset top while the optional action floats separately', () => {
    expect(food).toContain('<InsetSurface style={styles.detailsPanel}>');
    expect(patterns).toContain('insetSurface: { borderRadius: previewAuthenticatedSurfaceGeometry.insetRadius');
    expect(food).toContain('detailsHeader: { minHeight: previewTypography.lineHeight.label');
    expect(food).toContain('detailsHeaderAction: { position:');
    expect(food).not.toContain('detailsPanel: { borderRadius:');
    expect(food).not.toContain('detailsHeader: { minHeight: 32');
  });

  it('uses measured text height and preserves bounded overflow interactions', () => {
    expect(geometry).toContain('export function resolvePreviewModalTextViewportHeights(');
    expect(food).toContain('const [contentHeight, setContentHeight] = useState(DETAILS_LINE_HEIGHT);');
    expect(food).toContain('collapsedHeight={collapsedHeight}');
    expect(food).toContain('expandedHeight={expandedHeight}');
    expect(food).toContain('setContentHeight((current)');
    expect(food).toContain('const DETAILS_COLLAPSED_LINES = 5;');
    expect(food).toContain('const DETAILS_EXPANDED_LINES = 8;');
    expect(food).toContain('hasScrollableOverflow(');
    expect(food).toContain('ScrollJumpButton');
    expect(food).toContain('scrollRef.current?.scrollToEnd({ animated: true })');
  });

  it('keeps current Food Details behavior on the existing shared modal and shared food data', () => {
    expect(overlays).toContain('<ModalComposerShell');
    expect(overlays).toContain('variant="details"');
    expect(overlays).toContain('<FoodNutritionBoxes nutrition={food} />');
    expect(overlays).toContain('<FoodDetailsPanel details={details} />');
    expect(overlays).toContain('buildFoodFullDetails({');
  });
});
