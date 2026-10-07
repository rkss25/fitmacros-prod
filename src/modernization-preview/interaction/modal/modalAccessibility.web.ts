const FOCUSABLE_SELECTOR = [
  'button:not([disabled])',
  'a[href]',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[role="button"]:not([aria-disabled="true"])',
  '[role="tab"]:not([aria-disabled="true"])',
  '[role="radio"]:not([aria-disabled="true"])',
  '[tabindex]',
].join(',');

function isFocusable(element: HTMLElement) {
  if (element.getAttribute('aria-hidden') === 'true') return false;
  if (element.getAttribute('aria-disabled') === 'true') return false;
  if (element.tabIndex < 0) return false;
  const style = typeof window !== 'undefined' ? window.getComputedStyle(element) : null;
  if (style?.display === 'none' || style?.visibility === 'hidden') return false;
  return true;
}

export function collectPreviewModalFocusableElements(scope: HTMLElement) {
  return Array.from(scope.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(isFocusable);
}

export function resolvePreviewModalTabTarget(
  focusable: readonly HTMLElement[],
  activeElement: Element | null,
  shiftKey: boolean,
) {
  if (!focusable.length) return null;
  const currentIndex = activeElement ? focusable.indexOf(activeElement as HTMLElement) : -1;

  if (currentIndex < 0) return shiftKey ? focusable[focusable.length - 1] : focusable[0];
  if (shiftKey && currentIndex === 0) return focusable[focusable.length - 1];
  if (!shiftKey && currentIndex === focusable.length - 1) return focusable[0];
  return null;
}

type IsolatedNodeSnapshot = Readonly<{
  element: HTMLElement;
  ariaHidden: string | null;
  inert: boolean;
}>;

export function isolatePreviewModalBackground(scope: HTMLElement) {
  const snapshots: IsolatedNodeSnapshot[] = [];
  let branch: HTMLElement = scope;
  let parent = branch.parentElement;

  while (parent) {
    for (const sibling of Array.from(parent.children)) {
      if (!(sibling instanceof HTMLElement) || sibling === branch) continue;
      snapshots.push({
        element: sibling,
        ariaHidden: sibling.getAttribute('aria-hidden'),
        inert: Boolean(sibling.inert),
      });
      sibling.setAttribute('aria-hidden', 'true');
      sibling.inert = true;
    }

    if (parent === document.body) break;
    branch = parent;
    parent = parent.parentElement;
  }

  return () => {
    for (const snapshot of snapshots) {
      if (snapshot.ariaHidden === null) snapshot.element.removeAttribute('aria-hidden');
      else snapshot.element.setAttribute('aria-hidden', snapshot.ariaHidden);
      snapshot.element.inert = snapshot.inert;
    }
  };
}
