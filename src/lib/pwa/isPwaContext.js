export function getIsPwaContext() {
  if (typeof window === 'undefined') return false;

  const isStandaloneDisplay =
    window.matchMedia?.('(display-mode: standalone)')?.matches === true;
  const isIosStandalone = window.navigator?.standalone === true;
  const isCapacitorNative = window.Capacitor?.isNativePlatform?.() === true;

  return isStandaloneDisplay || isIosStandalone || isCapacitorNative;
}
