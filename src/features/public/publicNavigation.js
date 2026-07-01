export function isInternalPublicPath(path) {
  return typeof path === 'string' && path.startsWith('/') && !path.startsWith('//');
}

function createPopStateEvent() {
  if (typeof PopStateEvent === 'function') {
    return new PopStateEvent('popstate');
  }

  return new Event('popstate');
}

export function navigatePublicPath(path, onNavigate = null) {
  if (!path) return;

  if (isInternalPublicPath(path)) {
    if (typeof onNavigate === 'function') {
      onNavigate(path);
      return;
    }

    if (typeof window === 'undefined') return;

    const currentPath = `${window.location.pathname}${window.location.search}${window.location.hash}`;

    if (path !== currentPath) {
      window.history.pushState({}, '', path);
    }

    window.dispatchEvent(createPopStateEvent());
    return;
  }

  if (typeof window !== 'undefined') {
    window.location.assign(path);
  }
}

export function handlePublicNavigationEvent(event, path, onNavigate = null) {
  if (
    event?.defaultPrevented
    || event?.button !== 0
    || event?.metaKey
    || event?.ctrlKey
    || event?.shiftKey
    || event?.altKey
  ) {
    return;
  }

  event?.preventDefault?.();
  navigatePublicPath(path, onNavigate);
}
