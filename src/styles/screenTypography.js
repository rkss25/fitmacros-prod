// SCREEN TYPOGRAPHY GOVERNANCE LAYER

export const SCREEN_TYPES = {
  CONTENT: 'content',
  PRODUCT: 'product',
};

export const SCREEN_ROLE_ALLOWLIST = {
  content: [
    'pageLabel',
    'pageEyebrow',
    'pageTitle',
    'pageDescription',
    'sectionTitle',
    'sectionDescription',
    'paragraph',
    'body',
    'bodyLongForm',
    'cardTitle',
    'cardBody',
    'controlMuted',
  ],
  product: [
    'sectionLabel',
    'rowTitle',
    'rowMeta',
    'miniCardLabel',
    'miniCardBody',
    'metricPrimary',
    'metricSecondary',
    'compactCardDescription',
    'optionButton',
  ],
};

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
