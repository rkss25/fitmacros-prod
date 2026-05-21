const freezeStyleMap = (map) =>
  Object.freeze(
    Object.fromEntries(
      Object.entries(map).map(([key, value]) => [key, Object.freeze(value)])
    )
  );

export const fontWeightTokens = Object.freeze({
  regular: 'var(--font-weight-regular)',
  medium: 'var(--font-weight-medium)',
  semibold: 'var(--font-weight-semibold)',
  bold: 'var(--font-weight-bold)',
  extrabold: 'var(--font-weight-extrabold)',
});

export const textColorTokens = Object.freeze({
  primary: 'var(--text-primary)',
  secondary: 'var(--text-secondary)',
  muted: 'var(--text-muted-ui)',
  soft: 'var(--text-soft-ui)',
  disabled: 'var(--text-disabled)',
  accent: 'var(--text-accent)',
  onAccent: 'var(--text-on-accent)',
  danger: 'var(--danger)',
  success: 'var(--success)',
  pageLabel: 'var(--type-color-page-label)',
  pageTitle: 'var(--type-color-page-title)',
  pageDescription: 'var(--type-color-page-description)',
  cardTitle: 'var(--type-color-card-title)',
  cardBody: 'var(--type-color-card-body)',
  miniCardLabel: 'var(--type-color-mini-card-label)',
  miniCardBody: 'var(--type-color-mini-card-body)',
  listPrimary: 'var(--type-color-list-primary)',
  listSecondary: 'var(--type-color-list-secondary)',
});

