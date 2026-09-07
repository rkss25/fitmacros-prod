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
    shadows: shadowIntentTokens[mode],
  };
}
