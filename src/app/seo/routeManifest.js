import { articleRegistry, getArticlePath } from '../../features/public/articles/articleRegistry.js';
import { methodologyContent } from '../../features/public/methodologyContent.js';

export const SITE_ORIGIN = 'https://fitmacros.app';
export const SITE_NAME = 'fitmacros';
const TITLE_SUFFIX = ' - fitmacros';
const DEFAULT_DESCRIPTION =
  'fitmacros is a macro and calorie tracking app built for clear daily logging, practical targets, and repeatable nutrition consistency.';
const BASELINE_PUBLIC_LAST_MODIFIED = '2026-08-05';

function normalizePath(pathname = '/') {
  if (!pathname || pathname === '/') {
    return '/';
  }

  const trimmed = String(pathname).trim();
  const withoutQuery = trimmed.split('?')[0].split('#')[0];
  const normalized = withoutQuery.replace(/\/+$/, '');

  return normalized.startsWith('/') ? normalized || '/' : `/${normalized}`;
}

function getCanonicalUrl(pathname = '/') {
  const normalizedPath = normalizePath(pathname);
  return `${SITE_ORIGIN}${normalizedPath}`;
}

function normalizeTitle(title = '') {
  const trimmed = String(title || '').trim();

  if (!trimmed) {
    return SITE_NAME;
  }

  if (trimmed.toLowerCase() === SITE_NAME) {
    return SITE_NAME;
  }

  if (trimmed.toLowerCase().endsWith(TITLE_SUFFIX.toLowerCase())) {
    return trimmed;
  }

  return `${trimmed}${TITLE_SUFFIX}`;
}

function createPublicRoute({
  path,
  title,
  description,
  changefreq,
  priority,
  publicScreen = null,
  article = null,
  lastModified = BASELINE_PUBLIC_LAST_MODIFIED,
}) {
  const normalizedPath = normalizePath(path);

  return {
    path: normalizedPath,
    kind: 'public',
    routeRole: 'canonical',
    indexable: true,
    allowInRobots: true,
    includeInSitemap: true,
    title: normalizeTitle(title),
    description: description || DEFAULT_DESCRIPTION,
    canonicalPath: normalizedPath,
    canonicalUrl: getCanonicalUrl(normalizedPath),
    robots: 'index, follow',
    xRobotsTag: '',
    changefreq,
    priority,
    publicScreen,
    article,
    lastModified,
    social: null,
  };
}

function createUtilityRoute({
  path,
  title,
  description,
  publicScreen = null,
  routeRole = 'utility',
  robots = 'noindex, follow',
  xRobotsTag = 'noindex, follow',
}) {
  const normalizedPath = normalizePath(path);

  return {
    path: normalizedPath,
    kind: 'public',
    routeRole,
    indexable: false,
    allowInRobots: false,
    includeInSitemap: false,
    title: normalizeTitle(title),
    description: description || DEFAULT_DESCRIPTION,
    canonicalPath: normalizedPath,
    canonicalUrl: getCanonicalUrl(normalizedPath),
    robots,
    xRobotsTag,
    publicScreen,
    social: null,
  };
}

const articleSeoRoutes = articleRegistry.map((article) => createPublicRoute({
  path: getArticlePath(article.slug),
  title: article.title,
  description: article.excerpt,
  changefreq: 'monthly',
  priority: '0.7',
  publicScreen: `article:${article.slug}`,
  article,
  lastModified: article.updatedAt,
}));

function createProtectedRoute({ path, title, appTab = null }) {
  const normalizedPath = normalizePath(path);

  return {
    path: normalizedPath,
    kind: 'protected',
    routeRole: 'protected',
    indexable: false,
    allowInRobots: false,
    includeInSitemap: false,
    title: normalizeTitle(`${title} app`),
    description: DEFAULT_DESCRIPTION,
    canonicalPath: '',
    canonicalUrl: '',
    robots: 'noindex, nofollow, noarchive',
    xRobotsTag: 'noindex, nofollow, noarchive',
    appTab,
    social: null,
  };
}