export const typographyRoles = freezeStyleMap({
  pageLabel: {
    fontSize: 'var(--type-size-caption)',
    fontWeight: 'var(--font-weight-bold)',
    lineHeight: 'var(--line-height-tight)',
    letterSpacing: 'var(--tracking-wide)',
    textTransform: 'uppercase',
    color: 'var(--type-color-page-label)',
  },
  pageEyebrow: {
    fontSize: 'var(--type-size-caption)',
    fontWeight: 'var(--font-weight-bold)',
    lineHeight: 'var(--line-height-tight)',
    letterSpacing: 'var(--tracking-wide)',
    textTransform: 'uppercase',
    color: 'var(--type-color-page-label)',
  },
  sectionLabel: {
    fontSize: 'var(--type-size-caption)',
    fontWeight: 'var(--type-weight-eyebrow)',
    lineHeight: 'var(--line-height-tight)',
    letterSpacing: 'var(--tracking-wide)',
    textTransform: 'uppercase',
    color: 'var(--type-color-eyebrow)',
  },
  paragraph: {
    fontSize: 'var(--type-size-body)',
    fontWeight: 'var(--type-weight-body)',
    lineHeight: 'var(--line-height-relaxed)',
    color: 'var(--type-color-body)',
  },
  metricPrimary: {
    fontSize: 'var(--type-size-metric)',
    fontWeight: 'var(--font-weight-bold)',
    lineHeight: 'var(--line-height-heading)',
    letterSpacing: 'var(--tracking-tightest)',
    color: 'var(--type-color-title)',
  },
  metricSecondary: {
    fontSize: 'var(--type-size-label)',
    fontWeight: 'var(--font-weight-medium)',
    lineHeight: 'var(--line-height-tight)',
    color: 'var(--type-color-list-secondary)',
  },
  eyebrow: {
    fontSize: 'var(--type-size-caption)',
    fontWeight: 'var(--type-weight-eyebrow)',
    lineHeight: 'var(--line-height-tight)',
    letterSpacing: 'var(--tracking-wide)',
    textTransform: 'uppercase',
    color: 'var(--type-color-eyebrow)',
  },
  helper: {
    fontSize: 'var(--type-size-caption)',
    fontWeight: 'var(--type-weight-helper)',
    lineHeight: 'var(--line-height-body)',
    color: 'var(--type-color-helper)',
  },
  helperSoft: {
    fontSize: 'var(--type-size-caption)',
    fontWeight: 'var(--type-weight-helper)',
    lineHeight: 'var(--line-height-body)',
    color: 'var(--text-soft-ui)',
  },
  body: {
    fontSize: 'var(--type-size-body)',
    fontWeight: 'var(--type-weight-body)',
    lineHeight: 'var(--line-height-body)',
    color: 'var(--type-color-body)',
  },
  bodyStrong: {
    fontSize: 'var(--type-size-body-strong)',
    fontWeight: 'var(--type-weight-body-strong)',
    lineHeight: 'var(--line-height-snug)',
    color: 'var(--type-color-title)',
  },
  pageDescription: {
    fontSize: 'var(--type-size-page-description)',
    fontWeight: 'var(--type-weight-body)',
    lineHeight: 'var(--line-height-loose)',
    color: 'var(--type-color-page-description)',
  },
  bodyLongForm: {
    fontSize: 'var(--type-size-body)',
    fontWeight: 'var(--type-weight-body)',
    lineHeight: 'var(--line-height-loose)',
    color: 'var(--type-color-body)',
  },
  cardBody: {
    fontSize: 'var(--type-size-body)',
    fontWeight: 'var(--type-weight-body)',
    lineHeight: 'var(--line-height-loose)',
    color: 'var(--type-color-card-body)',
  },
  control: {
    fontSize: 'var(--type-size-label)',
    fontWeight: 'var(--type-weight-control)',
    lineHeight: 'var(--line-height-tight)',
    color: 'var(--type-color-control)',
  },
  controlMuted: {
    fontSize: 'var(--type-size-label)',
    fontWeight: 'var(--type-weight-control)',
    lineHeight: 'var(--line-height-tight)',
    color: 'var(--type-color-control-muted)',
  },
  button: {
    fontSize: 'var(--type-size-label)',
    fontWeight: 'var(--type-weight-button)',
    lineHeight: 'var(--line-height-tight)',
    color: 'var(--type-color-button)',
  },
  buttonStrong: {
    fontSize: 'var(--type-size-label)',
    fontWeight: 'var(--font-weight-bold)',
    lineHeight: 'var(--line-height-tight)',
    letterSpacing: 'var(--tracking-tight)',
    color: 'var(--type-color-button)',
  },
  buttonMuted: {
    fontSize: 'var(--type-size-label)',
    fontWeight: 'var(--type-weight-button)',
    lineHeight: 'var(--line-height-tight)',
    color: 'var(--type-color-button-muted)',
  },
  tab: {
    fontSize: 'var(--type-size-label)',
    fontWeight: 'var(--type-weight-tab)',
    lineHeight: 'var(--line-height-tight)',
    color: 'var(--type-color-tab)',
  },
  optionButton: {
    fontSize: 'var(--type-size-label)',
    fontWeight: 'var(--font-weight-regular)',
    lineHeight: 'var(--line-height-tight)',
    color: 'var(--type-color-option-button)',
  },
  tabHelper: {
    fontSize: 'var(--type-size-caption)',
    fontWeight: 'var(--type-weight-helper)',
    lineHeight: 'var(--line-height-tight)',
    color: 'var(--type-color-helper)',
  },
  sectionTitle: {
    fontSize: 'var(--type-size-title-sm)',
    fontWeight: 'var(--type-weight-section-title)',
    lineHeight: 'var(--line-height-snug)',
    color: 'var(--type-color-title)',
  },
  cardTitle: {
    fontSize: 'var(--type-size-title-sm)',
    fontWeight: 'var(--font-weight-bold)',
    lineHeight: 'var(--line-height-snug)',
    color: 'var(--type-color-card-title)',
  },
  pageTitle: {
    fontSize: 'var(--type-size-page-title)',
    fontWeight: 'var(--font-weight-bold)',
    lineHeight: 'var(--line-height-heading)',
    letterSpacing: 'var(--tracking-tight)',
    color: 'var(--type-color-page-title)',
  },
  brand: {
    fontSize: 'clamp(1rem, 3vw, var(--type-size-title-lg))',
    fontWeight: 'var(--font-weight-semibold)',
    lineHeight: 1,
    letterSpacing: 'var(--tracking-tight)',
    textTransform: 'lowercase',
    color: 'var(--type-color-title)',
  },
  sectionDescription: {
    fontSize: 'var(--type-size-body)',
    fontWeight: 'var(--type-weight-body)',
    lineHeight: 'var(--line-height-body)',
    color: 'var(--type-color-description)',
  },
  statLabel: {
    fontSize: 'var(--type-size-caption)',
    fontWeight: 'var(--type-weight-eyebrow)',
    lineHeight: 'var(--line-height-tight)',
    letterSpacing: 'var(--tracking-wide)',
    textTransform: 'uppercase',
    color: 'var(--type-color-eyebrow)',
  },
  statValue: {
    fontSize: 'var(--type-size-body-strong)',
    fontWeight: 'var(--type-weight-stat-value)',
    lineHeight: 'var(--line-height-snug)',
    color: 'var(--type-color-title)',
  },
  mainDropdownLabel: {
    fontSize: 'var(--type-size-caption)',
    fontWeight: 'var(--type-weight-eyebrow)',
    lineHeight: 'var(--line-height-tight)',
    letterSpacing: 'var(--tracking-wide)',
    textTransform: 'uppercase',
    color: 'var(--type-color-eyebrow)',
  },
  rowTitle: {
    fontSize: 'var(--type-size-label)',
    fontWeight: 'var(--font-weight-regular)',
    lineHeight: 'var(--line-height-tight)',
    color: 'var(--type-color-list-primary)',
  },
  rowMeta: {
    fontSize: 'var(--type-size-caption)',
    fontWeight: 'var(--type-weight-helper)',
    lineHeight: 'var(--line-height-tight)',
    color: 'var(--type-color-list-secondary)',
  },
  miniCardLabel: {
    fontSize: 'var(--type-size-caption)',
    fontWeight: 'var(--type-weight-eyebrow)',
    lineHeight: 'var(--line-height-tight)',
    letterSpacing: 'var(--tracking-wide)',
    textTransform: 'uppercase',
    color: 'var(--type-color-mini-card-label)',
  },
  miniCardBody: {
    fontSize: 'var(--type-size-label)',
    fontWeight: 'var(--font-weight-medium)',
    lineHeight: 'var(--line-height-tight)',
    color: 'var(--type-color-mini-card-body)',
  },
  compactCardDescription: {
    fontSize: 'var(--type-size-label)',
    fontWeight: 'var(--type-weight-body)',
    lineHeight: 'var(--line-height-body)',
    color: 'var(--type-color-card-body)',
  },
  metricValue: {
    fontSize: 'var(--type-size-metric)',
    fontWeight: 'var(--font-weight-bold)',
    lineHeight: 'var(--line-height-heading)',
    letterSpacing: 'var(--tracking-tightest)',
    color: 'var(--type-color-title)',
  },
  badge: {
    fontSize: 'var(--type-size-caption)',
    fontWeight: 'var(--font-weight-extrabold)',
    lineHeight: 'var(--line-height-tight)',
    letterSpacing: 'var(--tracking-wide)',
    textTransform: 'uppercase',
    color: 'var(--type-color-eyebrow)',
  },
  badgeCompact: {
    fontSize: 'var(--type-size-caption)',
    fontWeight: 'var(--font-weight-bold)',
    lineHeight: 'var(--line-height-tight)',
    letterSpacing: 'var(--tracking-xwide)',
    textTransform: 'uppercase',
    color: 'var(--type-color-eyebrow)',
  },
  legalNote: {
    fontSize: 'var(--type-size-caption)',
    fontWeight: 'var(--type-weight-helper)',
    lineHeight: 'var(--line-height-relaxed)',
    color: 'var(--type-color-helper)',
  },
});

