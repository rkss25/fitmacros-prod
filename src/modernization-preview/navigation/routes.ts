import type { PreviewRoute } from '../state/types';
import type { PreviewSemanticIconName } from '../foundation/icons';

export type PreviewRouteDefinition = {
  route: PreviewRoute;
  label: string;
  description: string;
  icon: PreviewSemanticIconName;
  group: 'primary' | 'settings' | 'account' | 'support' | 'legal' | 'preview';
  keywords: string[];
};

export const PREVIEW_PRIMARY_ROUTES: ReadonlyArray<PreviewRouteDefinition> = [
  { route: 'home', label: 'Today', description: 'Today overview with Nutrients and Weight hero carousel', icon: 'home', group: 'primary', keywords: ['today', 'nutrients', 'weight'] },
  { route: 'history', label: 'History', description: 'History review and adjustment', icon: 'history', group: 'primary', keywords: ['history', 'adjustment', 'daily breakdown'] },
  { route: 'food', label: 'Food', description: 'Quick Log, Auto-Log and Manage', icon: 'add', group: 'primary', keywords: ['food', 'quick log', 'auto log', 'manage', 'templates'] },
  { route: 'insights', label: 'Insights', description: 'Insights and Simulator', icon: 'insights', group: 'primary', keywords: ['insights', 'simulator', 'trends', 'projection'] },
  { route: 'more', label: 'More', description: 'Profile, settings, help and account', icon: 'more', group: 'primary', keywords: ['more', 'settings', 'account'] },
];

export const PREVIEW_DEEP_ROUTES: ReadonlyArray<PreviewRouteDefinition> = [
  { route: 'profile', label: 'Profile', description: 'Profile, goals and onboarding information', icon: 'profile', group: 'account', keywords: ['name', 'profile', 'targets', 'onboarding'] },
  { route: 'premium', label: 'Go Premium', description: 'Trial, pricing and Premium capabilities', icon: 'premium', group: 'account', keywords: ['premium', 'trial', 'pricing'] },
  { route: 'subscription', label: 'Subscription', description: 'Plan and billing management', icon: 'subscription', group: 'account', keywords: ['subscription', 'billing', 'restore purchase'] },
  { route: 'notifications', label: 'Notifications', description: 'Notification preferences', icon: 'topNotifications', group: 'settings', keywords: ['notifications', 'alerts'] },
  { route: 'cookies', label: 'Cookie Preferences', description: 'Browser cookie preferences', icon: 'cookies', group: 'settings', keywords: ['cookies', 'privacy'] },
  { route: 'support', label: 'Support Center', description: 'Help and support resources', icon: 'support', group: 'support', keywords: ['support', 'help'] },
  { route: 'troubleshooting', label: 'Troubleshooting', description: 'Resolve common issues', icon: 'troubleshooting', group: 'support', keywords: ['troubleshoot', 'issues'] },
  { route: 'faq', label: 'FAQ', description: 'Frequently asked questions', icon: 'faq', group: 'support', keywords: ['faq', 'questions'] },
  { route: 'status', label: 'Status', description: 'Service status', icon: 'status', group: 'support', keywords: ['status', 'service'] },
  { route: 'contact', label: 'Contact', description: 'Contact fitmacros support', icon: 'contact', group: 'support', keywords: ['contact', 'email'] },
  { route: 'feedback', label: 'Send Feedback', description: 'Share product feedback', icon: 'feedback', group: 'support', keywords: ['feedback'] },
  { route: 'terms', label: 'Terms of Service', description: 'Terms of Service', icon: 'terms', group: 'legal', keywords: ['terms', 'legal'] },
  { route: 'privacy', label: 'Privacy Policy', description: 'Privacy Policy', icon: 'privacy', group: 'legal', keywords: ['privacy', 'legal'] },
  { route: 'delete-account', label: 'Delete Account', description: 'Account deletion flow', icon: 'account', group: 'account', keywords: ['delete', 'account'] },
  { route: 'preview-controls', label: 'Preview Review Controls', description: 'Fixture, theme and accent review controls', icon: 'settings', group: 'preview', keywords: ['preview', 'fixtures', 'theme', 'accent'] },
];

export const PREVIEW_SEARCH_INDEX: ReadonlyArray<PreviewRouteDefinition> = [
  ...PREVIEW_PRIMARY_ROUTES,
  ...PREVIEW_DEEP_ROUTES,
];

export const PREVIEW_PRIMARY_ROUTE_SET = new Set<PreviewRoute>(PREVIEW_PRIMARY_ROUTES.map((item) => item.route));

export function isPreviewPrimaryRoute(route: PreviewRoute) {
  return PREVIEW_PRIMARY_ROUTE_SET.has(route);
}

export function findPreviewRoute(route: PreviewRoute) {
  return PREVIEW_SEARCH_INDEX.find((item) => item.route === route);
}