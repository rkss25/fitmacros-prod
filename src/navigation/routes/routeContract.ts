import type { RouteShellKind } from '../shells/routeShellTypes';

export type RouteIndexPolicy = 'indexable' | 'noindex';
export type RouteRole =
  | 'public-canonical'
  | 'public-utility'
  | 'auth'
  | 'onboarding'
  | 'protected-canonical'
  | 'protected-context';

export type StaticRouteDefinition = Readonly<{
  key: string;
  path: '/' | `/${string}`;
  shell: RouteShellKind;
  indexPolicy: RouteIndexPolicy;
  role: RouteRole;
}>;

export const ARTICLE_ROUTE_PATTERN = '/articles/[slug]' as const;

export const STATIC_ROUTE_DEFINITIONS = [
  { key: 'home', path: '/', shell: 'public', indexPolicy: 'indexable', role: 'public-canonical' },
  { key: 'features', path: '/features', shell: 'public', indexPolicy: 'indexable', role: 'public-canonical' },
  { key: 'pricing', path: '/pricing', shell: 'public', indexPolicy: 'indexable', role: 'public-canonical' },
  { key: 'about', path: '/about', shell: 'public', indexPolicy: 'indexable', role: 'public-canonical' },
  { key: 'methodology', path: '/methodology', shell: 'public', indexPolicy: 'indexable', role: 'public-canonical' },
  { key: 'contact', path: '/contact', shell: 'public', indexPolicy: 'indexable', role: 'public-canonical' },
  { key: 'support', path: '/support', shell: 'public', indexPolicy: 'indexable', role: 'public-canonical' },
  { key: 'articles', path: '/articles', shell: 'public', indexPolicy: 'indexable', role: 'public-canonical' },
  { key: 'roadmap', path: '/roadmap', shell: 'public', indexPolicy: 'indexable', role: 'public-canonical' },
  { key: 'careers', path: '/careers', shell: 'public', indexPolicy: 'indexable', role: 'public-canonical' },
  { key: 'terms', path: '/terms', shell: 'public', indexPolicy: 'indexable', role: 'public-canonical' },
  { key: 'privacy', path: '/privacy', shell: 'public', indexPolicy: 'indexable', role: 'public-canonical' },
  { key: 'cookies', path: '/cookies', shell: 'public', indexPolicy: 'indexable', role: 'public-canonical' },
  { key: 'faq', path: '/faq', shell: 'public', indexPolicy: 'noindex', role: 'public-utility' },
  { key: 'troubleshooting', path: '/troubleshooting', shell: 'public', indexPolicy: 'noindex', role: 'public-utility' },
  { key: 'status', path: '/status', shell: 'public', indexPolicy: 'noindex', role: 'public-utility' },
  { key: 'deleteAccount', path: '/delete-account', shell: 'public', indexPolicy: 'noindex', role: 'public-utility' },
  { key: 'login', path: '/login', shell: 'auth', indexPolicy: 'noindex', role: 'auth' },
  { key: 'onboarding', path: '/onboarding', shell: 'onboarding', indexPolicy: 'noindex', role: 'onboarding' },
  { key: 'today', path: '/today', shell: 'protected', indexPolicy: 'noindex', role: 'protected-canonical' },
  { key: 'history', path: '/history', shell: 'protected', indexPolicy: 'noindex', role: 'protected-canonical' },
  { key: 'quickLog', path: '/quick-log', shell: 'protected', indexPolicy: 'noindex', role: 'protected-canonical' },
  { key: 'insights', path: '/insights', shell: 'protected', indexPolicy: 'noindex', role: 'protected-canonical' },
  { key: 'profile', path: '/profile', shell: 'protected', indexPolicy: 'noindex', role: 'protected-canonical' },
  { key: 'premium', path: '/premium', shell: 'protected', indexPolicy: 'noindex', role: 'protected-canonical' },
  { key: 'notifications', path: '/notifications', shell: 'protected', indexPolicy: 'noindex', role: 'protected-canonical' },
  { key: 'projectionSimulator', path: '/projection-simulator', shell: 'protected', indexPolicy: 'noindex', role: 'protected-canonical' },
  { key: 'meals', path: '/meals', shell: 'protected', indexPolicy: 'noindex', role: 'protected-canonical' },
  { key: 'admin', path: '/admin', shell: 'protected', indexPolicy: 'noindex', role: 'protected-canonical' },
  { key: 'wiki', path: '/wiki', shell: 'protected', indexPolicy: 'noindex', role: 'protected-canonical' },
  { key: 'feedback', path: '/feedback', shell: 'protected', indexPolicy: 'noindex', role: 'protected-context' },
  { key: 'installApp', path: '/install-app', shell: 'protected', indexPolicy: 'noindex', role: 'protected-context' },
] as const satisfies readonly StaticRouteDefinition[];

export type StaticRoutePath = (typeof STATIC_ROUTE_DEFINITIONS)[number]['path'];

export const PUBLIC_INDEXABLE_STATIC_PATHS = STATIC_ROUTE_DEFINITIONS
  .filter((route) => route.indexPolicy === 'indexable')
  .map((route) => route.path) as readonly StaticRoutePath[];

export const PUBLIC_UTILITY_PATHS = STATIC_ROUTE_DEFINITIONS
  .filter((route) => route.role === 'public-utility')
  .map((route) => route.path) as readonly StaticRoutePath[];

export const AUTH_ROUTE_PATHS = STATIC_ROUTE_DEFINITIONS
  .filter((route) => route.role === 'auth')
  .map((route) => route.path) as readonly StaticRoutePath[];

export const ONBOARDING_ROUTE_PATHS = STATIC_ROUTE_DEFINITIONS
  .filter((route) => route.role === 'onboarding')
  .map((route) => route.path) as readonly StaticRoutePath[];

export const PROTECTED_CANONICAL_PATHS = STATIC_ROUTE_DEFINITIONS
  .filter((route) => route.role === 'protected-canonical')
  .map((route) => route.path) as readonly StaticRoutePath[];

export const PROTECTED_CONTEXT_PATHS = STATIC_ROUTE_DEFINITIONS
  .filter((route) => route.role === 'protected-context')
  .map((route) => route.path) as readonly StaticRoutePath[];

export function normalizeRoutePathname(pathname: string): string | null {
  const value = String(pathname || '').trim();
  if (!value.startsWith('/') || value.startsWith('//')) {
    return null;
  }

  const withoutFragment = value.split('#', 1)[0] ?? '/';
  const withoutQuery = withoutFragment.split('?', 1)[0] ?? '/';
  const collapsed = withoutQuery.replace(/\/{2,}/g, '/');
  const normalized = collapsed === '/' ? '/' : collapsed.replace(/\/+$/, '');

  return normalized || '/';
}

export function getStaticRouteDefinition(pathname: string): StaticRouteDefinition | null {
  const normalizedPath = normalizeRoutePathname(pathname);
  if (!normalizedPath) return null;

  return STATIC_ROUTE_DEFINITIONS.find((route) => route.path === normalizedPath) ?? null;
}

export function isArticleRoutePath(pathname: string): boolean {
  const normalizedPath = normalizeRoutePathname(pathname);
  if (!normalizedPath) return false;

  return /^\/articles\/[^/]+$/.test(normalizedPath);
}
