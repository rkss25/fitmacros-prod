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

/**
 * Resolves a canonical fitmacros pathname into platform-neutral navigation intent.
 *
 * This deliberately owns path semantics only. Phase 2 binds these preserved paths
 * to iOS universal links, Android App Links and app schemes without changing the
 * product URL contract or duplicating route/business decisions per platform.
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
