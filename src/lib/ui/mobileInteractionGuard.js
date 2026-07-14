export function initializeMobileInteractionGuard() {
  return () => {};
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

export function armMobileInteractionGuard({ blurActiveElement = true } = {}) {
  if (blurActiveElement) {
    blurActiveElementSafely();
  }
}
