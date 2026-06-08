import { recoveryReasonCodes } from './recoveryReasonCodes';

const DEPLOYMENT_UPDATE_RETRY_STORAGE_KEY = 'fitmacros.runtimeDeploymentUpdateRecovery';
const DEPLOYMENT_UPDATE_RETRY_TTL_MS = 1000 * 60 * 10;

const DEPLOYMENT_UPDATE_ERROR_PATTERNS = Object.freeze([
  'failed to fetch dynamically imported module',
  'error loading dynamically imported module',
  'importing a module script failed',
  'failed to load module script',
  'failed to resolve module specifier',
  'loading chunk',
  'chunkloaderror',
  'css_chunk_load_failed',
  'dynamically imported module',
  'unable to preload css',
  'unable to preload js',
  'module script',
  'javascript-or-wasm module script',
  'mime type of "text/html"',
  "mime type of 'text/html'",
  'mime type of text/html',
  'disallowed mime type',
]);

function canUseStorage(storage) {
  return Boolean(storage && typeof storage.getItem === 'function');
}

function getSessionStorage(storage = typeof window !== 'undefined' ? window.sessionStorage : null) {
  return canUseStorage(storage) ? storage : null;
}

function getWindow(environment = globalThis) {
  return environment?.window || (typeof window !== 'undefined' ? window : null);
}

function getNavigator(environment = globalThis) {
  return environment?.navigator || (typeof navigator !== 'undefined' ? navigator : null);
}

function readDeploymentUpdateRetryState(storage = getSessionStorage()) {
  if (!storage) {
    return {
      autoReloadAttempts: 0,
      lastPath: '',
      lastSource: '',
      updatedAtMs: 0,
    };
  }

  try {
    const raw = storage.getItem(DEPLOYMENT_UPDATE_RETRY_STORAGE_KEY);

    if (!raw) {
      return {
        autoReloadAttempts: 0,
        lastPath: '',
        lastSource: '',
        updatedAtMs: 0,
      };
    }

    const parsed = JSON.parse(raw);
    const updatedAtMs = Number(parsed?.updatedAtMs || 0);
    const expired = updatedAtMs > 0 && Date.now() - updatedAtMs > DEPLOYMENT_UPDATE_RETRY_TTL_MS;

    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed) || expired) {
      return {
        autoReloadAttempts: 0,
        lastPath: '',
        lastSource: '',
        updatedAtMs: 0,
      };
    }

    const autoReloadAttempts = Number(parsed.autoReloadAttempts || 0);

    return {
      autoReloadAttempts:
        Number.isFinite(autoReloadAttempts) && autoReloadAttempts > 0
          ? autoReloadAttempts
          : 0,
      lastPath: String(parsed.lastPath || ''),
      lastSource: String(parsed.lastSource || ''),
      updatedAtMs,
    };
  } catch {
    return {
      autoReloadAttempts: 0,
      lastPath: '',
      lastSource: '',
      updatedAtMs: 0,
    };
  }
}

function writeDeploymentUpdateRetryState(nextState, storage = getSessionStorage()) {
  if (!storage) {
    return false;
  }

  try {
    storage.setItem(DEPLOYMENT_UPDATE_RETRY_STORAGE_KEY, JSON.stringify(nextState));
    return true;
  } catch {
    return false;
  }
}

