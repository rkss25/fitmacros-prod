export type Phase1IFeatureRequirement = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

export type AuthenticatedFeatureRoutePath =
  | '/onboarding'
  | '/today'
  | '/history'
  | '/quick-log'
  | '/meals'
  | '/insights'
  | '/projection-simulator'
  | '/profile'
  | '/premium'
  | '/notifications'
  | '/feedback'
  | '/install-app'
  | '/admin'
  | '/wiki';

export type AuthenticatedFeatureRouteDefinition = Readonly<{
  key: string;
  path: AuthenticatedFeatureRoutePath;
  title: string;
  description: string;
  requirement: Phase1IFeatureRequirement;
  webParityOwner: string;
}>;

export const AUTHENTICATED_FEATURE_ROUTE_DEFINITIONS = Object.freeze([
  {
    key: 'onboarding',
    path: '/onboarding',
    title: 'Set up your profile',
    description: 'Profile setup, body metrics, goals, activity level, recommendation review, target selection and onboarding completion.',
    requirement: 1,
    webParityOwner: 'src/features/profile/OnboardingFlowScreen.jsx',
  },
  {
    key: 'profile',
    path: '/profile',
    title: 'Profile',
    description: 'Profile identity, body metrics, targets, subscription summary and account actions.',
    requirement: 1,
    webParityOwner: 'src/features/profile/ProfileScreen.jsx',
  },
  {
    key: 'today',
    path: '/today',
    title: 'Today',
    description: 'Daily targets, nutrition totals, food logging, adjustments, guidance and recent actions.',
    requirement: 2,
    webParityOwner: 'src/features/dashboard/DashboardScreen.jsx',
  },
  {
    key: 'history',
    path: '/history',
    title: 'History',
    description: 'Historical ranges, daily summaries, historical targets, entries, adjustments and deletion flows.',
    requirement: 3,
    webParityOwner: 'src/features/history/HistoryScreen.jsx',
  },
  {
    key: 'quick-log',
    path: '/quick-log',
    title: 'Quick Log',
    description: 'Fast food entry, search, recent/favorite/template access, logging actions and assisted-entry launch points.',
    requirement: 4,
    webParityOwner: 'src/features/quick-log/QuickLogScreen.jsx',
  },
  {
    key: 'meals',
    path: '/meals',
    title: 'Meals',
    description: 'Meal and food templates, logging, favorites, premium limits, recurring auto-log setup and reconciliation controls.',
    requirement: 5,
    webParityOwner: 'src/features/templates/FoodLibraryScreen.jsx',
  },
  {
    key: 'insights',
    path: '/insights',
    title: 'Insights',
    description: 'Ranges, highlights, trends, adherence, consistency and Brain-backed guidance presentation.',
    requirement: 6,
    webParityOwner: 'src/features/insights/InsightsScreen.jsx',
  },
  {
    key: 'projection-simulator',
    path: '/projection-simulator',
    title: 'Projection Simulator',
    description: 'Target-aware scenario planning and projection analysis using the canonical Brain/domain boundaries.',
    requirement: 6,
    webParityOwner: 'src/features/projection/ProjectionSimulatorScreen.jsx',
  },
  {
    key: 'premium',
    path: '/premium',
    title: 'Premium',
    description: 'Premium plan presentation, entitlement-aware access state and the existing web billing UI.',
    requirement: 7,
    webParityOwner: 'src/features/premium/PremiumPlansScreen.jsx',
  },
  {
    key: 'notifications',
    path: '/notifications',
    title: 'Notifications',
    description: 'Current in-app notification preferences and notification management surface.',
    requirement: 8,
    webParityOwner: 'src/features/notifications/NotificationsScreen.jsx',
  },
  {
    key: 'feedback',
    path: '/feedback',
    title: 'Feedback',
    description: 'Authenticated feedback surface reached through the existing More/settings context flow.',
    requirement: 8,
    webParityOwner: 'src/features/public/InfoPageScreen.jsx',
  },
  {
    key: 'install-app',
    path: '/install-app',
    title: 'Install fitmacros',
    description: 'PWA installation help reached through the existing More/settings context flow.',
    requirement: 8,
    webParityOwner: 'src/features/more/PwaInstallHelpScreen.jsx',
  },
  {
    key: 'admin',
    path: '/admin',
    title: 'Admin',
    description: 'Existing authorization-aware administrative operations and testing utilities.',
    requirement: 10,
    webParityOwner: 'src/features/admin/AdminScreen.jsx',
  },
  {
    key: 'wiki',
    path: '/wiki',
    title: 'Wiki',
    description: 'fitmacros operational and product documentation available from the protected application.',
    requirement: 10,
    webParityOwner: 'src/features/wiki/FitmacrosWikiScreen.jsx',
  },
] as const satisfies readonly AuthenticatedFeatureRouteDefinition[]);

export const PHASE1I_REQUIREMENT_LABELS = Object.freeze({
  1: 'Onboarding + Profile fundamentals',
  2: 'Today / daily logging',
  3: 'History',
  4: 'Quick Log',
  5: 'Meals/templates + auto-log',
  6: 'Insights + Projection',
  7: 'Premium / billing UI',
  8: 'Notifications, More/settings, account lifecycle',
  9: 'Assisted entry/scanner web behavior',
  10: 'Admin + Wiki + remaining protected utilities',
} as const satisfies Readonly<Record<Phase1IFeatureRequirement, string>>);

export const PHASE1I_NON_ROUTE_SURFACES = Object.freeze([
  {
    key: 'more-settings',
    requirement: 8 as const,
    webParityOwner: 'src/features/more/MoreOverlay.jsx',
  },
  {
    key: 'account-lifecycle',
    requirement: 8 as const,
    webParityOwner: 'src/features/account/DeleteAccountScreen.jsx',
  },
  {
    key: 'assisted-entry-scanner',
    requirement: 9 as const,
    webParityOwner: 'src/features/assisted-entry/BarcodeScannerComposer.jsx',
  },
  {
    key: 'assisted-entry-meal-scanner',
    requirement: 9 as const,
    webParityOwner: 'src/features/assisted-entry/MealScannerComposer.jsx',
  },
] as const);

export function getAuthenticatedFeatureRouteDefinition(path: string): AuthenticatedFeatureRouteDefinition | null {
  return AUTHENTICATED_FEATURE_ROUTE_DEFINITIONS.find((route) => route.path === path) ?? null;
}
