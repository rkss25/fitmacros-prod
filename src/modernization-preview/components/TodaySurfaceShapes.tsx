import Svg, {
  ClipPath,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';

import type { PreviewResolvedThemeMode } from '../foundation/tokens';

const HERO_PATH = 'M8 4 H34 C40 4 44 0 50 0 C56 0 60 4 66 4 H92 C96.4 4 100 7.6 100 12 V49 C100 52.9 96.9 56 93 56 H7 C3.1 56 0 52.9 0 49 V12 C0 7.6 3.6 4 8 4 Z';
const BOTTOM_NAV_PATH = 'M8 4 H30 C37 4 37 20 50 20 C63 20 63 4 70 4 H92 C96.4 4 100 7.6 100 12 V24 C100 27.3 97.3 30 94 30 H6 C2.7 30 0 27.3 0 24 V12 C0 7.6 3.6 4 8 4 Z';

export function HomeHeroSurface({ mode }: { mode: PreviewResolvedThemeMode }) {
  const dark = mode === 'dark';
  return (
    <Svg width="100%" height="100%" viewBox="0 0 100 56" preserveAspectRatio="none">
      <Defs>
        <ClipPath id="home-hero-clip"><Path d={HERO_PATH} /></ClipPath>
        <LinearGradient id="home-hero-base-light" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#FFFFFF" />
          <Stop offset="0.5" stopColor="#FBFFFC" />
          <Stop offset="1" stopColor="#F8FBFF" />
        </LinearGradient>
        <LinearGradient id="home-hero-base-dark" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#1F2426" />
          <Stop offset="0.55" stopColor="#1B2022" />
          <Stop offset="1" stopColor="#20262A" />
        </LinearGradient>
        <RadialGradient id="home-hero-mint" cx="0.12" cy="0.34" rx="0.72" ry="0.78">
          <Stop offset="0" stopColor={dark ? '#5AA47D' : '#BCEFCC'} stopOpacity={dark ? 0.19 : 0.42} />
          <Stop offset="1" stopColor={dark ? '#5AA47D' : '#BCEFCC'} stopOpacity="0" />
        </RadialGradient>
        <RadialGradient id="home-hero-blue" cx="0.92" cy="0.92" rx="0.78" ry="0.72">
          <Stop offset="0" stopColor={dark ? '#5D83A5' : '#C8E7FF'} stopOpacity={dark ? 0.16 : 0.42} />
          <Stop offset="1" stopColor={dark ? '#5D83A5' : '#C8E7FF'} stopOpacity="0" />
        </RadialGradient>
        <LinearGradient id="home-hero-sheen" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity={dark ? 0.07 : 0.72} />
          <Stop offset="0.48" stopColor="#FFFFFF" stopOpacity={dark ? 0.01 : 0.08} />
          <Stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </LinearGradient>
      </Defs>

      <Path d={HERO_PATH} fill={dark ? 'url(#home-hero-base-dark)' : 'url(#home-hero-base-light)'} />
      <G clipPath="url(#home-hero-clip)">
        <Rect x="0" y="0" width="100" height="56" fill="url(#home-hero-mint)" />
        <Rect x="0" y="0" width="100" height="56" fill="url(#home-hero-blue)" />
        <Ellipse cx="38" cy="8" rx="48" ry="16" fill="url(#home-hero-sheen)" />
        {!dark ? <Path d="M0 37 C16 44 31 42 45 34 C62 24 78 31 100 21 V56 H0 Z" fill="#DDF6EF" opacity="0.18" /> : null}
        {!dark ? <Path d="M0 48 C18 37 36 29 52 34 C73 41 87 34 100 29 V56 H0 Z" fill="#DDEEFF" opacity="0.20" /> : null}
      </G>
      <Path
        d={HERO_PATH}
        fill="none"
        stroke={dark ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.82)'}
        strokeWidth="0.45"
      />
    </Svg>
  );
}

export function BottomNavSurface({ mode }: { mode: PreviewResolvedThemeMode }) {
  const dark = mode === 'dark';
  return (
    <Svg width="100%" height="100%" viewBox="0 0 100 30" preserveAspectRatio="none">
      <Defs>
        <LinearGradient id="bottom-nav-light" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FFFFFF" />
          <Stop offset="0.58" stopColor="#FCFDFC" />
          <Stop offset="1" stopColor="#F4F7F5" />
        </LinearGradient>
        <LinearGradient id="bottom-nav-dark" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#343B42" />
          <Stop offset="0.55" stopColor="#2C3238" />
          <Stop offset="1" stopColor="#252A2F" />
        </LinearGradient>
      </Defs>
      <Path d={BOTTOM_NAV_PATH} fill={dark ? 'url(#bottom-nav-dark)' : 'url(#bottom-nav-light)'} />
      <Path
        d={BOTTOM_NAV_PATH}
        fill="none"
        stroke={dark ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.96)'}
        strokeWidth="0.55"
      />
    </Svg>
  );
}

export const lockedTodayShapeGeometry = Object.freeze({
  heroPath: HERO_PATH,
  bottomNavPath: BOTTOM_NAV_PATH,
});
