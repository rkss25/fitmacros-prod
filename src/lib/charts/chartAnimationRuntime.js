const DEFAULT_SUPPRESSION_MS = 360;

let suppressed = false;
let suppressTimer = 0;
const listeners = new Set();

function emit() {
  listeners.forEach((listener) => listener());
}

export function getChartAnimationSuppressedSnapshot() {
  return suppressed;
}

export function subscribeChartAnimationSuppression(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function suppressChartAnimationsFor(durationMs = DEFAULT_SUPPRESSION_MS) {
  if (typeof window === 'undefined') {
    suppressed = true;
    return;
  }

  const nextDuration = Math.max(120, Number(durationMs) || DEFAULT_SUPPRESSION_MS);
  if (!suppressed) {
    suppressed = true;
    emit();
  }

  if (suppressTimer) {
    window.clearTimeout(suppressTimer);
  }

  suppressTimer = window.setTimeout(() => {
    suppressTimer = 0;
    suppressed = false;
    emit();
  }, nextDuration);
}
