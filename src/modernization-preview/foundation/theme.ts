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

  const colors = dark
    ? {
        canvas: '#111315',
        surface: '#1A1D20',
        surfaceSoft: '#202428',
        surfaceSecondary: '#262B30',
        surfaceRaised: '#2B3035',
        text: '#F4F5F3',
        textMuted: '#B2B7B3',
        textSoft: '#8F9691',
        border: '#343A3F',
        divider: '#2C3236',
        neutralIcon: '#C0C5C1',
        scrim: 'rgba(0, 0, 0, 0.58)',
      }
    : {
        canvas: '#FCFDFB',
        surface: '#FFFFFF',
        surfaceSoft: '#F8FAF7',
        surfaceSecondary: '#F2F5F1',
        surfaceRaised: '#FFFFFF',
        text: '#202824',
        textMuted: '#66706A',
        textSoft: '#8A938E',
        border: '#E1E6E0',
        divider: '#EDF0EC',
        neutralIcon: '#5F6963',
        scrim: 'rgba(28, 34, 31, 0.30)',
      };

  return Object.freeze({
    mode,
    accentName,
    accent,
    colors,
    metrics: previewMetricColors,
    status: previewStatusColors[mode],
    shadows: dark
      ? {
          subtle: { ...previewElevation.subtle, shadowColor: '#000000', shadowOpacity: 0.22 },
          raised: { ...previewElevation.raised, shadowColor: '#000000', shadowOpacity: 0.34 },
        }
      : previewElevation,
  });
}
