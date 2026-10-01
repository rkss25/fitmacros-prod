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
        canvas: '#17191B',
        surface: '#191B1D',
        surfaceHero: '#1A1C1E',
        surfaceSection: '#1A1C1E',
        surfaceEntry: '#1E2123',
        surfaceSoft: '#1C1F21',
        surfaceSecondary: '#202326',
        surfaceNeutral: '#1B1E20',
        surfaceNeutralStrong: '#202326',
        surfaceRaised: '#222527',
        text: '#F4F5F3',
        textMuted: '#B5BAB6',
        textSoft: '#919692',
        border: '#272B2E',
        borderStrong: '#2E3336',
        divider: '#24282B',
        neutralIcon: '#C3C8C4',
        scrim: 'rgba(0, 0, 0, 0.52)',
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
      subtle: { boxShadow: `0px 3px 10px rgba(0, 0, 0, ${dark ? 0.08 : 0.075})` },
      raised: { boxShadow: `0px 7px 18px rgba(0, 0, 0, ${dark ? 0.14 : 0.12})` },
    } : dark
      ? {
          subtle: { ...previewElevation.subtle, shadowColor: '#000000', shadowOpacity: 0.10, shadowRadius: 8, elevation: 1 },
          raised: { ...previewElevation.raised, shadowColor: '#000000', shadowOpacity: 0.16, shadowRadius: 14, elevation: 3 },
        }
      : previewElevation,
  });
}