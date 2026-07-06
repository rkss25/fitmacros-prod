import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

const tokenCss = readFileSync(resolve(process.cwd(), 'src/styles/tokens.css'), 'utf8');
const rangeCss = readFileSync(resolve(process.cwd(), 'src/components/ui/RangeQuickFilterBar.module.css'), 'utf8');
const searchCss = readFileSync(resolve(process.cwd(), 'src/components/ui/SearchFilterQuickAddHeader.module.css'), 'utf8');

describe('quick filter selected-state motion contract', () => {
  it('keeps quick filter active-state motion token-driven and reduced-motion safe', () => {
    expect(tokenCss).toContain('--motion-duration-filter-selection: var(--motion-duration-standard);');
    expect(tokenCss).toContain('--motion-scale-filter-selection: 0.94;');
    expect(tokenCss).toContain('--motion-easing-filter-selection: var(--motion-easing-soft);');
    expect(rangeCss).toContain('.filterButton::before');
    expect(rangeCss).toContain('var(--motion-duration-filter-selection');
    expect(rangeCss).toContain('var(--motion-scale-filter-selection');
    expect(rangeCss).toContain('@media (prefers-reduced-motion: reduce)');
    expect(searchCss).toContain('.filterButton::after');
    expect(searchCss).toContain('scaleX(1)');
    expect(searchCss).toContain('@media (prefers-reduced-motion: reduce)');
  });
});
