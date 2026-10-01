export type PreviewThemeMode = 'system' | 'light' | 'dark';
export type PreviewResolvedThemeMode = 'light' | 'dark';
export type PreviewAccentName = 'forest' | 'indigo' | 'burgundy';

export const previewPublicPalette = Object.freeze({
  paper: '#FCFCF9',
  ink: '#163B30',
  forest: '#174D3E',
  forestDeep: '#103D30',
  surfaceSoft: '#F0F2E9',
  surfaceSecondary: '#EDF1E9',
  textMuted: '#576B62',
  border: '#D8E0D7',
  lime: '#D8F176',
  peach: '#F1C3A5',
});

export const previewAccentFamilies = Object.freeze({
  forest: {
    name: 'Forest',
    soft: '#DBECE5',
    base: '#3F7565',
    hover: '#2F5E51',
    pressed: '#23483E',
  },
  indigo: {
    name: 'Indigo',
    soft: '#E3E8F3',
    base: '#596B9A',
    hover: '#495A83',
    pressed: '#3F4D73',
  },
  burgundy: {
    name: 'Burgundy',
    soft: '#F2E4E9',
    base: '#8D5262',
    hover: '#7A4654',
    pressed: '#633945',
  },
} satisfies Record<PreviewAccentName, {
  name: string;
  soft: string;
  base: string;
  hover: string;
  pressed: string;
}>);

export const previewMetricColors = Object.freeze({
  // Sampled from the approved Today mockup and locked for Preview presentation.
  calories: '#60B57C',
  eaten: '#41925E',
  burned: '#EE7721',
  protein: '#ED7763',
  carbs: '#86A2EE',
  fats: '#F4BB41',
  food: '#41925E',
});

export const previewMetricPresentation = Object.freeze({
  caloriesTrack: '#DDEBE5',
  eatenSurface: '#E0F2E4',
  burnedSurface: '#FCE7D3',
  proteinTrack: '#F3E0DC',
  carbsTrack: '#E2E8F5',
  fatsTrack: '#F1EAD9',
});

export const previewStatusColors = Object.freeze({
  light: {
    success: '#2F7257',
    warning: '#9A6A2F',
    error: '#A9565C',
    info: '#566F9B',
  },
  dark: {
    success: '#75B797',
    warning: '#D6A05D',
    error: '#DD8B90',
    info: '#91A7D1',
  },
});

export const previewSpacing = Object.freeze({
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
  page: 16,
  tabletPage: 24,
});

export const previewRadii = Object.freeze({
  xs: 4,
  sm: 6,
  md: 8,
  lg: 10,
  xl: 12,
  card: 18,
  pill: 999,
});

export const previewControlSizes = Object.freeze({
  minimumTouch: 44,
  preferredRow: 48,
  input: 46,
  buttonCompact: 32,
  buttonSmall: 36,
  buttonNormal: 44,
  buttonLarge: 52,
  iconSmall: 16,
  iconStandard: 20,
  iconAction: 22,
  iconNavigation: 24,
});

export const previewTypography = Object.freeze({
  size: {
    caption: 12,
    detail: 14,
    body: 15,
    button: 15,
    label: 14,
    section: 18,
    title: 24,
    hero: 30,
  },
  lineHeight: {
    tight: 18,
    body: 22,
    title: 28,
    hero: 34,
  },
  weight: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },
});

export const previewElevation = Object.freeze({
  subtle: {
    shadowColor: '#0B2119',
    shadowOpacity: 0.075,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  raised: {
    shadowColor: '#0B2119',
    shadowOpacity: 0.12,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 8 },
    elevation: 5,
  },
});

export const previewLayout = Object.freeze({
  authenticatedMaxWidth: 960,
  authenticatedGutterCompact: 16,
  authenticatedGutterWide: 24,
  authenticatedGutterBreakpoint: 720,
  bottomNavMaxWidth: 620,
  bottomNavHeight: 76,
  bottomNavBottomGap: 12,
  bottomNavContentGap: 20,
  topNavHeight: 58,
});

export const previewHeroGeometry = Object.freeze({
  breakpoint: 720,
  compactHeight: 300,
  wideHeight: 380,
});

export const previewHomeHeroGeometry = Object.freeze({
  breakpoint: 720,
  compactHeight: 286,
  wideHeight: 320,
});

export const previewModalGeometry = Object.freeze({
  normalMaxHeightRatio: 0.84,
  minimumHeight: 180,
});

export const previewMotion = Object.freeze({
  // Selection movement is nearly immediate; longer timings are reserved for modal/data communication.
  selection: 70,
  fast: 90,
  standard: 140,
  deliberate: 180,
});