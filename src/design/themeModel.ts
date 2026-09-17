import {
  accentTokens,
  darkColorTokens,
  lightColorTokens,
  macroColorTokens,
  shadowIntentTokens,
  withAlpha,
  type AccentName,
  type ThemeMode,
} from './tokens';

export type FitmacrosTheme = {
  mode: ThemeMode;
  accentName: AccentName;
  colors: (typeof lightColorTokens | typeof darkColorTokens) & {
    accent: string;
    accentStrong: string;
    accentContrast: string;
    accentSoft: string;
    macros: typeof macroColorTokens;
  };
  semantic: {
    canvas: string;
    groupSurface: string;
    raisedSurface: string;
    separator: string;
    pressedSurface: string;
    selectedSurface: string;
    dangerSurface: string;
    disabledSurface: string;
    disabledText: string;
    focusRing: string;
  };
  shadows: (typeof shadowIntentTokens)[ThemeMode];
};

export function createFitmacrosTheme(
  mode: ThemeMode = 'light',
  accentName: AccentName = 'green'
): FitmacrosTheme {
  const baseColors = mode === 'dark' ? darkColorTokens : lightColorTokens;
  const accent = accentTokens[accentName];

  return {
    mode,
    accentName,
    colors: {
      ...baseColors,
      accent: accent.base,
      accentStrong: accent.strong,
      accentContrast: accent.contrast,
      accentSoft: withAlpha(accent.base, 0.12),
      macros: macroColorTokens,
    },
    semantic: {
      canvas: baseColors.systemBackground,
      groupSurface: baseColors.surface,
      raisedSurface: baseColors.surface,
      separator: baseColors.divider,
      pressedSurface: baseColors.surfaceSubtle,
      selectedSurface: withAlpha(accent.base, mode === 'dark' ? 0.14 : 0.1),
      dangerSurface: withAlpha(baseColors.danger, mode === 'dark' ? 0.14 : 0.08),
      disabledSurface: baseColors.surfaceStrong,
      disabledText: baseColors.textDisabled,
      focusRing: accent.strong,
    },
    shadows: shadowIntentTokens[mode],
  };
}
