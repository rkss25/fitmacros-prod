import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

const tokensCss = readFileSync(resolve(process.cwd(), 'src/styles/tokens.css'), 'utf8');
const bottomComposerSource = readFileSync(resolve(process.cwd(), 'src/components/ui/BottomComposer.jsx'), 'utf8');
const bottomComposerCss = readFileSync(resolve(process.cwd(), 'src/components/ui/BottomComposer.module.css'), 'utf8');
const wikiCssDocs = readFileSync(resolve(process.cwd(), 'src/features/wiki/wikiContent/cssAndUiSystem.js'), 'utf8');

describe('BottomComposer motion contract', () => {
  it('uses composer-specific motion tokens instead of menu-panel inline overrides', () => {
    expect(tokensCss).toContain('--motion-duration-composer-enter');
    expect(tokensCss).toContain('--motion-duration-composer-exit');
    expect(tokensCss).toContain('--motion-distance-composer-bottom');
    expect(tokensCss).toContain('--motion-distance-composer-centered');
    expect(tokensCss).toContain('--motion-scale-composer-enter');
    expect(tokensCss).toContain('--motion-scale-composer-exit');
    expect(bottomComposerSource).not.toContain('getMenuPanelMotionClassName');
    expect(bottomComposerSource).not.toContain('--fm-menu-panel');
    expect(bottomComposerSource).toContain('COMPOSER_EXIT_MS = 180');
    expect(bottomComposerSource).toContain('COMPOSER_MOBILE_INTERACTION_GUARD_MS = 240');
  });

  it('keeps composer motion restrained, transform/opacity-only, and reduced-motion safe', () => {
    expect(bottomComposerCss).toContain('composerSheetEnter');
    expect(bottomComposerCss).toContain('composerSheetExit');
    expect(bottomComposerCss).toContain('composerBackdropEnter');
    expect(bottomComposerCss).toContain('composerBackdropExit');
    expect(bottomComposerCss).toContain('var(--motion-duration-composer-enter');
    expect(bottomComposerCss).toContain('var(--motion-duration-composer-exit');
    expect(bottomComposerCss).toContain('var(--motion-easing-standard)');
    expect(bottomComposerCss).toContain('will-change: transform, opacity');
    expect(bottomComposerCss).toContain('@media (prefers-reduced-motion: reduce)');
    expect(bottomComposerCss).not.toMatch(/bounce|settle|rebound|spring|overshoot/i);
  });

  it('documents the composer motion ownership in the Wiki system article', () => {
    expect(wikiCssDocs).toContain('Composer Motion Contract');
    expect(wikiCssDocs).toContain('src/components/ui/BottomComposer.jsx');
    expect(wikiCssDocs).toContain('--motion-duration-composer-enter');
    expect(wikiCssDocs).toContain('--motion-distance-composer-bottom');
  });
});
