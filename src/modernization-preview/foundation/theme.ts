import { Platform } from 'react-native';
import {
  previewAccentFamilies,
  previewElevation,
  previewMetricColors,
  previewMetricPresentation,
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
    forest: { foreground: '#8AD9BF', surface: 'rgba(138, 217, 191, 0.14)' },
    indigo: { foreground: '#AABBEA', surface: 'rgba(170, 187, 234, 0.14)' },
    burgundy: { foreground: '#E2A4B8', surface: 'rgba(226, 164, 184, 0.14)' },
  } as const;
  const accent = Object.freeze({
    ...accentFamily,
    // Preserve the locked family for fills while allowing contrast-safe dark-mode presentation.
    foreground: dark ? darkAccentPresentation[accentName].foreground : accentFamily.base,
    surface: dark ? darkAccentPresentation[accentName].surface : accentFamily.soft,
  });

  const metrics = previewMetricColors;
  const metricPresentation = dark
    ? Object.freeze({
        caloriesTrack: '#263B32',
        eatenSurface: '#18363C',
        burnedSurface: '#3A291E',
        proteinTrack: '#3A2928',
        carbsTrack: '#29334A',
        fatsTrack: '#403720',
      })
    : previewMetricPresentation;

  const colors = dark
    ? {
        canvas: '#111315',
        surface: '#1A1D20',
        surfaceHero: '#1A1D20',
        surfaceSection: '#1B1F22',
        surfaceEntry: '#272C31',
        surfaceSoft: '#202428',
        surfaceSecondary: '#262B30',
        surfaceNeutral: '#22262A',
        surfaceNeutralStrong: '#2A2F33',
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
        canvas: '#F7F9F8',
        surface: '#FBFCFB',
        surfaceHero: '#FFFFFF',
        surfaceSection: '#F4F7F5',
        surfaceEntry: '#FFFFFF',
        surfaceSoft: '#EEF3F0',
        surfaceSecondary: '#E9EFEC',
        surfaceNeutral: '#F3F4F4',
        surfaceNeutralStrong: '#E9ECEB',
        surfaceRaised: '#FFFFFF',
        text: '#202722',
        textMuted: '#5E6862',
        textSoft: '#87918C',
        border: '#E5EAE7',
        borderStrong: '#DCE3DF',
        divider: '#E9EEEB',
        neutralIcon: '#58655F',
        scrim: 'rgba(28, 32, 30, 0.26)',
      };

  return Object.freeze({
    mode,
    accentName,
    accent,
    colors,
    metrics,
    metricPresentation,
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