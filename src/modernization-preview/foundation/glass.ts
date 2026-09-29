import { Platform } from 'react-native';

import type { PreviewResolvedThemeMode } from './tokens';

export type PreviewGlassDensity = 'soft' | 'medium' | 'strong';

const opacityByDensity = {
  dark: { soft: 0.54, medium: 0.64, strong: 0.74 },
  light: { soft: 0.48, medium: 0.60, strong: 0.72 },
} as const;

const blurByDensity = { soft: 18, medium: 22, strong: 26 } as const;

export function getPreviewGlassMaterial(mode: PreviewResolvedThemeMode, density: PreviewGlassDensity = 'medium') {
  const dark = mode === 'dark';
  const alpha = opacityByDensity[mode][density];
  const blur = blurByDensity[density];
  const surface = dark ? `rgba(18, 22, 27, ${alpha})` : `rgba(255, 255, 255, ${alpha})`;
  const border = dark ? 'rgba(255, 255, 255, 0.10)' : 'rgba(32, 42, 48, 0.08)';
  const divider = dark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(32, 42, 48, 0.07)';
  const highlight = dark ? 'rgba(255, 255, 255, 0.10)' : 'rgba(255, 255, 255, 0.78)';
  const shadow = dark ? 'rgba(0, 0, 0, 0.34)' : 'rgba(24, 31, 35, 0.15)';
  const webBackdrop = Platform.OS === 'web'
    ? ({ backdropFilter: `blur(${blur}px) saturate(118%)`, WebkitBackdropFilter: `blur(${blur}px) saturate(118%)` } as const)
    : undefined;
  const webRaised = Platform.OS === 'web'
    ? ({ boxShadow: `inset 0 1px 0 ${highlight}, inset 0 -1px 0 rgba(0,0,0,${dark ? 0.20 : 0.07}), 0 14px 34px ${shadow}` } as const)
    : undefined;

  return { surface, border, divider, highlight, shadow, webBackdrop, webRaised };
}