export const seoRouteManifest = [
  createPublicRoute({
    path: '/',
    title: 'Macro and calorie tracking built for consistency',
    description:
      'Track calories and macros with a cleaner daily workflow, practical targets, reusable meals, and insights that keep consistency easier to maintain.',
    changefreq: 'weekly',
    priority: '1.0',
  }),
  createPublicRoute({
    path: '/features',
    title: 'Macro tracking features for faster daily use',
    description:
      'Explore the fitmacros feature set for cleaner macro tracking, quicker logging, repeatable meals, readable insights, and premium planning tools.',
    changefreq: 'weekly',
    priority: '0.9',
    publicScreen: 'features',
  }),
  createPublicRoute({
    path: '/pricing',
    title: 'Simple pricing for a macro tracker',
    description:
      'Compare the free and premium fitmacros experience, including macro tracking, history, templates, insights, and premium planning tools.',
    changefreq: 'weekly',
    priority: '0.8',
    publicScreen: 'pricing',
  }),
  createPublicRoute({
    path: '/about',
    title: 'About',
    description:
      'Learn what fitmacros is built for, how the product approaches quality, and why the experience stays focused on repeatable daily tracking.',
    changefreq: 'monthly',
    priority: '0.7',
    publicScreen: 'about',
    lastModified: '2026-08-24',
  }),
  createPublicRoute({
    path: '/methodology',
    title: 'Methodology',
    description:
      'See how fitmacros separates estimates from evidence, respects active targets, evaluates logging reliability and historical context, and guards observed TDEE guidance.',
    changefreq: 'monthly',
    priority: '0.7',
    publicScreen: 'methodology',
    lastModified: methodologyContent.updatedAt,
  }),
  createPublicRoute({
    path: '/contact',
    title: 'Contact',
    description:
      'Reach fitmacros for support, product questions, partnership discussions, and account-related concerns through the right channel.',
    changefreq: 'monthly',
    priority: '0.7',
    publicScreen: 'contact',
  }),
  createPublicRoute({
    path: '/support',
    title: 'Support Center',
    description:
      'Start with the fitmacros Support Center for billing help, troubleshooting, account issues, product questions, and follow-up guidance.',
    changefreq: 'weekly',
    priority: '0.7',
    publicScreen: 'support',
  }),
  createPublicRoute({
    path: '/articles',
    title: 'Articles',
    description:
      'Explore 16 practical fitmacros guides organized around targets and metabolism, execution and adherence, meals and macros, and planning and trends.',
    changefreq: 'weekly',
    priority: '0.8',
    publicScreen: 'articles',
    lastModified: '2026-08-24',
  }),
  ...articleSeoRoutes,
  createPublicRoute({
    path: '/roadmap',
    title: 'Roadmap',
    description:
      'See what fitmacros has shipped, what is in active development, and what is planned — an honest view of where the product is going.',
    changefreq: 'monthly',
    priority: '0.7',
    publicScreen: 'roadmap',
  }),
  createPublicRoute({
    path: '/careers',
    title: 'Careers',
    description:
      'See how fitmacros thinks about product, operations, and future team growth as the platform moves toward launch-ready execution.',
    changefreq: 'monthly',
    priority: '0.5',
    publicScreen: 'careers',
  }),
  createPublicRoute({
    path: '/terms',
    title: 'Terms of Service',
    description:
      'Review the terms that apply when you use fitmacros, including acceptable use, subscriptions, service availability, and account responsibilities.',
    changefreq: 'yearly',
    priority: '0.4',
    publicScreen: 'terms',
  }),
  createPublicRoute({
    path: '/privacy',
    title: 'Privacy Policy',
    description:
      'Read how fitmacros handles account information, usage records, browser storage, diagnostics, billing-related data, and support requests.',
    changefreq: 'yearly',
    priority: '0.4',
    publicScreen: 'privacy',
  }),
  createPublicRoute({
    path: '/cookies',
    title: 'Cookies',
    description:
      'Understand how fitmacros uses browser storage, operational cookies, and related technologies to support product continuity and preferences.',
    changefreq: 'yearly',
    priority: '0.4',
    publicScreen: 'cookies',
  }),
  createUtilityRoute({
    path: '/login',
    title: 'Sign in',
    description:
      'Sign in to fitmacros to continue tracking calories, logging meals, reviewing history, and staying aligned with your targets.',
    publicScreen: 'login',
    routeRole: 'resolver',
  }),
  createUtilityRoute({
    path: '/faq',
    title: 'Frequently Asked Questions',
    description:
      'Read practical answers to common fitmacros questions around setup, usage, billing, and support-related workflows.',
    publicScreen: 'faq',
  }),
  createUtilityRoute({
    path: '/troubleshooting',
    title: 'Troubleshooting',
    description:
      'Use the fitmacros troubleshooting page for first-step guidance when something looks stuck, delayed, or out of sync.',
    publicScreen: 'troubleshooting',
  }),
  createUtilityRoute({
    path: '/status',
    title: 'Service Status',
    description:
      'Check fitmacros service status for broad product-health guidance and high-level incident awareness.',
    publicScreen: 'status',
  }),
  createUtilityRoute({
    path: '/delete-account',
    title: 'Account Deletion',
    description:
      'Review fitmacros account deletion guidance, request expectations, and what to check before asking for deletion.',
    publicScreen: 'delete-account',
    robots: 'noindex, nofollow, noarchive',
    xRobotsTag: 'noindex, nofollow, noarchive',
  }),
  createProtectedRoute({ path: '/today', title: 'Today', appTab: 'dashboard' }),
  createProtectedRoute({ path: '/history', title: 'History', appTab: 'history' }),
  createProtectedRoute({ path: '/quick-log', title: 'Quick log', appTab: 'quickLog' }),
  createProtectedRoute({ path: '/insights', title: 'Insights', appTab: 'insights' }),
  createProtectedRoute({ path: '/profile', title: 'Profile', appTab: 'profile' }),
  createProtectedRoute({ path: '/premium', title: 'Premium', appTab: 'premium' }),
  createProtectedRoute({ path: '/notifications', title: 'Notifications', appTab: 'notifications' }),
  createProtectedRoute({ path: '/projection-simulator', title: 'Projection simulator', appTab: 'projectionSimulator' }),
  createProtectedRoute({ path: '/meals', title: 'Meals', appTab: 'templates' }),
  createProtectedRoute({ path: '/admin', title: 'Admin', appTab: 'admin' }),
  createProtectedRoute({ path: '/wiki', title: 'Wiki', appTab: 'wiki' }),
];

