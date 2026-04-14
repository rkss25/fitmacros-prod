const listeners = new Set();

function getNavigatorOnlineValue() {
  if (typeof navigator === 'undefined') {
    return true;
  }

  return navigator.onLine !== false;
}

let currentOnline = true; // Default to online — verify before showing offline
let hasBoundWindowEvents = false;
let hasVerifiedInitialState = false;

function emitStatus() {
  const snapshot = getNetworkSnapshot();

  listeners.forEach((listener) => {
    try {
      listener(snapshot);
    } catch {
      // Ignore listener failures so one bad subscriber never breaks the app.
    }
  });
}

function handleOnline() {
  currentOnline = true;
  emitStatus();
}

function handleOffline() {
  // Don't immediately trust the offline event — verify with a probe
  verifyConnectivity().then((isConnected) => {
    if (!isConnected) {
      currentOnline = false;
      emitStatus();
    }
  });
}

// Lightweight connectivity probe — tries to fetch a tiny resource
async function verifyConnectivity() {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3000);
    // Use the app's own origin as a probe — HEAD request to root
    await fetch(window.location.origin, {
      method: 'HEAD',
      mode: 'no-cors',
      cache: 'no-store',
      signal: controller.signal,
    });
    clearTimeout(timeout);
    return true;
  } catch {
    return false;
  }
}

function bindWindowEvents() {
  if (hasBoundWindowEvents || typeof window === 'undefined') {
    return;
  }

  window.addEventListener('online', handleOnline);
  window.addEventListener('offline', handleOffline);
  hasBoundWindowEvents = true;

  // Verify initial state if navigator says offline
  if (!hasVerifiedInitialState && !getNavigatorOnlineValue()) {
    hasVerifiedInitialState = true;
    verifyConnectivity().then((isConnected) => {
      if (isConnected && !currentOnline) {
        currentOnline = true;
        emitStatus();
      } else if (!isConnected) {
        currentOnline = false;
        emitStatus();
      }
    });
  }
}

export function getNetworkSnapshot() {
  return {
    online: currentOnline,
    offline: !currentOnline,
  };
}

export function isOnline() {
  return currentOnline;
}

export function subscribeToNetworkStatus(listener) {
  if (typeof listener !== 'function') {
    return () => {};
  }

  bindWindowEvents();
  listeners.add(listener);
  listener(getNetworkSnapshot());

  return () => {
    listeners.delete(listener);
  };
}

export function waitForOnline() {
  if (isOnline()) {
    return Promise.resolve(getNetworkSnapshot());
  }

  bindWindowEvents();

  return new Promise((resolve) => {
    const unsubscribe = subscribeToNetworkStatus((snapshot) => {
      if (snapshot.online) {
        unsubscribe();
        resolve(snapshot);
      }
    });
  });
}
