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
    soft: '#E7F7F0',
    base: '#56AE8F',
    hover: '#489B80',
    pressed: '#3A876E',
  },
  indigo: {
    name: 'Indigo',
    soft: '#EDF1FC',
    base: '#7C91D2',
    hover: '#687FC0',
    pressed: '#586EAA',
  },
  burgundy: {
    name: 'Burgundy',
    soft: '#FAEBF0',
    base: '#C07088',
    hover: '#AA6078',
    pressed: '#935168',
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
  eaten: '#52B7C9',
  burned: '#EE7721',
  protein: '#ED7763',
  carbs: '#86A2EE',
  fats: '#F4BB41',
  food: '#60B57C',
});

export const previewAppearanceColors = Object.freeze({
  lightThemeIcon: '#F4BB41',
  darkThemeIcon: '#7C91D2',
});

export const previewMetricPresentation = Object.freeze({
  caloriesTrack: '#DDEBE5',
  eatenSurface: '#DFF4F7',
  burnedSurface: '#FCE7D3',
  proteinTrack: '#F3E0DC',
  carbsTrack: '#E2E8F5',
  fatsTrack: '#F1EAD9',
});

export const previewStatusColors = Object.freeze({
  light: {
    success: '#5DBE84',
    warning: '#A9752F',
    error: '#EA707A',
    info: '#607DB0',
  },
  dark: {
    success: '#75D39D',
    warning: '#E0AB64',
    error: '#F18B94',
    info: '#9EB5E0',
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

/** Semantic authenticated corner geometry; keep role ownership independent of screens. */
export const previewAuthenticatedSurfaceGeometry = Object.freeze({
  primaryRadius: 22,
  modalRadius: 24,
  fieldRadius: 14,
  insetRadius: 16,
  compactControlRadius: 12,
});

export const previewAuthenticatedSectionGeometry = Object.freeze({
  headerToContentGap: previewSpacing.sm,
  entryRowVerticalInset: 10,
});

export const previewScrollJumpGeometry = Object.freeze({
  visibleSize: 28,
  contentGap: previewSpacing.xs,
  navGap: previewSpacing.sm,
});

export const previewControlSizes = Object.freeze({
  minimumTouch: 44,
  preferredRow: 48,
  input: 46,
  buttonCompact: 32,
  buttonSmall: 36,
  carouselNavigation: 36,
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
    itemTitle: 16,
    modalTitle: 20,
    dialogTitle: 22,
    title: 24,
    hero: 30,
  },
  // Shared across Light and Dark. Keep text roles independent from colors.
  lineHeight: {
    caption: 17,
    detail: 19,
    body: 22,
    label: 19,
    section: 23,
    itemTitle: 20,
    modalTitle: 24,
    dialogTitle: 27,
    title: 28,
    hero: 34,
    tight: 18,
  },
  weight: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },
});

/** One resting fill per semantic neutral control role, independent of screen or theme. */
export const previewControlGeometry = Object.freeze({
  primaryTabHeight: 46,
  secondaryTabHeight: 38,
  dateRangeHeight: 44,
  filterPillHeight: 34,
});

export const previewControlTypography = Object.freeze({
  primaryTab: {
    fontSize: 13,
    lineHeight: 17,
    fontWeight: previewTypography.weight.semibold,
  },
  secondary: {
    fontSize: previewTypography.size.caption,
    lineHeight: 16,
    fontWeight: previewTypography.weight.semibold,
  },
});

/**
 * Canonical dense/display text styles for compact data, labels and numeric UI.
 * Semantic PreviewText variants remain the default for ordinary copy. These
 * presets cover legitimate condensed/chart contexts without screen-local type
 * scales or theme forks.
 */
export const previewTextPresets = Object.freeze({
  micro: { fontSize: 9.5, lineHeight: 12 },
  fine: { fontSize: 10.5, lineHeight: 14 },
  small: { fontSize: 11.5, lineHeight: 15 },
  caption: { fontSize: previewTypography.size.caption, lineHeight: previewTypography.lineHeight.caption },
  context: { fontSize: 12.5, lineHeight: 16 },
  control: { fontSize: 13, lineHeight: 17 },
  helper: { fontSize: 13.5, lineHeight: 18 },
  detail: { fontSize: previewTypography.size.detail, lineHeight: previewTypography.lineHeight.detail },
  ringValue: { fontSize: previewTypography.size.body, lineHeight: 18 },
  section: { fontSize: previewTypography.size.section, lineHeight: previewTypography.lineHeight.section },
  itemTitle: { fontSize: previewTypography.size.itemTitle, lineHeight: 21 },
  metricValue: { fontSize: 20, lineHeight: 23 },
  metricValueWide: { fontSize: 23, lineHeight: 26 },
  scoreValue: { fontSize: 32, lineHeight: 35 },
  display: { fontSize: previewTypography.size.hero, lineHeight: previewTypography.lineHeight.hero },
});

/** Shared placement for nutrition summaries inside existing modal compositions. */
export const previewModalPresentation = Object.freeze({
  nutritionSummary: { paddingHorizontal: 2, paddingVertical: previewSpacing.xs },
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
  bottomNavHeight: 66,
  bottomNavShrinkScale: 0.90,
  bottomNavBottomGap: 18,
  bottomNavContentGap: 14,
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
  tapPopScale: 1.08,
  tapPopGrow: 45,
  tapPopReturn: 120,
  iconButtonPopScale: 1.055,
  iconButtonPopGrow: 80,
  iconButtonPopReturn: 150,
  tileIconPopScale: 1.035,
  tileIconPopGrow: 80,
  tileIconPopReturn: 150,
  controlPressIn: 90,
  controlPressOut: 160,
  recordReveal: 200,
});