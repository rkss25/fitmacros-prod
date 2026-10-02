import { useEffect } from 'react';

const IOS_STANDALONE_VIEWPORT_ATTRIBUTE = 'data-ios-standalone-viewport';
const APP_HEIGHT_PROPERTY = '--app-height';
const IOS_STANDALONE_SETTLE_DELAYS_MS = [60, 180, 420, 1000];

type NavigatorWithStandalone = Navigator & {
  standalone?: boolean;
};

function isIosDevice() {
  const userAgent = String(window.navigator.userAgent || '').toLowerCase();
  if (/iphone|ipad|ipod/.test(userAgent)) {
    return true;
  }

  return window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1;
}

function isStandaloneDisplayMode() {
  if ((window.navigator as NavigatorWithStandalone).standalone === true) {
    return true;
  }

  return Boolean(window.matchMedia?.('(display-mode: standalone)').matches);
}

function isIosStandalonePwa() {
  return isIosDevice() && isStandaloneDisplayMode();
}

function readOrientedScreenHeight() {
  const screenWidth = Number(window.screen?.width || 0);
  const screenHeight = Number(window.screen?.height || 0);
  if (screenWidth <= 0 || screenHeight <= 0) {
    return 0;
  }

  const landscape = window.innerWidth > window.innerHeight;
  return landscape
    ? Math.min(screenWidth, screenHeight)
    : Math.max(screenWidth, screenHeight);
}

function readStandaloneAppHeight() {
  const viewport = window.visualViewport;
  const visualViewportExtent = viewport
    ? Number(viewport.height || 0) + Math.max(0, Number(viewport.offsetTop || 0))
    : 0;

  return Math.max(
    0,
    Math.round(
      Math.max(
        Number(window.innerHeight || 0),
        visualViewportExtent,
        Number(document.documentElement?.clientHeight || 0),
        readOrientedScreenHeight(),
      ),
    ),
  );
}

function resetStandaloneViewport(root: HTMLElement) {
  root.removeAttribute(IOS_STANDALONE_VIEWPORT_ATTRIBUTE);
  root.style.removeProperty(APP_HEIGHT_PROPERTY);
}

function applyStandaloneViewport(root: HTMLElement) {
  if (!isIosStandalonePwa()) {
    resetStandaloneViewport(root);
    return;
  }

  const appHeight = readStandaloneAppHeight();
  if (appHeight <= 0) {
    return;
  }

  root.setAttribute(IOS_STANDALONE_VIEWPORT_ATTRIBUTE, 'true');
  root.style.setProperty(APP_HEIGHT_PROPERTY, `${appHeight}px`);
}

export default function GlobalViewportRuntime() {
  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return undefined;
    }

    const root = document.documentElement;
    const viewport = window.visualViewport;
    const standaloneQuery = window.matchMedia?.('(display-mode: standalone)');
    let animationFrame = 0;

    const update = () => {
      applyStandaloneViewport(root);
    };

    const scheduleUpdate = () => {
      if (animationFrame) {
        window.cancelAnimationFrame(animationFrame);
      }
      animationFrame = window.requestAnimationFrame(() => {
        animationFrame = 0;
        update();
      });
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        scheduleUpdate();
      }
    };

    update();

    const settleTimers = IOS_STANDALONE_SETTLE_DELAYS_MS.map((delay) => window.setTimeout(
      update,
      delay,
    ));

    window.addEventListener('resize', scheduleUpdate);
    window.addEventListener('orientationchange', scheduleUpdate);
    window.addEventListener('pageshow', scheduleUpdate);
    window.addEventListener('focus', scheduleUpdate);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    viewport?.addEventListener('resize', scheduleUpdate);
    viewport?.addEventListener('scroll', scheduleUpdate);
    standaloneQuery?.addEventListener?.('change', scheduleUpdate);

    return () => {
      settleTimers.forEach((timer) => window.clearTimeout(timer));
      if (animationFrame) {
        window.cancelAnimationFrame(animationFrame);
      }
      window.removeEventListener('resize', scheduleUpdate);
      window.removeEventListener('orientationchange', scheduleUpdate);
      window.removeEventListener('pageshow', scheduleUpdate);
      window.removeEventListener('focus', scheduleUpdate);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      viewport?.removeEventListener('resize', scheduleUpdate);
      viewport?.removeEventListener('scroll', scheduleUpdate);
      standaloneQuery?.removeEventListener?.('change', scheduleUpdate);
      resetStandaloneViewport(root);
    };
  }, []);

  return null;
}
