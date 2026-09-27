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
        canvas: '#111916',
        surface: '#17221E',
        surfaceSoft: '#1C2924',
        surfaceSecondary: '#21302A',
        surfaceRaised: '#25362F',
        text: '#F2F5F0',
        textMuted: '#AAB8B1',
        textSoft: '#87988F',
        border: '#31423A',
        divider: '#293830',
        neutralIcon: '#B5C1BA',
        scrim: 'rgba(3, 12, 9, 0.64)',
      }
    : {
        canvas: previewPublicPalette.paper,
        surface: '#FFFFFF',
        surfaceSoft: previewPublicPalette.surfaceSoft,
        surfaceSecondary: previewPublicPalette.surfaceSecondary,
        surfaceRaised: '#FFFFFF',
        text: previewPublicPalette.ink,
        textMuted: previewPublicPalette.textMuted,
        textSoft: '#74867D',
        border: previewPublicPalette.border,
        divider: '#E5EAE3',
        neutralIcon: '#56655E',
        scrim: 'rgba(22, 59, 48, 0.34)',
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