function removeDeploymentUpdateRetryState(storage = getSessionStorage()) {
  if (!storage) {
    return false;
  }

  try {
    storage.removeItem(DEPLOYMENT_UPDATE_RETRY_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}

function readLocationPath(environment = globalThis) {
  const rootWindow = getWindow(environment);
  const pathname = rootWindow?.location?.pathname || '';
  const search = rootWindow?.location?.search || '';
  return `${pathname}${search}`;
}

function collectErrorText(error, event) {
  const parts = [];

  if (error) {
    parts.push(error?.name, error?.message, error?.code, error?.stack, error);
  }

  if (event) {
    parts.push(
      event?.message,
      event?.filename,
      event?.reason?.name,
      event?.reason?.message,
      event?.reason?.code,
      event?.reason,
      event?.target?.src,
      event?.target?.href,
      event?.target?.currentSrc
    );
  }

  return parts
    .filter((part) => part !== undefined && part !== null)
    .map((part) => String(part))
    .join(' ')
    .toLowerCase();
}

function hasDeploymentUpdateSignature(text) {
  if (!text) {
    return false;
  }

  if (DEPLOYMENT_UPDATE_ERROR_PATTERNS.some((pattern) => text.includes(pattern))) {
    return true;
  }

  return (
    text.includes('/assets/') &&
    /\.(js|mjs|css|wasm)(\?|\s|$)/.test(text) &&
    (text.includes('failed') || text.includes('not found') || text.includes('404'))
  );
}

export function isDeploymentUpdateError(error, event) {
  return hasDeploymentUpdateSignature(collectErrorText(error, event));
}

export function getDeploymentUpdateRetryCount(options = {}) {
  return readDeploymentUpdateRetryState(options.storage).autoReloadAttempts;
}

export function registerDeploymentUpdateReloadAttempt(options = {}) {
  const state = readDeploymentUpdateRetryState(options.storage);
  const nextCount = state.autoReloadAttempts + 1;
  const nextState = {
    autoReloadAttempts: nextCount,
    lastPath: readLocationPath(options.environment),
    lastSource: String(options.source || state.lastSource || 'manual').trim() || 'manual',
    updatedAtMs: Date.now(),
  };

  writeDeploymentUpdateRetryState(nextState, options.storage);
  return nextCount;
}

export function resetDeploymentUpdateRetryTracking(options = {}) {
  removeDeploymentUpdateRetryState(options.storage);
}

export function getDeploymentUpdateRetryStorageKey() {
  return DEPLOYMENT_UPDATE_RETRY_STORAGE_KEY;
}

function buildRecoveryReloadUrl(rootWindow) {
  try {
    const currentUrl = new URL(rootWindow.location.href);
    currentUrl.searchParams.set('fitmacros_recovery_reload', String(Date.now()));
    return currentUrl.toString();
  } catch {
    return rootWindow?.location?.href || '/';
  }
}

function callReload(rootWindow) {
  const nextUrl = buildRecoveryReloadUrl(rootWindow);

  if (typeof rootWindow?.location?.replace === 'function') {
    rootWindow.location.replace(nextUrl);
    return;
  }

  if (typeof rootWindow?.location?.assign === 'function') {
    rootWindow.location.assign(nextUrl);
    return;
  }

  rootWindow?.location?.reload?.();
}

function requestReloadThroughWaitingServiceWorker({ rootWindow, serviceWorker }) {
  return serviceWorker
    .getRegistration()
    .then((registration) => {
      const waitingWorker = registration?.waiting;

      if (!waitingWorker || typeof waitingWorker.postMessage !== 'function') {
        callReload(rootWindow);
        return;
      }

      let reloadRequested = false;
      const reloadOnce = () => {
        if (reloadRequested) {
          return;
        }

        reloadRequested = true;
        callReload(rootWindow);
      };

      serviceWorker.addEventListener?.('controllerchange', reloadOnce, { once: true });
      waitingWorker.postMessage({ type: 'SKIP_WAITING' });

      if (typeof rootWindow?.setTimeout === 'function') {
        rootWindow.setTimeout(reloadOnce, 1500);
      } else {
        reloadOnce();
      }
    })
    .catch(() => {
      callReload(rootWindow);
    });
}

export function buildOfflineRecoveryReloadUrl(rootWindow, targetPath = '/today') {
  try {
    const nextUrl = new URL(targetPath, rootWindow?.location?.origin || 'https://fitmacros.app');
    nextUrl.searchParams.set('source', 'offline_reconnect');
    nextUrl.searchParams.set('fitmacros_recovery_reload', String(Date.now()));
    return nextUrl.toString();
  } catch {
    return `/today?source=offline_reconnect&fitmacros_recovery_reload=${Date.now()}`;
  }
}

export function requestOfflineRecoveryReload(environment = globalThis) {
  const rootWindow = getWindow(environment);

  if (!rootWindow?.location) {
    return false;
  }

  const online = getNavigator(environment)?.onLine !== false;

  if (!online) {
    return false;
  }

  const nextUrl = buildOfflineRecoveryReloadUrl(rootWindow);

  if (typeof rootWindow.location.replace === 'function') {
    rootWindow.location.replace(nextUrl);
    return true;
  }

  if (typeof rootWindow.location.assign === 'function') {
    rootWindow.location.assign(nextUrl);
    return true;
  }

  rootWindow.location.href = nextUrl;
  return true;
}

export function requestDeploymentUpdateReload(environment = globalThis) {
  const rootWindow = getWindow(environment);

  if (!rootWindow?.location) {
    return false;
  }

  const online = getNavigator(environment)?.onLine !== false;

  if (!online) {
    return false;
  }

  registerDeploymentUpdateReloadAttempt({ environment, source: 'manual_reload' });

  const serviceWorker = getNavigator(environment)?.serviceWorker;

  if (serviceWorker && typeof serviceWorker.getRegistration === 'function') {
    void requestReloadThroughWaitingServiceWorker({ rootWindow, serviceWorker });
    return true;
  }

  callReload(rootWindow);
  return true;
}

export function buildDeploymentUpdateIssue({ source = 'runtime', attempts = 0 } = {}) {
  return {
    title: 'fitmacros was updated',
    description:
      'Reload fitmacros to continue with the latest version. Your account, logs, templates, billing, and saved data are safe.',
    source: String(source || 'runtime').trim() || 'runtime',
    reasonCode: recoveryReasonCodes.deploymentUpdateMismatch,
    recoveryAttempts: 0,
    updateAttempts: Math.max(Number(attempts || 0), 0),
    recoveryEscalated: false,
  };
}

export function handleDeploymentUpdateError(error, options = {}) {
  if (!isDeploymentUpdateError(error, options.event)) {
    return {
      handled: false,
      reloading: false,
      issue: null,
      attempts: getDeploymentUpdateRetryCount(options),
    };
  }

  options.event?.preventDefault?.();

  const attempts = getDeploymentUpdateRetryCount(options);

  return {
    handled: true,
    reloading: false,
    issue: buildDeploymentUpdateIssue({
      source: options.source,
      attempts,
    }),
    attempts,
  };
}
