import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

const appShellSource = readFileSync(resolve(process.cwd(), 'src/components/layout/AppShell.jsx'), 'utf8');
const appShellCss = readFileSync(resolve(process.cwd(), 'src/components/layout/AppShell.module.css'), 'utf8');
const tokenCss = readFileSync(resolve(process.cwd(), 'src/styles/tokens.css'), 'utf8');
const rechartsAdapter = readFileSync(resolve(process.cwd(), 'src/lib/charts/rechartsAdapter.jsx'), 'utf8');
const navigationActions = readFileSync(resolve(process.cwd(), 'src/stores/uiStore.navigationActions.js'), 'utf8');
const uiStoreHelpers = readFileSync(resolve(process.cwd(), 'src/stores/uiStore.helpers.js'), 'utf8');
const uiStoreSelectors = readFileSync(resolve(process.cwd(), 'src/stores/uiStore.selectors.js'), 'utf8');
const wikiCssDocs = readFileSync(resolve(process.cwd(), 'src/features/wiki/wikiContent/cssAndUiSystem.js'), 'utf8');

describe('AppShell shared motion contract', () => {
  it('keeps app screen transitions token-driven and scoped below the top nav', () => {
    expect(tokenCss).toContain('--motion-duration-screen-transition: var(--motion-duration-standard);');
    expect(tokenCss).toContain('--motion-distance-screen-transition: 6px;');
    expect(tokenCss).toContain('--motion-duration-deliberate: 220ms;');
    expect(navigationActions).toContain("import { appTabs } from '../legacy-app/navigation';");
    expect(navigationActions).toContain('const TAB_TRANSITION_ORDER = appTabs.map((tab) => tab.key);');
    expect(navigationActions).toContain('function resolveActiveTabTransitionDirection(previousTab, nextTab)');
    expect(uiStoreHelpers).toContain("activeTabTransitionDirection: 'neutral'");
    expect(uiStoreSelectors).toContain('useActiveTabTransitionDirection');
    expect(appShellSource).toContain('useActiveTabTransitionDirection');
    expect(appShellSource).toContain('<TopNav />');
    expect(appShellSource).toContain('className={styles.screenTransition}');
    expect(appShellSource).toContain("const MoreOverlay = lazyWithPreload(() =>");
    expect(appShellSource).toContain('preloadMoreOverlaySafely');
    expect(appShellSource).toContain("import InitialScreenReadinessBoundary from './InitialScreenReadinessBoundary';");
    expect(appShellSource).toContain('externalLoading={activeScreenModulePending}');
    expect(appShellSource).toContain('usesReadinessBoundary ? null : <AppScreenSkeleton screen={skeletonScreen} />');
    expect(appShellSource).toContain('data-screen-transition-direction={screenTransitionDirection}');
    expect(appShellCss).toContain('animation: fmScreenTransitionIn var(--motion-duration-screen-transition, var(--motion-duration-standard)) var(--motion-easing-standard) both;');
    expect(appShellCss).toContain(".screenTransition[data-screen-transition-direction='forward']");
    expect(appShellCss).toContain(".screenTransition[data-screen-transition-direction='back']");
  });

  it('uses transform and opacity only with a real reduced-motion fallback', () => {
    expect(appShellCss).toContain('@keyframes fmScreenTransitionIn');
    expect(appShellCss).toContain('opacity: 0.88;');
    expect(appShellCss).toContain('transform: translate3d(var(--screen-transition-enter-x), 0, 0);');
    expect(appShellCss).toContain('@media (prefers-reduced-motion: reduce)');
    expect(appShellCss).toContain('animation: none;');
    expect(appShellCss).toContain('transform: none;');
    expect(appShellCss).not.toContain('left:');
    expect(appShellCss).not.toContain('margin-left');
  });

  it('keeps chart animations direct and does not gate tab navigation with suppression', () => {
    expect(rechartsAdapter).not.toContain('chartAnimationRuntime');
    expect(rechartsAdapter).not.toContain('isAnimationActive: false');
    expect(rechartsAdapter).toContain("import { Line } from 'recharts/es6/cartesian/Line.js';");
    expect(navigationActions).not.toContain('suppressChartAnimationsFor');
    expect(navigationActions).toContain('blurActiveElementSafely();');
    expect(appShellSource).not.toContain('suppressChartAnimationsFor');
  });

  it('documents the shared motion foundation in the admin Wiki content', () => {
    expect(wikiCssDocs).toContain("id: 'motion-system-foundation'");
    expect(wikiCssDocs).toContain('src/stores/uiStore.navigationActions.js');
    expect(wikiCssDocs).toContain('src/components/layout/AppShell.jsx');
    expect(wikiCssDocs).toContain('src/lib/charts/rechartsAdapter.jsx');
    expect(wikiCssDocs).toContain('Reduced Motion Contract');
  });
});
