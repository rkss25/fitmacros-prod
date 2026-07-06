import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

const tokenCss = readFileSync(resolve(process.cwd(), 'src/styles/tokens.css'), 'utf8');
const rangeSource = readFileSync(resolve(process.cwd(), 'src/components/ui/RangeQuickFilterBar.jsx'), 'utf8');
const rangeCss = readFileSync(resolve(process.cwd(), 'src/components/ui/RangeQuickFilterBar.module.css'), 'utf8');
const searchSource = readFileSync(resolve(process.cwd(), 'src/components/ui/SearchFilterQuickAddHeader.jsx'), 'utf8');
const searchCss = readFileSync(resolve(process.cwd(), 'src/components/ui/SearchFilterQuickAddHeader.module.css'), 'utf8');

describe('quick filter selected-state contract', () => {
  it('restores direct accent selected states instead of moving glass highlights', () => {
    expect(tokenCss).toContain('--motion-duration-filter-selection: 220ms;');
    expect(rangeSource).not.toContain('useMovingSelectionHighlight');
    expect(searchSource).not.toContain('useMovingSelectionHighlight');
    expect(rangeCss).not.toContain('.selectionHighlight');
    expect(searchCss).not.toContain('.selectionHighlight');
    expect(rangeCss).toContain('background: var(--color-brand-accent);');
    expect(rangeCss).toContain('color: var(--color-brand-accent-contrast);');
    expect(searchCss).toContain('color: var(--color-brand-accent);');
    expect(searchSource).toContain('menuVariant="primary"');
    expect(rangeCss).toContain('@media (prefers-reduced-motion: reduce)');
    expect(searchCss).toContain('@media (prefers-reduced-motion: reduce)');
  });
});
