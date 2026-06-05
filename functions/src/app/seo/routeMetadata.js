import {
  getFallbackMetadata,
  getSeoRoute,
  INDEXABLE_PUBLIC_PATHS,
  PROTECTED_ROUTE_PATHS,
  SITE_NAME,
  SITE_ORIGIN,
} from './routeManifest';

function cloneSocialMetadata(route) {
  if (!route?.social) {
    return null;
  }

  return {
    card: route.social.card,
    ogType: route.social.ogType,
    ogImageUrl: route.social.ogImageUrl,
  };
}

export { INDEXABLE_PUBLIC_PATHS, PROTECTED_ROUTE_PATHS, SITE_NAME, SITE_ORIGIN };

export function isProtectedRoute(pathname = '/') {
  const route = getSeoRoute(pathname);
  return route?.kind === 'protected';
}

export function getPublicRouteMetadata(pathname = '/') {
  const route = getSeoRoute(pathname);
  return route?.kind === 'public' ? route : null;
}

export function resolveMetadataForPath(pathname = '/') {
  const route = getSeoRoute(pathname);

  if (!route) {
    return getFallbackMetadata();
  }

  return {
    kind: route.kind,
    routeRole: route.routeRole,
    title: route.title,
    description: route.description,
    canonicalUrl: route.canonicalUrl,
    robots: route.robots,
    indexable: route.indexable,
    social: cloneSocialMetadata(route),
  };
}
