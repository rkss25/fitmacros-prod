import { useId } from 'react';
import Svg, {
  ClipPath,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';

import type { PreviewResolvedThemeMode } from '../foundation/tokens';

export function HomeHeroSurface({ mode }: { mode: PreviewResolvedThemeMode }) {
  const dark = mode === 'dark';
  const id = useId().replace(/:/g, '');
  const clipId = `home-hero-clip-${id}`;
  const baseLightId = `home-hero-base-light-${id}`;
  const baseDarkId = `home-hero-base-dark-${id}`;
  const mintId = `home-hero-mint-${id}`;
  const blueId = `home-hero-blue-${id}`;
  const sheenId = `home-hero-sheen-${id}`;

  return (
    <Svg width="100%" height="100%" viewBox="0 0 100 56" preserveAspectRatio="none">
      <Defs>
        <ClipPath id={clipId}><Rect x="0" y="0" width="100" height="56" rx="6" /></ClipPath>
        <LinearGradient id={baseLightId} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#FFFFFF" />
          <Stop offset="0.46" stopColor="#FBFFFC" />
          <Stop offset="1" stopColor="#F6FBFF" />
        </LinearGradient>
        <LinearGradient id={baseDarkId} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#202526" />
          <Stop offset="0.54" stopColor="#1B2022" />
          <Stop offset="1" stopColor="#20272A" />
        </LinearGradient>
        <RadialGradient id={mintId} cx="0.08" cy="0.22" rx="0.78" ry="0.88">
          <Stop offset="0" stopColor={dark ? '#5EAE8B' : '#B8F0CD'} stopOpacity={dark ? 0.22 : 0.50} />
          <Stop offset="1" stopColor={dark ? '#5EAE8B' : '#B8F0CD'} stopOpacity="0" />
        </RadialGradient>
        <RadialGradient id={blueId} cx="0.92" cy="0.88" rx="0.82" ry="0.78">
          <Stop offset="0" stopColor={dark ? '#5E88A9' : '#C5E8FF'} stopOpacity={dark ? 0.18 : 0.48} />
          <Stop offset="1" stopColor={dark ? '#5E88A9' : '#C5E8FF'} stopOpacity="0" />
        </RadialGradient>
        <LinearGradient id={sheenId} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity={dark ? 0.08 : 0.78} />
          <Stop offset="0.46" stopColor="#FFFFFF" stopOpacity={dark ? 0.015 : 0.10} />
          <Stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </LinearGradient>
      </Defs>

      <Rect x="0" y="0" width="100" height="56" rx="6" fill={dark ? `url(#${baseDarkId})` : `url(#${baseLightId})`} />
      <G clipPath={`url(#${clipId})`}>
        <Rect x="0" y="0" width="100" height="56" fill={`url(#${mintId})`} />
        <Rect x="0" y="0" width="100" height="56" fill={`url(#${blueId})`} />
        <Ellipse cx="34" cy="5" rx="52" ry="15" fill={`url(#${sheenId})`} />
        <Ellipse cx="18" cy="43" rx="35" ry="15" fill={dark ? '#5AA47D' : '#D4F4E5'} opacity={dark ? 0.055 : 0.24} />
        <Ellipse cx="82" cy="36" rx="38" ry="17" fill={dark ? '#5D83A5' : '#DCEEFF'} opacity={dark ? 0.05 : 0.23} />
        <Ellipse cx="52" cy="25" rx="46" ry="12" fill="#FFFFFF" opacity={dark ? 0.018 : 0.13} />
      </G>
      <Rect
        x="0.22"
        y="0.22"
        width="99.56"
        height="55.56"
        rx="5.8"
        fill="none"
        stroke={dark ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.86)'}
        strokeWidth="0.44"
      />
    </Svg>
  );
}

export function BottomNavSurface({ mode }: { mode: PreviewResolvedThemeMode }) {
  const dark = mode === 'dark';
  const id = useId().replace(/:/g, '');
  const clipId = `bottom-nav-clip-${id}`;
  const lightId = `bottom-nav-light-${id}`;
  const darkId = `bottom-nav-dark-${id}`;
  const mintId = `bottom-nav-soft-mint-${id}`;

  return (
    <Svg width="100%" height="100%" viewBox="0 0 100 30" preserveAspectRatio="none">
      <Defs>
        <ClipPath id={clipId}><Rect x="0" y="0" width="100" height="30" rx="15" /></ClipPath>
        <LinearGradient id={lightId} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FFFFFF" />
          <Stop offset="0.56" stopColor="#FDFEFD" />
          <Stop offset="1" stopColor="#F4F8F6" />
        </LinearGradient>
        <LinearGradient id={darkId} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#343C40" />
          <Stop offset="0.56" stopColor="#2D3438" />
          <Stop offset="1" stopColor="#252B2F" />
        </LinearGradient>
        <RadialGradient id={mintId} cx="0.20" cy="0.18" rx="0.78" ry="1">
          <Stop offset="0" stopColor={dark ? '#6A9A8C' : '#E5F3EE'} stopOpacity={dark ? 0.09 : 0.42} />
          <Stop offset="1" stopColor={dark ? '#6A9A8C' : '#E5F3EE'} stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Rect x="0" y="0" width="100" height="30" rx="15" fill={dark ? `url(#${darkId})` : `url(#${lightId})`} />
      <G clipPath={`url(#${clipId})`}>
        <Rect x="0" y="0" width="100" height="30" fill={`url(#${mintId})`} />
        <Ellipse cx="50" cy="0" rx="48" ry="8" fill="#FFFFFF" opacity={dark ? 0.045 : 0.28} />
      </G>
      <Rect
        x="0.20"
        y="0.20"
        width="99.60"
        height="29.60"
        rx="14.8"
        fill="none"
        stroke={dark ? 'rgba(255,255,255,0.11)' : 'rgba(255,255,255,0.96)'}
        strokeWidth="0.40"
      />
    </Svg>
  );
}

export const todaySurfaceGeometry = Object.freeze({
  heroRadius: 22,
  bottomNavRadius: 999,
});
