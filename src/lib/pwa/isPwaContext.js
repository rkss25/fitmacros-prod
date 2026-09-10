function getRuntimeWindow(environment = globalThis) {
  if (environment?.window) return environment.window;
  if (typeof window !== 'undefined') return window;
  return null;
}

function getRuntimeNavigator(environment = globalThis) {
  const runtimeWindow = getRuntimeWindow(environment);
  if (runtimeWindow?.navigator) return runtimeWindow.navigator;
  if (environment?.navigator) return environment.navigator;
  if (typeof navigator !== 'undefined') return navigator;
  return null;
}

export function getIsPwaContext(environment = globalThis) {
  const runtimeWindow = getRuntimeWindow(environment);

  if (!runtimeWindow) return false;

  const isStandaloneDisplay =
    runtimeWindow.matchMedia?.('(display-mode: standalone)')?.matches === true;
  const isIosStandalone = getRuntimeNavigator(environment)?.standalone === true;

  return isStandaloneDisplay || isIosStandalone;
}