const routeByPath = new Map(seoRouteManifest.map((route) => [route.path, route]));

export const INDEXABLE_PUBLIC_ROUTES = seoRouteManifest.filter(
  (route) => route.kind === 'public' && route.indexable
);

export const NOINDEX_PUBLIC_ROUTES = seoRouteManifest.filter(
  (route) => route.kind === 'public' && !route.indexable
);

export const PROTECTED_ROUTES = seoRouteManifest.filter(
  (route) => route.kind === 'protected'
);

export const PUBLIC_ROUTE_SCREEN_MAP = Object.fromEntries(
  seoRouteManifest
    .filter((route) => route.kind === 'public' && route.publicScreen)
    .map((route) => [route.path, route.publicScreen])
);

export const PUBLIC_ROUTE_PATHS = seoRouteManifest
  .filter((route) => route.kind === 'public')
  .map((route) => route.path);
export const PROTECTED_ROUTE_PATHS = PROTECTED_ROUTES.map((route) => route.path);
export const INDEXABLE_PUBLIC_PATHS = INDEXABLE_PUBLIC_ROUTES.map((route) => route.path);
export const SITEMAP_PUBLIC_PATHS = INDEXABLE_PUBLIC_ROUTES.filter(
  (route) => route.includeInSitemap
).map((route) => route.path);
export const NOINDEX_HEADER_ROUTES = seoRouteManifest.filter((route) => route.xRobotsTag);

export function getDefaultDescription() {
  return DEFAULT_DESCRIPTION;
}

export function getSeoRoute(pathname = '/') {
  return routeByPath.get(normalizePath(pathname)) || null;
}

export function getCanonicalUrlForPath(pathname = '/') {
  return getCanonicalUrl(pathname);
}

export function getNormalizedPath(pathname = '/') {
  return normalizePath(pathname);
}

export function getFallbackMetadata() {
  return {
    kind: 'fallback',
    routeRole: 'unknown',
    title: SITE_NAME,
    description: DEFAULT_DESCRIPTION,
    canonicalUrl: '',
    robots: 'noindex, nofollow',
    indexable: false,
    social: null,
  };
}
