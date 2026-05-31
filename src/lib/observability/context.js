import { runtimeConfig } from '../config/runtimeConfig';

const SESSION_ID = createSessionId();

function createSessionId() {
  return `sess_${Math.random().toString(36).slice(2, 10)}_${Date.now().toString(
    36
  )}`;
}

function getCurrentPathname() {
  if (typeof window === 'undefined') {
    return '';
  }

  return String(window.location?.pathname || '').trim();
}

export function getObservabilitySessionId() {
  return SESSION_ID;
}

export function buildObservabilityContext(context = {}) {
  return {
    sessionId: SESSION_ID,
    appEnv: runtimeConfig.app.env,
    appVersion: runtimeConfig.app.version,
    pathname: getCurrentPathname(),
    remoteIngestEnabled: Boolean(runtimeConfig.observability.ingestUrl),
    ...context,
  };
}

// FILE: /src/lib/observability/context.js
