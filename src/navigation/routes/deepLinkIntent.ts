import type { RouteShellKind } from '../shells/routeShellTypes';
import {
  getStaticRouteDefinition,
  isArticleRoutePath,
  normalizeRoutePathname,
  type RouteIndexPolicy,
  type RouteRole,
} from './routeContract';

export type RouteIntent = Readonly<{
  pathname: string;
  shell: RouteShellKind;
  indexPolicy: RouteIndexPolicy;
  role: RouteRole | 'public-article';
}>;

const CANONICAL_HTTPS_HOSTS = new Set(['fitmacros.app', 'www.fitmacros.app']);
const NATIVE_SCHEMES = new Set(['fitmacros:', 'fitmacros-dev:', 'fitmacros-preview:']);

/**
 * Resolves a canonical fitmacros pathname into platform-neutral navigation intent.
 */
export function resolveRouteIntentFromPathname(pathname: string): RouteIntent | null {
  const normalizedPath = normalizeRoutePathname(pathname);
  if (!normalizedPath) return null;

  const staticRoute = getStaticRouteDefinition(normalizedPath);
  if (staticRoute) {
    return Object.freeze({
      pathname: staticRoute.path,
      shell: staticRoute.shell,
      indexPolicy: staticRoute.indexPolicy,
      role: staticRoute.role,
    });
  }

  if (isArticleRoutePath(normalizedPath)) {
    return Object.freeze({
      pathname: normalizedPath,
      shell: 'public',
      indexPolicy: 'indexable',
      role: 'public-article',
    });
  }

  return null;
}

/**
 * Resolves only approved fitmacros universal/app-link URLs into route intent.
 * Firebase email-action URLs are intentionally handled by AuthService.native
 * before normal route navigation because they carry provider state, not product
 * route intent.
 */
export function resolveRouteIntentFromUrl(url: string): RouteIntent | null {
  const candidate = String(url || '').trim();
  if (!candidate) return null;

  try {
    const parsed = new URL(candidate);
    const isCanonicalHttps = parsed.protocol === 'https:' && CANONICAL_HTTPS_HOSTS.has(parsed.hostname.toLowerCase());
    const isNativeScheme = NATIVE_SCHEMES.has(parsed.protocol.toLowerCase());
    if (!isCanonicalHttps && !isNativeScheme) return null;

    const pathname = isNativeScheme
      ? `/${[parsed.hostname, parsed.pathname].filter(Boolean).join('/')}`
      : parsed.pathname;
    return resolveRouteIntentFromPathname(`${pathname}${parsed.search}${parsed.hash}`);
  } catch {
    return null;
  }
}
