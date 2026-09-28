import { Platform } from 'react-native';
import {
  previewAccentFamilies,
  previewElevation,
  previewMetricColors,
  previewPublicPalette,
  previewStatusColors,
  type PreviewAccentName,
  type PreviewResolvedThemeMode,
} from './tokens';

export type PreviewTheme = ReturnType<typeof createPreviewTheme>;

export function createPreviewTheme(mode: PreviewResolvedThemeMode, accentName: PreviewAccentName) {
  const accentFamily = previewAccentFamilies[accentName];
  const dark = mode === 'dark';
  const darkAccentPresentation = {
    forest: { foreground: '#78AD9E', surface: 'rgba(120, 173, 158, 0.16)' },
    indigo: { foreground: '#8C9DC8', surface: 'rgba(140, 157, 200, 0.16)' },
    burgundy: { foreground: '#C48B9C', surface: 'rgba(196, 139, 156, 0.16)' },
  } as const;
  const accent = Object.freeze({
    ...accentFamily,
    // Preserve the locked family for fills while allowing contrast-safe dark-mode presentation.
    foreground: dark ? darkAccentPresentation[accentName].foreground : accentFamily.base,
    surface: dark ? darkAccentPresentation[accentName].surface : accentFamily.soft,
  });

  // Keep the locked semantic hues as the foundation, while giving Light appearance
  // slightly stronger presentation values so charts/rings/icons do not look washed out.
  const metrics = dark ? previewMetricColors : Object.freeze({
    calories: '#C8713E',
    eaten: '#C8713E',
    burned: '#C8713E',
    protein: '#B96064',
    carbs: '#78914E',
    fats: '#85627E',
  });

  const colors = dark
    ? {
        canvas: '#111315',
        surface: '#1A1D20',
        surfaceHero: '#1A1D20',
        surfaceSection: '#1B1F22',
        surfaceEntry: '#202428',
        surfaceSoft: '#202428',
        surfaceSecondary: '#262B30',
        surfaceRaised: '#2B3035',
        text: '#F4F5F3',
        textMuted: '#B2B7B3',
        textSoft: '#8F9691',
        border: '#343A3F',
        borderStrong: '#434A4F',
        divider: '#2C3236',
        neutralIcon: '#C0C5C1',
        scrim: 'rgba(0, 0, 0, 0.58)',
      }
    : {
        canvas: '#F7F7F5',
        surface: '#FFFFFF',
        surfaceHero: '#FFFFFF',
        surfaceSection: '#FBFBF9',
        surfaceEntry: '#F7F7F4',
        surfaceSoft: '#F4F4F1',
        surfaceSecondary: '#EFEFEB',
        surfaceRaised: '#FFFFFF',
        text: '#202722',
        textMuted: '#5E6862',
        textSoft: '#858C87',
        border: '#D9DEDA',
        borderStrong: '#C8CEC9',
        divider: '#E6E9E6',
        neutralIcon: '#55605A',
        scrim: 'rgba(28, 32, 30, 0.30)',
      };

  return Object.freeze({
    mode,
    accentName,
    accent,
    colors,
    metrics,
    status: previewStatusColors[mode],
    shadows: Platform.OS === 'web' ? {
      subtle: { boxShadow: `0px 4px 12px rgba(11, 33, 25, ${dark ? 0.22 : 0.075})` },
      raised: { boxShadow: `0px 8px 22px rgba(11, 33, 25, ${dark ? 0.34 : 0.12})` },
    } : dark
      ? {
          subtle: { ...previewElevation.subtle, shadowColor: '#000000', shadowOpacity: 0.22 },
          raised: { ...previewElevation.raised, shadowColor: '#000000', shadowOpacity: 0.34 },
        }
      : previewElevation,
  });
}
