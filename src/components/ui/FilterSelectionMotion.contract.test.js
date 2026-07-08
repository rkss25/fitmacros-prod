import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

const tokenCss = readFileSync(resolve(process.cwd(), 'src/styles/tokens.css'), 'utf8');
const rangeSource = readFileSync(resolve(process.cwd(), 'src/components/ui/RangeQuickFilterBar.jsx'), 'utf8');
const rangeCss = readFileSync(resolve(process.cwd(), 'src/components/ui/RangeQuickFilterBar.module.css'), 'utf8');
const searchSource = readFileSync(resolve(process.cwd(), 'src/components/ui/SearchFilterQuickAddHeader.jsx'), 'utf8');
const searchCss = readFileSync(resolve(process.cwd(), 'src/components/ui/SearchFilterQuickAddHeader.module.css'), 'utf8');

describe('quick filter selected-state contract', () => {
  it('uses bottom-nav-style movement for range filters while inline filters stay text-accent only', () => {
    expect(tokenCss).toContain('--motion-duration-filter-selection: 220ms;');
    expect(rangeSource).not.toContain('useMovingSelectionHighlight');
    expect(searchSource).not.toContain('useMovingSelectionHighlight');
    expect(rangeSource).toContain('styles.selectionIndicator');
    expect(rangeSource).toContain('--range-quick-filter-active-index');
    expect(rangeSource).toContain('--range-quick-filter-count');
    expect(rangeCss).toContain('.selectionIndicator');
    expect(rangeCss).toContain('pointer-events: none;');
    expect(rangeCss).toContain('background: var(--color-brand-accent);');
    expect(rangeCss).toContain('var(--motion-duration-bottom-nav-selection');
    expect(rangeCss).toContain('var(--motion-easing-bottom-nav-selection');
    expect(rangeCss).not.toContain('backdrop-filter');
    expect(searchCss).not.toContain('.selectionIndicator');
    expect(searchCss).toContain('color: var(--color-brand-accent);');
    expect(searchSource).toContain('noPressEffect');
    expect(searchCss).not.toContain('transform var(--motion-duration-tap-feedback');
    expect(searchSource).toContain('menuVariant="primary"');
    expect(rangeCss).toContain('@media (prefers-reduced-motion: reduce)');
    expect(searchCss).toContain('@media (prefers-reduced-motion: reduce)');
  });
});
