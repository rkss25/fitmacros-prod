const listeners = new Map();

export function onStoreEvent(eventName, listener) {
  if (typeof listener !== 'function') {
    return () => {};
  }

  if (!listeners.has(eventName)) {
    listeners.set(eventName, new Set());
  }

  listeners.get(eventName).add(listener);

  return () => {
    const eventListeners = listeners.get(eventName);

    if (eventListeners) {
      eventListeners.delete(listener);

      if (eventListeners.size === 0) {
        listeners.delete(eventName);
      }
    }
  };
}

export function emitStoreEvent(eventName, payload) {
  const eventListeners = listeners.get(eventName);

  if (!eventListeners) {
    return;
  }

  eventListeners.forEach((listener) => {
    try {
      listener(payload);
    } catch {
      // Listener failures must not break the emitting store.
    }
  });
}

export function clearAllStoreEventListeners() {
  listeners.clear();
}

export const storeEvents = {
  authUserChanged: 'auth:user_changed',
  authLogoutStarted: 'auth:logout_started',
};

// FILE: /src/lib/stores/storeEvents.js
