import { getIsCapacitorNativeContext } from '../pwa/isPwaContext';

const TRUSTED_WEB_HOSTS = new Set(['fitmacros.app', 'www.fitmacros.app']);
const TRUSTED_CUSTOM_PROTOCOL = 'fitmacros:';
const LOGIN_PATH = '/login';

function normalizeUrl(value) {
  try {
    return new URL(String(value || '').trim());
  } catch {
    return null;
  }
}

export function getTrustedNativeAuthUrl(value) {
  const url = normalizeUrl(value);

  if (!url) return '';

  if (url.protocol === 'https:' && TRUSTED_WEB_HOSTS.has(url.hostname) && url.pathname === LOGIN_PATH) {
    return url.toString();
  }

  if (url.protocol === TRUSTED_CUSTOM_PROTOCOL && url.hostname === 'login') {
    return url.toString();
  }

  return '';
}

async function loadNativeAppPlugin() {
  if (!getIsCapacitorNativeContext()) return null;

  const module = await import('@capacitor/app');
  const appPlugin = module?.App;

  if (!appPlugin) return null;

  // Return a plain wrapper. Capacitor plugin proxies must not be returned directly
  // from async functions because Promise resolution may probe a native `.then` method.
  return {
    addListener: (...args) => appPlugin.addListener(...args),
    getLaunchUrl: (...args) => appPlugin.getLaunchUrl(...args),
  };
}

export async function subscribeToNativeAppUrls(onTrustedUrl) {
  if (typeof onTrustedUrl !== 'function') return () => {};

  const appPlugin = await loadNativeAppPlugin();
  if (!appPlugin) return () => {};

  let active = true;
  const dispatch = (value) => {
    const trustedUrl = getTrustedNativeAuthUrl(value);
    if (active && trustedUrl) onTrustedUrl(trustedUrl);
  };

  const listener = await appPlugin.addListener('appUrlOpen', ({ url }) => dispatch(url));

  try {
    const launch = await appPlugin.getLaunchUrl();
    dispatch(launch?.url);
  } catch {
    // A missing launch URL is expected for ordinary app launches.
  }

  return () => {
    active = false;
    void listener?.remove?.();
  };
}
