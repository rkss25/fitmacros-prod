// SCREEN TYPOGRAPHY GOVERNANCE LAYER

import { TYPOGRAPHY_ROLE_ALIASES, TYPOGRAPHY_ROLE_GROUPS, getCanonicalTypographyRole } from './typography.js';

export const SCREEN_TYPES = {
  CONTENT: 'content',
  PRODUCT: 'product',
};

const expandRoles = (roles) =>
  Object.freeze(
    Array.from(
      new Set(
        roles.flatMap((role) => [
          role,
          ...Object.entries(TYPOGRAPHY_ROLE_ALIASES)
            .filter(([, canonicalRole]) => canonicalRole === getCanonicalTypographyRole(role))
            .map(([alias]) => alias),
        ])
      )
    )
  );

export const SCREEN_ROLE_GROUP_ALLOWLIST = Object.freeze({
  content: Object.freeze(['content', 'sharedText', 'controls']),
  product: Object.freeze(['sharedText', 'controls', 'product', 'utility']),
});

export const SCREEN_ROLE_ALLOWLIST = Object.freeze({
  content: expandRoles([
    ...TYPOGRAPHY_ROLE_GROUPS.content,
    'sectionTitle',
    'sectionDescription',
    'body',
    'cardTitle',
    'cardBody',
    'controlMuted',
  ]),
  product: expandRoles([
    'sectionLabel',
    'sectionTitle',
    'sectionDescription',
    'rowTitle',
    'rowMeta',
    'miniCardLabel',
    'miniCardBody',
    'metricPrimary',
    'metricSecondary',
    'compactCardDescription',
    'optionButton',
    'badge',
  ]),
});

export const SCREEN_FILE_TYPE_MAP = {
  'src/features/dashboard/DashboardScreen.jsx': SCREEN_TYPES.PRODUCT,
  'src/features/history/HistoryScreen.jsx': SCREEN_TYPES.PRODUCT,
  'src/features/quick-log/QuickLogScreen.jsx': SCREEN_TYPES.PRODUCT,
  'src/features/insights/InsightsScreen.jsx': SCREEN_TYPES.PRODUCT,
  'src/features/templates/FoodLibraryScreen.jsx': SCREEN_TYPES.PRODUCT,

  'src/features/account/DeleteAccountScreen.jsx': SCREEN_TYPES.CONTENT,
  'src/features/legal/PrivacyScreen.jsx': SCREEN_TYPES.CONTENT,
  'src/features/legal/TermsScreen.jsx': SCREEN_TYPES.CONTENT,
  'src/features/public/AboutScreen.jsx': SCREEN_TYPES.CONTENT,
  'src/features/public/ArticleDetailScreen.jsx': SCREEN_TYPES.CONTENT,
  'src/features/public/ArticlesScreen.jsx': SCREEN_TYPES.CONTENT,
  'src/features/public/FeaturesScreen.jsx': SCREEN_TYPES.CONTENT,
  'src/features/public/InfoPageScreen.jsx': SCREEN_TYPES.CONTENT,
  'src/features/public/LandingScreen.jsx': SCREEN_TYPES.CONTENT,
  'src/features/public/MethodologyScreen.jsx': SCREEN_TYPES.CONTENT,
  'src/features/public/PricingScreen.jsx': SCREEN_TYPES.CONTENT,
  'src/features/public/RoadmapScreen.jsx': SCREEN_TYPES.CONTENT,
};

export function getScreenTypeForFile(filePath) {
  return SCREEN_FILE_TYPE_MAP[filePath] ?? null;
}

export function getAllowedRolesForFile(filePath) {
  const type = getScreenTypeForFile(filePath);
  return type ? SCREEN_ROLE_ALLOWLIST[type] ?? [] : [];
}
