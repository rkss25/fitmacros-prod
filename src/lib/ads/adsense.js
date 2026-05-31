const ADSENSE_SCRIPT_ID = 'fitmacros-adsense-script';
const ADSENSE_SCRIPT_BASE_URL =
  'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js';

function canUseDom() {
  return typeof window !== 'undefined' && typeof document !== 'undefined';
}

export function buildAdSenseScriptSrc(publisherId) {
  return `${ADSENSE_SCRIPT_BASE_URL}?client=${encodeURIComponent(publisherId)}`;
}

export function ensureAdSenseScriptLoaded(publisherId) {
  if (!canUseDom() || !publisherId) {
    return Promise.resolve(false);
  }

  const expectedSrc = buildAdSenseScriptSrc(publisherId);
  const existingScript = document.getElementById(ADSENSE_SCRIPT_ID);

  if (existingScript) {
    if (existingScript.getAttribute('src') === expectedSrc) {
      return Promise.resolve(true);
    }

    existingScript.remove();
  }

  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.id = ADSENSE_SCRIPT_ID;
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.src = expectedSrc;
    script.addEventListener('load', () => resolve(true), { once: true });
    script.addEventListener('error', () => resolve(false), { once: true });
    document.head.appendChild(script);
  });
}

export function getAdSenseSlotStatus(element) {
  if (!element || typeof element.getAttribute !== 'function') {
    return '';
  }

  return String(element.getAttribute('data-ad-status') || '')
    .trim()
    .toLowerCase();
}

export function shouldFallbackFromAdSenseSlotStatus(status = '') {
  return getNormalizedAdSenseSlotStatus(status) === 'unfilled';
}

function getNormalizedAdSenseSlotStatus(status = '') {
  const normalizedStatus = String(status || '')
    .trim()
    .toLowerCase();

  if (normalizedStatus === 'filled') {
    return 'filled';
  }

  if (normalizedStatus === 'unfilled') {
    return 'unfilled';
  }

  return '';
}
