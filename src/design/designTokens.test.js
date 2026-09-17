import { describe, expect, it } from 'vitest';

import {
  accentTokens,
  breakpointTokens,
  controlTokens,
  darkColorTokens,
  lightColorTokens,
  macroColorTokens,
  mobileLayoutTokens,
  iconTokens,
  motionTokens,
  radiusTokens,
  spacingTokens,
  typographyTokens,
  withAlpha,
} from './tokens';
import { createFitmacrosTheme } from './themeModel';

describe('universal design tokens', () => {
  it('preserves the approved macro color semantics', () => {
    expect(macroColorTokens).toEqual({
      protein: '#00a4ff',
      carbs: '#00f77f',
      fat: '#ffed00',
      kcal: '#ff8c00',
    });
  });

  it('preserves the approved light/dark surface and text roles', () => {
    expect(lightColorTokens.systemBackground).toBe('#f1f2f4');
    expect(lightColorTokens.surface).toBe('#f8f9fb');
    expect(lightColorTokens.text).toBe('#111827');
    expect(darkColorTokens.systemBackground).toBe('#151515');
    expect(darkColorTokens.surface).toBe('#1d1d1f');
    expect(darkColorTokens.text).toBe('#f5f5f5');
  });

  it('preserves the approved green accent and alternative accent roles', () => {
    expect(accentTokens.green).toEqual({
      base: '#00e676',
      strong: '#00c853',
      contrast: '#06110a',
    });
    expect(accentTokens.blue.strong).toBe('#00a4ff');
    expect(accentTokens.dinner.base).toBe('#ff7a45');
  });

  it('exposes the required universal token families', () => {
    expect(spacingTokens.lg).toBe(16);
    expect(radiusTokens.card).toBe(10);
    expect(typographyTokens.sizes.body).toBe(16);
    expect(controlTokens.inputHeight).toBe(46);
    expect(controlTokens.minimumTouchTarget).toBe(44);
    expect(controlTokens.preferredRowTouchTarget).toBe(48);
    expect(mobileLayoutTokens.pageGutterCompact).toBe(16);
    expect(mobileLayoutTokens.pageGutter).toBe(18);
    expect(mobileLayoutTokens.pageGutterWide).toBe(24);
    expect(iconTokens.sizes.navigation).toBe(24);
    expect(motionTokens.durationMs.standard).toBe(180);
    expect(breakpointTokens.mobileWide).toBe(640);
    expect(breakpointTokens.tablet).toBe(768);
  });

  it('builds theme roles without changing macro or accent values', () => {
    const theme = createFitmacrosTheme('dark', 'green');
    expect(theme.colors.text).toBe('#f5f5f5');
    expect(theme.colors.accent).toBe('#00e676');
    expect(theme.colors.accentSoft).toBe('rgba(0, 230, 118, 0.12)');
    expect(theme.colors.macros).toBe(macroColorTokens);
    expect(theme.semantic.canvas).toBe(darkColorTokens.systemBackground);
    expect(theme.semantic.groupSurface).toBe(darkColorTokens.surface);
    expect(theme.semantic.separator).toBe(darkColorTokens.divider);
    expect(theme.semantic.focusRing).toBe(accentTokens.green.strong);
    expect(withAlpha('#00e676', 0.12)).toBe('rgba(0, 230, 118, 0.12)');
  });
});
