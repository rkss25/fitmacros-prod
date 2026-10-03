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
        caloriesTrack: '#1B2A22',
        eatenSurface: '#14272B',
        burnedSurface: '#2C1D13',
        proteinTrack: '#2B1D1D',
        carbsTrack: '#1D2436',
        fatsTrack: '#302816',
      })
    : previewMetricPresentation;

  const colors = dark
    ? {
        canvas: '#101214',
        surface: '#111315',
        surfaceHero: '#121416',
        surfaceSection: '#121416',
        surfaceEntry: '#151719',
        surfaceSoft: '#131517',
        surfaceSecondary: '#171A1C',
        surfaceNeutral: '#0F1113',
        surfaceNeutralStrong: '#0C0E10',
        surfaceRaised: '#191C1F',
        text: '#F2F4F2',
        textMuted: '#ADB3AF',
        textSoft: '#828985',
        border: '#1C2023',
        borderStrong: '#24292C',
        divider: '#191D20',
        neutralIcon: '#B9C0BB',
        scrim: 'rgba(0, 0, 0, 0.46)',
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
      authenticatedSurface: {
        boxShadow: dark
          ? '0px 4px 7px -5px rgba(0, 0, 0, 0.30)'
          : '0px 4px 8px -6px rgba(30, 67, 52, 0.24)',
      },
      subtle: { boxShadow: `0px 2px 8px rgba(0, 0, 0, ${dark ? 0.05 : 0.075})` },
      raised: { boxShadow: `0px 6px 16px rgba(0, 0, 0, ${dark ? 0.10 : 0.12})` },
    } : dark
      ? {
          authenticatedSurface: {
            shadowColor: '#000000',
            shadowOpacity: 0.07,
            shadowRadius: 4,
            shadowOffset: { width: 0, height: 3 },
            elevation: 1,
          },
          subtle: { ...previewElevation.subtle, shadowColor: '#000000', shadowOpacity: 0.06, shadowRadius: 7, elevation: 1 },
          raised: { ...previewElevation.raised, shadowColor: '#000000', shadowOpacity: 0.12, shadowRadius: 12, elevation: 2 },
        }
      : {
          authenticatedSurface: {
            shadowColor: '#1E4334',
            shadowOpacity: 0.04,
            shadowRadius: 4,
            shadowOffset: { width: 0, height: 3 },
            elevation: 1,
          },
          ...previewElevation,
        },
  });
}