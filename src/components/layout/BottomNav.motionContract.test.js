import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

const source = readFileSync(resolve(process.cwd(), 'src/components/layout/BottomNav.jsx'), 'utf8');
const css = readFileSync(resolve(process.cwd(), 'src/components/layout/BottomNav.module.css'), 'utf8');
const tokenCss = readFileSync(resolve(process.cwd(), 'src/styles/tokens.css'), 'utf8');

describe('bottom nav selected-state motion contract', () => {
  it('moves one shared active indicator instead of animating route transitions', () => {
    expect(tokenCss).toContain('--motion-duration-bottom-nav-selection: 240ms;');
    expect(tokenCss).toContain('--motion-scale-bottom-nav-active: 1.035;');
    expect(source).toContain('const visualActiveTab = primaryTabKeys.has(activeTab)');
    expect(source).toContain('const activeIndex = Math.max(0, appTabs.findIndex');
    expect(source).toContain('--bottom-nav-active-index');
    expect(source).toContain('--bottom-nav-item-count');
    expect(source).toContain('className={styles.activeIndicator}');
    expect(css).toContain('.activeIndicator');
    expect(css).toContain('var(--motion-duration-bottom-nav-selection');
    expect(css).toContain('var(--motion-easing-bottom-nav-selection');
    expect(css).toContain(".inner[data-selection-highlight-moving='true'] .activeIndicator");
    expect(css).toContain('backdrop-filter: none;');
    expect(css).toContain('backdrop-filter: blur(14px) saturate(1.16);');
    expect(css).toContain('@media (prefers-reduced-motion: reduce)');
  });
});
