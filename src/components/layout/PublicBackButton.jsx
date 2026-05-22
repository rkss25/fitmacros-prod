import { useCallback, useMemo } from 'react';
import { appIcons } from '../ui/appIcons';

import Button from '../ui/Button';

const PUBLIC_HISTORY_KEY = 'fitmacros.publicHistory';

function readPublicHistory() {
  if (typeof window === 'undefined') {
    return [];
  }

  try {
    const raw = window.sessionStorage.getItem(PUBLIC_HISTORY_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((entry) => typeof entry === 'string') : [];
  } catch {
    return [];
  }
}

function hasSameOriginReferrer() {
  if (typeof window === 'undefined' || !document.referrer) {
    return false;
  }

  try {
    return new URL(document.referrer).origin === window.location.origin;
  } catch {
    return false;
  }
}

export default function PublicBackButton({
  onNavigate,
  fallbackHref = '/',
  currentPath = '/',
}) {
  const previousPublicPath = useMemo(() => {
    const publicHistory = readPublicHistory();
    if (publicHistory.length < 2) {
      return null;
    }

    for (let index = publicHistory.length - 2; index >= 0; index -= 1) {
      const candidate = publicHistory[index];
      if (candidate && candidate !== currentPath) {
        return candidate;
      }
    }

    return null;
  }, [currentPath]);

  const handleBack = useCallback(() => {
    if (typeof window === 'undefined') {
      onNavigate?.(fallbackHref, { replace: true });
      return;
    }

    const canUseBrowserBack = Boolean(previousPublicPath || hasSameOriginReferrer());

    if (canUseBrowserBack && window.history.length > 1) {
      window.history.back();
      return;
    }

    onNavigate?.(previousPublicPath || fallbackHref, {
      replace: previousPublicPath === null,
    });
  }, [fallbackHref, onNavigate, previousPublicPath]);

  return (
    <Button
      variant="secondary"
      onClick={handleBack}
      aria-label="Go back"
      style={buttonStyle}
    >
      <appIcons.layout.back size={14} strokeWidth={2.2} aria-hidden="true" />
      <span>Back</span>
    </Button>
  );
}

const buttonStyle = {
  minHeight: '44px',
  paddingInline: 'var(--space-3)',
  gap: 'var(--space-2)',
  alignSelf: 'flex-start',
};