export const TYPOGRAPHY_ROLE_GROUPS = Object.freeze({
  content: Object.freeze([
    'pageLabel',
    'pageTitle',
    'pageDescription',
    'sectionTitle',
    'sectionDescription',
    'bodyLongForm',
    'cardTitle',
    'cardBody',
  ]),
  product: Object.freeze([
    'sectionLabel',
    'rowTitle',
    'rowMeta',
    'miniCardLabel',
    'miniCardBody',
    'metricPrimary',
    'metricSecondary',
    'compactCardDescription',
  ]),
  shared: Object.freeze([
    'body',
    'bodyStrong',
    'helper',
    'helperSoft',
    'control',
    'controlMuted',
    'button',
    'buttonStrong',
    'buttonMuted',
    'tab',
    'badge',
    'legalNote',
  ]),
});

export const TYPOGRAPHY_ROLE_ALIASES = Object.freeze({
  pageEyebrow: 'pageLabel',
  paragraph: 'bodyLongForm',
  eyebrow: 'sectionLabel',
  mainDropdownLabel: 'sectionLabel',
  metricValue: 'metricPrimary',
  statValue: 'metricPrimary',
  badgeCompact: 'badge',
  displayCompact: 'brand',
});

export function getCanonicalTypographyRole(roleName = 'body') {
  return TYPOGRAPHY_ROLE_ALIASES[roleName] ?? roleName;
}

export const typography = freezeStyleMap({
  ...typographyRoles,
  ...Object.fromEntries(
    Object.entries(TYPOGRAPHY_ROLE_ALIASES).map(([alias, canonical]) => [
      alias,
      typographyRoles[canonical],
    ])
  ),
});

export function getTypographyRole(roleName = 'body') {
  return typography[getCanonicalTypographyRole(roleName)] ?? typography.body;
}

export function createTextStyle(roleName = 'body', overrides = {}) {
  return {
    ...getTypographyRole(roleName),
    ...overrides,
  };
}
