import { resolveRouteIntentFromPathname } from '@/navigation/routes/deepLinkIntent';

function getFirstParamValue(value: string | string[] | undefined): string {
  if (Array.isArray(value)) {
    return String(value[0] || '').trim();
  }

  return String(value || '').trim();
}

export function resolveNativeProtectedReturnPath(
  value: string | string[] | undefined,
): string | null {
  const candidate = getFirstParamValue(value);
  if (!candidate) return null;

  const intent = resolveRouteIntentFromPathname(candidate);
  if (!intent || intent.shell !== 'protected') return null;

  return intent.pathname;
}
