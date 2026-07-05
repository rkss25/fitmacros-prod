const COARSE_POINTER_QUERY = '(hover: none) and (pointer: coarse)';
const TOUCH_MOVE_THRESHOLD_PX = 8;
const DEFAULT_SUPPRESS_MS = 520;
const CLICK_TARGET_MEMORY_MS = 720;

let initialized = false;
let activePointer = null;
let suppressUntil = 0;
let clearPointerTimer = 0;

function nowMs() {
  if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
    return performance.now();
  }

  return Date.now();
}

function isMobileLikeInteraction(event = null) {
  if (event?.pointerType && event.pointerType !== 'touch') {
    return false;
  }

  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return true;
  }

  return window.matchMedia(COARSE_POINTER_QUERY).matches;
}

function clearPointerMemorySoon(delay = CLICK_TARGET_MEMORY_MS) {
  if (typeof window === 'undefined') {
    activePointer = null;
    return;
  }

  if (clearPointerTimer) {
    window.clearTimeout(clearPointerTimer);
  }

  clearPointerTimer = window.setTimeout(() => {
    clearPointerTimer = 0;
    activePointer = null;
  }, delay);
}

function shouldSuppressEvent(event) {
  if (!isMobileLikeInteraction(event)) {
    return false;
  }

  const currentTime = nowMs();
  if (currentTime <= suppressUntil) {
    return true;
  }

  if (!activePointer || event.type !== 'click') {
    return false;
  }

  const target = event.target;
  const originalTarget = activePointer.target;
  if (!target || !originalTarget) {
    return false;
  }

  const sameTarget = target === originalTarget;
  const originalContainsTarget = typeof originalTarget.contains === 'function' && originalTarget.contains(target);
  const targetContainsOriginal = typeof target.contains === 'function' && target.contains(originalTarget);

  return !sameTarget && !originalContainsTarget && !targetContainsOriginal;
}

function suppressEvent(event) {
  event.preventDefault();
  event.stopPropagation();
  if (typeof event.stopImmediatePropagation === 'function') {
    event.stopImmediatePropagation();
  }
}

function handlePointerDown(event) {
  if (!isMobileLikeInteraction(event) || event.pointerType === 'mouse') {
    return;
  }

  activePointer = {
    id: event.pointerId,
    target: event.target,
    startX: event.clientX,
    startY: event.clientY,
    moved: false,
  };
}

function handlePointerMove(event) {
  if (!activePointer || activePointer.id !== event.pointerId || !isMobileLikeInteraction(event)) {
    return;
  }

  const deltaX = Math.abs(event.clientX - activePointer.startX);
  const deltaY = Math.abs(event.clientY - activePointer.startY);

  if (deltaX > TOUCH_MOVE_THRESHOLD_PX || deltaY > TOUCH_MOVE_THRESHOLD_PX) {
    activePointer.moved = true;
    armMobileInteractionGuard({ durationMs: DEFAULT_SUPPRESS_MS, blurActiveElement: false });
  }
}

function handlePointerUp(event) {
  if (!activePointer || activePointer.id !== event.pointerId || !isMobileLikeInteraction(event)) {
    return;
  }

  if (activePointer.moved) {
    armMobileInteractionGuard({ durationMs: DEFAULT_SUPPRESS_MS, blurActiveElement: false });
  }

  clearPointerMemorySoon();
}

function handlePointerCancel(event) {
  if (!activePointer || activePointer.id !== event.pointerId) {
    return;
  }

  activePointer = null;
}

function handleSuppressedInteraction(event) {
  if (!shouldSuppressEvent(event)) {
    return;
  }

  suppressEvent(event);
  activePointer = null;
}

export function initializeMobileInteractionGuard() {
  if (initialized || typeof document === 'undefined') {
    return () => {};
  }

  initialized = true;
  document.addEventListener('pointerdown', handlePointerDown, true);
  document.addEventListener('pointermove', handlePointerMove, true);
  document.addEventListener('pointerup', handlePointerUp, true);
  document.addEventListener('pointercancel', handlePointerCancel, true);
  document.addEventListener('click', handleSuppressedInteraction, true);
  document.addEventListener('auxclick', handleSuppressedInteraction, true);

  return () => {
    initialized = false;
    activePointer = null;
    if (clearPointerTimer && typeof window !== 'undefined') {
      window.clearTimeout(clearPointerTimer);
      clearPointerTimer = 0;
    }
    document.removeEventListener('pointerdown', handlePointerDown, true);
    document.removeEventListener('pointermove', handlePointerMove, true);
    document.removeEventListener('pointerup', handlePointerUp, true);
    document.removeEventListener('pointercancel', handlePointerCancel, true);
    document.removeEventListener('click', handleSuppressedInteraction, true);
    document.removeEventListener('auxclick', handleSuppressedInteraction, true);
  };
}

export function blurActiveElementSafely() {
  if (typeof document === 'undefined') {
    return;
  }

  const activeElement = document.activeElement;
  if (activeElement && typeof activeElement.blur === 'function') {
    activeElement.blur();
  }
}

export function armMobileInteractionGuard({ durationMs = DEFAULT_SUPPRESS_MS, blurActiveElement = true } = {}) {
  if (typeof document === 'undefined' || !isMobileLikeInteraction()) {
    return;
  }

  suppressUntil = Math.max(suppressUntil, nowMs() + Math.max(120, durationMs));

  if (blurActiveElement) {
    blurActiveElementSafely();
  }
}
