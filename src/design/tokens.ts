export type ThemeMode = 'light' | 'dark';
export type AccentName = 'green' | 'blue' | 'pink' | 'breakfast' | 'lunch' | 'dinner';

export const macroColorTokens = {
  protein: '#00a4ff',
  carbs: '#00f77f',
  fat: '#ffed00',
  kcal: '#ff8c00',
} as const;

export const accentTokens = {
  green: {
    base: '#00e676',
    strong: '#00c853',
    contrast: '#06110a',
  },
  blue: {
    base: '#00c8ff',
    strong: '#00a4ff',
    contrast: '#061019',
  },
  pink: {
    base: '#ff5ad6',
    strong: '#f02abf',
    contrast: '#160011',
  },
  breakfast: {
    base: '#c084fc',
    strong: '#a855f7',
    contrast: '#16051f',
  },
  lunch: {
    base: '#00ced1',
    strong: '#00aeb0',
    contrast: '#041516',
  },
  dinner: {
    base: '#ff7a45',
    strong: '#f05a28',
    contrast: '#1b0802',
  },
} as const;

export const lightColorTokens = {
  systemBackground: '#f1f2f4',
  surface: '#f8f9fb',
  surfaceSubtle: '#eef0f3',
  surfaceStrong: '#e1e4e8',
  buttonBackground: '#e1e4e8',
  text: '#111827',
  textSecondary: '#27313d',
  textMuted: '#4b5563',
  textSoft: '#64748b',
  textDisabled: '#9ca3af',
  border: 'rgba(17, 24, 39, 0.16)',
  borderStrong: 'rgba(17, 24, 39, 0.22)',
  divider: 'rgba(17, 24, 39, 0.14)',
  premium: '#d79a16',
  premiumSoft: 'rgba(215, 154, 22, 0.16)',
  danger: '#ff0000',
  errorNeon: '#ff3b5c',
  errorContrast: '#ffffff',
  success: '#00c781',
  warning: '#ffb000',
  feedbackWarning: '#ffed00',
  progressTrack: '#e7ebef',
  rulerMark: '#98a2b3',
  overlayBackdrop: 'rgba(241, 242, 244, 0.62)',
} as const;

export const darkColorTokens = {
  systemBackground: '#151515',
  surface: '#1d1d1f',
  surfaceSubtle: '#19191b',
  surfaceStrong: '#151517',
  buttonBackground: '#2f2f32',
  text: '#f5f5f5',
  textSecondary: '#d7d7d9',
  textMuted: '#a8a8ad',
  textSoft: '#808087',
  textDisabled: '#71717a',
  border: 'rgba(255, 255, 255, 0.12)',
  borderStrong: 'rgba(255, 255, 255, 0.17)',
  divider: 'rgba(255, 255, 255, 0.10)',
  premium: '#ffd35a',
  premiumSoft: 'rgba(255, 211, 90, 0.18)',
  danger: '#ff4d5e',
  errorNeon: '#ff3b5c',
  errorContrast: '#ffffff',
  success: '#00f77f',
  warning: '#ffed00',
  feedbackWarning: '#ffed00',
  progressTrack: 'rgba(255, 255, 255, 0.13)',
  rulerMark: '#78787f',
  overlayBackdrop: 'rgba(21, 21, 21, 0.68)',
} as const;

export const spacingTokens = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  page: 24,
  card: 18,
  section: 18,
} as const;

/**
 * Semantic mobile layout roles for the authenticated native redesign.
 * Legacy spacingTokens values remain unchanged so older consumers do not
 * receive an app-wide visual rewrite before their screen phase migrates them.
 */
export const mobileLayoutTokens = {
  pageGutterCompact: 16,
  pageGutter: 18,
  pageGutterWide: 24,
  rowMinHeight: 48,
  rowMinHeightAbsolute: 44,
  rowPaddingX: 16,
  rowPaddingY: 12,
  sectionTransition: 20,
  groupGap: 12,
} as const;

export const radiusTokens = {
  xs: 4,
  sm: 6,
  md: 8,
  lg: 10,
  xl: 12,
  pill: 999,
  card: 10,
  row: 10,
} as const;

