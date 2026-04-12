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

  'src/features/legal/PrivacyScreen.jsx': SCREEN_TYPES.CONTENT,
  'src/features/legal/TermsScreen.jsx': SCREEN_TYPES.CONTENT,
  'src/features/public/AboutScreen.jsx': SCREEN_TYPES.CONTENT,
  'src/features/public/ContactScreen.jsx': SCREEN_TYPES.CONTENT,
  'src/features/public/DeleteAccountScreen.jsx': SCREEN_TYPES.CONTENT,
  'src/features/public/FaqScreen.jsx': SCREEN_TYPES.CONTENT,
  'src/features/public/InfoPageScreen.jsx': SCREEN_TYPES.CONTENT,
  'src/features/public/StatusScreen.jsx': SCREEN_TYPES.CONTENT,
  'src/features/public/SupportCenterScreen.jsx': SCREEN_TYPES.CONTENT,
  'src/features/public/TroubleshootingScreen.jsx': SCREEN_TYPES.CONTENT,
};

export function getScreenTypeForFile(filePath) {
  return SCREEN_FILE_TYPE_MAP[filePath] ?? null;
}

export function getAllowedRolesForFile(filePath) {
  const type = getScreenTypeForFile(filePath);
  return type ? SCREEN_ROLE_ALLOWLIST[type] ?? [] : [];
}
