const listeners = new Set();

function getNavigatorOnlineValue() {
  if (typeof navigator === 'undefined') {
    return true;
  }

  return navigator.onLine !== false;
}

let currentOnline = getNavigatorOnlineValue();
let hasBoundWindowEvents = false;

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
  currentOnline = false;
  emitStatus();
}

function bindWindowEvents() {
  if (hasBoundWindowEvents || typeof window === 'undefined') {
    return;
  }

  window.addEventListener('online', handleOnline);
  window.addEventListener('offline', handleOffline);
  hasBoundWindowEvents = true;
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