export const typographyTokens = {
  sizes: {
    micro: 11,
    caption: 12,
    rowDetail: 13,
    label: 14,
    body: 16,
    rowTitle: 16,
    titleSm: 16,
    titleMd: 18,
    navigationTitle: 18,
    titleLg: 20,
    screenHeading: 20,
    metric: 28,
    display: 32,
    tabLabel: 11,
  },
  weights: {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    extrabold: '800',
  },
  lineHeightMultipliers: {
    tight: 1.2,
    snug: 1.3,
    body: 1.45,
    relaxed: 1.55,
    loose: 1.7,
    heading: 1.15,
  },
  trackingEm: {
    tightest: -0.03,
    tight: -0.02,
    normal: 0,
    wide: 0.04,
    xwide: 0.06,
  },
} as const;

export const controlTokens = {
  minimumTouchTarget: 44,
  preferredRowTouchTarget: 48,
  inputHeight: 46,
  buttonHeights: {
    small: 32,
    normal: 36,
    medium: 44,
    large: 52,
    toast: 24,
  },
  buttonPaddingX: {
    small: 10,
    normal: 12,
    medium: 18,
    large: 18,
    toast: 9,
  },
} as const;

/**
 * These breakpoints codify the recurring approved legacy CSS thresholds.
 * They are migration tokens, not a new responsive redesign contract.
 */

export const iconTokens = {
  sizes: {
    small: 16,
    standard: 20,
    action: 22,
    navigation: 24,
  },
  strokeWidths: {
    regular: 2,
    strong: 2.25,
  },
} as const;

export const breakpointTokens = {
  compact: 420,
  mobile: 520,
  mobileWide: 640,
  tablet: 768,
  desktop: 900,
  wide: 1180,
  extraWide: 1500,
} as const;

export const motionTokens = {
  durationMs: {
    instant: 1,
    fast: 140,
    standard: 180,
    deliberate: 220,
    loadingPulse: 960,
  },
  distance: {
    screenTransition: 6,
    panel: 4,
    composerBottom: 18,
    composerCentered: 8,
    disclosure: 4,
  },
  scale: {
    panelEnter: 0.98,
    panelExit: 0.985,
    composerEnter: 0.985,
    composerExit: 0.992,
    controlPress: 1.06,
  },
  easing: {
    standard: [0.22, 1, 0.36, 1],
    soft: [0.16, 1, 0.3, 1],
    springSoft: [0.34, 1.56, 0.64, 1],
  },
} as const;

export const shadowIntentTokens = {
  light: {
    xs: { opacity: 0.04, radius: 2, offsetY: 1, elevation: 1 },
    sm: { opacity: 0.05, radius: 8, offsetY: 4, elevation: 2 },
    md: { opacity: 0.06, radius: 12, offsetY: 10, elevation: 4 },
    lg: { opacity: 0.08, radius: 17, offsetY: 16, elevation: 6 },
    floating: { opacity: 0.12, radius: 17, offsetY: 18, elevation: 8 },
  },
  dark: {
    xs: { opacity: 0.08, radius: 2, offsetY: 1, elevation: 1 },
    sm: { opacity: 0.14, radius: 9, offsetY: 8, elevation: 2 },
    md: { opacity: 0.22, radius: 12, offsetY: 10, elevation: 4 },
    lg: { opacity: 0.28, radius: 19, offsetY: 18, elevation: 6 },
    floating: { opacity: 0.32, radius: 20, offsetY: 22, elevation: 8 },
  },
} as const;

export function withAlpha(hex: string, alpha: number): string {
  const normalized = hex.replace('#', '');
  if (normalized.length !== 6) {
    return hex;
  }

  const red = Number.parseInt(normalized.slice(0, 2), 16);
  const green = Number.parseInt(normalized.slice(2, 4), 16);
  const blue = Number.parseInt(normalized.slice(4, 6), 16);
  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}

export function lineHeight(fontSize: number, multiplier: number): number {
  return Math.round(fontSize * multiplier * 10) / 10;
}
