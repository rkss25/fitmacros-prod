import { useEffect } from 'react';

const STORAGE_KEY = 'fitmacros.viewportDebug';
const MAX_SNAPSHOTS = 200;
const SCROLL_CAPTURE_INTERVAL_MS = 220;

type DiagnosticsMode = 'off' | 'overlay' | 'silent';

type RectSnapshot = {
  x: number;
  y: number;
  width: number;
  height: number;
  top: number;
  right: number;
  bottom: number;
  left: number;
};

type ElementSnapshot = {
  label: string;
  node: string;
  rect: RectSnapshot | null;
  clientHeight: number;
  offsetHeight: number;
  scrollHeight: number;
  scrollTop: number;
  computed: {
    display: string;
    position: string;
    height: string;
    minHeight: string;
    maxHeight: string;
    flex: string;
    flexGrow: string;
    flexShrink: string;
    overflow: string;
    overflowY: string;
    boxSizing: string;
    paddingTop: string;
    paddingBottom: string;
  } | null;
};

type ViewportSnapshot = {
  sequence: number;
  capturedAt: string;
  reason: string;
  pathname: string;
  visibilityState: DocumentVisibilityState;
  displayMode: string;
  standaloneMedia: boolean;
  navigatorStandalone: boolean;
  rootAttributes: {
    standalonePwa: string | null;
    iosStandalonePwa: string | null;
    theme: string | null;
  };
  window: {
    innerWidth: number;
    innerHeight: number;
    outerWidth: number;
    outerHeight: number;
    devicePixelRatio: number;
  };
  visualViewport: {
    width: number;
    height: number;
    offsetTop: number;
    offsetLeft: number;
    pageTop: number;
    pageLeft: number;
    scale: number;
  } | null;
  document: {
    clientWidth: number;
    clientHeight: number;
    scrollWidth: number;
    scrollHeight: number;
    bodyScrollWidth: number;
    bodyScrollHeight: number;
  };
  screen: {
    width: number;
    height: number;
    availWidth: number;
    availHeight: number;
    orientation: string | null;
  };
  cssTokens: {
    appHeight: string;
    visualViewportHeight: string;
    visualViewportOffsetTop: string;
    safeAreaTop: string;
    safeAreaBottom: string;
    appSafeAreaTop: string;
    appSafeAreaBottom: string;
    bottomNavVisualBottomInset: string;
    contentFrameTopInset: string;
  };
  resolvedInsets: {
    envTop: number;
    envRight: number;
    envBottom: number;
    envLeft: number;
    appTop: number;
    appBottom: number;
    bottomNavVisualBottomInset: number;
    contentFrameTopInset: number;
  };
  elements: {
    html: ElementSnapshot;
    body: ElementSnapshot;
    root: ElementSnapshot | null;
    expoRootChild: ElementSnapshot | null;
    authenticatedShell: ElementSnapshot | null;
    contentFrame: ElementSnapshot | null;
    authenticatedRouteContent: ElementSnapshot | null;
    previewRoot: ElementSnapshot | null;
    previewScreenShell: ElementSnapshot | null;
    previewScrollContainer: ElementSnapshot | null;
    previewDeepScreenShell: ElementSnapshot | null;
    previewDeepScrollContainer: ElementSnapshot | null;
  };
  ancestorChains: {
    authenticatedShell: ElementSnapshot[];
    previewRoot: ElementSnapshot[];
    previewScreenShell: ElementSnapshot[];
  };
  viewportCandidates: ElementSnapshot[];
  scrollContainers: ElementSnapshot[];
};

type DiagnosticsApi = {
  version: string;
  enabled: true;
  mode: Exclude<DiagnosticsMode, 'off'>;
  startedAt: string;
  snapshots: ViewportSnapshot[];
  capture: (reason?: string) => ViewportSnapshot;
  exportJson: () => string;
  clear: () => void;
};

declare global {
  interface Window {
    __FITMACROS_VIEWPORT_DIAGNOSTICS__?: DiagnosticsApi;
  }
}

function normalizeMode(value: string | null): DiagnosticsMode | null {
  if (value == null) return null;
  const normalized = value.trim().toLowerCase();
  if (['0', 'false', 'off'].includes(normalized)) return 'off';
  if (normalized === 'silent') return 'silent';
  if (['1', 'true', 'on', 'overlay'].includes(normalized)) return 'overlay';
  return null;
}

function resolveDiagnosticsMode(): DiagnosticsMode {
  try {
    const queryMode = normalizeMode(new URL(window.location.href).searchParams.get('viewportDebug'));
    if (queryMode === 'off') {
      window.localStorage.removeItem(STORAGE_KEY);
      return 'off';
    }
    if (queryMode === 'overlay' || queryMode === 'silent') {
      window.localStorage.setItem(STORAGE_KEY, queryMode);
      return queryMode;
    }

    return normalizeMode(window.localStorage.getItem(STORAGE_KEY)) || 'off';
  } catch {
    return normalizeMode(new URL(window.location.href).searchParams.get('viewportDebug')) || 'off';
  }
}

function round(value: number) {
  return Math.round(value * 10) / 10;
}

function readRect(element: Element | null): RectSnapshot | null {
  if (!element) return null;
  const rect = element.getBoundingClientRect();
  return {
    x: round(rect.x),
    y: round(rect.y),
    width: round(rect.width),
    height: round(rect.height),
    top: round(rect.top),
    right: round(rect.right),
    bottom: round(rect.bottom),
    left: round(rect.left),
  };
}

function describeElement(element: Element) {
  const id = element.id ? `#${element.id}` : '';
  const className = typeof element.className === 'string'
    ? element.className.trim().split(/\s+/).filter(Boolean).slice(0, 3).map((name) => `.${name}`).join('')
    : '';
  const markers = [
    ['data-authenticated-runtime', element.getAttribute('data-authenticated-runtime')],
    ['data-authenticated-content-frame', element.getAttribute('data-authenticated-content-frame')],
    ['data-authenticated-route-content', element.getAttribute('data-authenticated-route-content')],
  ]
    .filter(([, value]) => value != null)
    .map(([name, value]) => `[${name}="${value}"]`)
    .join('');
  return `${element.tagName.toLowerCase()}${id}${className}${markers}`;
}

function readElement(label: string, element: Element | null): ElementSnapshot | null {
  if (!element) return null;
  const style = window.getComputedStyle(element);
  const htmlElement = element as HTMLElement;
  return {
    label,
    node: describeElement(element),
    rect: readRect(element),
    clientHeight: htmlElement.clientHeight || 0,
    offsetHeight: htmlElement.offsetHeight || 0,
    scrollHeight: htmlElement.scrollHeight || 0,
    scrollTop: round(htmlElement.scrollTop || 0),
    computed: {
      display: style.display,
      position: style.position,
      height: style.height,
      minHeight: style.minHeight,
      maxHeight: style.maxHeight,
      flex: style.flex,
      flexGrow: style.flexGrow,
      flexShrink: style.flexShrink,
      overflow: style.overflow,
      overflowY: style.overflowY,
      boxSizing: style.boxSizing,
      paddingTop: style.paddingTop,
      paddingBottom: style.paddingBottom,
    },
  };
}

function readResolvedInsets() {
  const probe = document.createElement('div');
  probe.setAttribute('aria-hidden', 'true');
  Object.assign(probe.style, {
    position: 'fixed',
    left: '0',
    top: '0',
    width: '0',
    height: '0',
    visibility: 'hidden',
    pointerEvents: 'none',
    boxSizing: 'content-box',
  });
  document.body.appendChild(probe);

  const readPadding = () => {
    const style = window.getComputedStyle(probe);
    return {
      top: parseFloat(style.paddingTop) || 0,
      right: parseFloat(style.paddingRight) || 0,
      bottom: parseFloat(style.paddingBottom) || 0,
      left: parseFloat(style.paddingLeft) || 0,
    };
  };

  probe.style.paddingTop = 'env(safe-area-inset-top, 0px)';
  probe.style.paddingRight = 'env(safe-area-inset-right, 0px)';
  probe.style.paddingBottom = 'env(safe-area-inset-bottom, 0px)';
  probe.style.paddingLeft = 'env(safe-area-inset-left, 0px)';
  const envInsets = readPadding();

  probe.style.paddingTop = 'var(--app-safe-area-top, 0px)';
  probe.style.paddingRight = '0px';
  probe.style.paddingBottom = 'var(--app-safe-area-bottom, 0px)';
  probe.style.paddingLeft = '0px';
  const appInsets = readPadding();

  probe.style.paddingTop = 'var(--bottom-nav-visual-bottom-inset, 0px)';
  probe.style.paddingBottom = 'var(--content-frame-top-inset, 0px)';
  const shellInsets = readPadding();

  probe.remove();

  return {
    envTop: round(envInsets.top),
    envRight: round(envInsets.right),
    envBottom: round(envInsets.bottom),
    envLeft: round(envInsets.left),
    appTop: round(appInsets.top),
    appBottom: round(appInsets.bottom),
    bottomNavVisualBottomInset: round(shellInsets.top),
    contentFrameTopInset: round(shellInsets.bottom),
  };
}

function readDisplayMode() {
  const navigatorStandalone = Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone);
  const standaloneMedia = Boolean(window.matchMedia?.('(display-mode: standalone)').matches);
  if (navigatorStandalone) return 'ios-standalone';
  if (standaloneMedia) return 'standalone';
  if (window.matchMedia?.('(display-mode: fullscreen)').matches) return 'fullscreen';
  if (window.matchMedia?.('(display-mode: minimal-ui)').matches) return 'minimal-ui';
  return 'browser';
}

function ancestorChain(label: string, element: Element | null) {
  if (!element) return [];
  const chain: ElementSnapshot[] = [];
  let current: Element | null = element;
  while (current && chain.length < 16) {
    const snapshot = readElement(`${label}:${chain.length}`, current);
    if (snapshot) chain.unshift(snapshot);
    if (current.id === 'root') break;
    current = current.parentElement;
  }
  return chain;
}

function viewportCandidates(root: HTMLElement | null) {
  if (!root) return [];
  const rootRect = root.getBoundingClientRect();
  if (rootRect.width <= 0 || rootRect.height <= 0) return [];

  const candidates: ElementSnapshot[] = [];
  for (const element of Array.from(root.querySelectorAll('*'))) {
    if (candidates.length >= 28) break;
    const rect = element.getBoundingClientRect();
    if (
      rect.width >= rootRect.width * 0.82
      && rect.height >= rootRect.height * 0.24
      && rect.bottom > rootRect.top
    ) {
      const snapshot = readElement('viewport-candidate', element);
      if (snapshot) candidates.push(snapshot);
    }
  }
  return candidates;
}

function scrollContainers(root: HTMLElement | null) {
  if (!root) return [];
  const containers: ElementSnapshot[] = [];
  for (const element of Array.from(root.querySelectorAll('*'))) {
    if (containers.length >= 16) break;
    const htmlElement = element as HTMLElement;
    const style = window.getComputedStyle(element);
    const scrollableOverflow = ['auto', 'scroll'].includes(style.overflowY);
    const hasScrollableExtent = htmlElement.scrollHeight > htmlElement.clientHeight + 1;
    if (scrollableOverflow || hasScrollableExtent) {
      const snapshot = readElement('scroll-container', element);
      if (snapshot?.rect && snapshot.rect.height > 0) containers.push(snapshot);
    }
  }
  return containers;
}

function captureSnapshot(sequence: number, reason: string): ViewportSnapshot {
  const html = document.documentElement;
  const body = document.body;
  const root = document.getElementById('root');
  const expoRootChild = root?.firstElementChild || null;
  const authenticatedShell = document.querySelector('[data-authenticated-runtime="expo-router"]');
  const contentFrame = document.querySelector('.fitmacros-content-frame');
  const authenticatedRouteContent = document.querySelector('[data-authenticated-route-content="true"]');
  const previewRoot = document.getElementById('fitmacros-modernization-preview-root');
  const previewScreenShell = document.getElementById('fitmacros-preview-screen-shell');
  const previewScrollContainer = document.getElementById('fitmacros-preview-scroll-container');
  const previewDeepScreenShell = document.getElementById('fitmacros-preview-deep-screen-shell');
  const previewDeepScrollContainer = document.getElementById('fitmacros-preview-deep-scroll-container');
  const viewport = window.visualViewport;
  const rootStyle = window.getComputedStyle(html);

  return {
    sequence,
    capturedAt: new Date().toISOString(),
    reason,
    pathname: window.location.pathname,
    visibilityState: document.visibilityState,
    displayMode: readDisplayMode(),
    standaloneMedia: Boolean(window.matchMedia?.('(display-mode: standalone)').matches),
    navigatorStandalone: Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone),
    rootAttributes: {
      standalonePwa: html.getAttribute('data-standalone-pwa'),
      iosStandalonePwa: html.getAttribute('data-ios-standalone-pwa'),
      theme: html.getAttribute('data-theme'),
    },
    window: {
      innerWidth: window.innerWidth,
      innerHeight: window.innerHeight,
      outerWidth: window.outerWidth,
      outerHeight: window.outerHeight,
      devicePixelRatio: window.devicePixelRatio,
    },
    visualViewport: viewport ? {
      width: round(viewport.width),
      height: round(viewport.height),
      offsetTop: round(viewport.offsetTop),
      offsetLeft: round(viewport.offsetLeft),
      pageTop: round(viewport.pageTop),
      pageLeft: round(viewport.pageLeft),
      scale: round(viewport.scale),
    } : null,
    document: {
      clientWidth: html.clientWidth,
      clientHeight: html.clientHeight,
      scrollWidth: html.scrollWidth,
      scrollHeight: html.scrollHeight,
      bodyScrollWidth: body.scrollWidth,
      bodyScrollHeight: body.scrollHeight,
    },
    screen: {
      width: window.screen.width,
      height: window.screen.height,
      availWidth: window.screen.availWidth,
      availHeight: window.screen.availHeight,
      orientation: window.screen.orientation?.type || null,
    },
    cssTokens: {
      appHeight: rootStyle.getPropertyValue('--app-height').trim(),
      visualViewportHeight: rootStyle.getPropertyValue('--visual-viewport-height').trim(),
      visualViewportOffsetTop: rootStyle.getPropertyValue('--visual-viewport-offset-top').trim(),
      safeAreaTop: rootStyle.getPropertyValue('--safe-area-top').trim(),
      safeAreaBottom: rootStyle.getPropertyValue('--safe-area-bottom').trim(),
      appSafeAreaTop: rootStyle.getPropertyValue('--app-safe-area-top').trim(),
      appSafeAreaBottom: rootStyle.getPropertyValue('--app-safe-area-bottom').trim(),
      bottomNavVisualBottomInset: rootStyle.getPropertyValue('--bottom-nav-visual-bottom-inset').trim(),
      contentFrameTopInset: rootStyle.getPropertyValue('--content-frame-top-inset').trim(),
    },
    resolvedInsets: readResolvedInsets(),
    elements: {
      html: readElement('html', html)!,
      body: readElement('body', body)!,
      root: readElement('#root', root),
      expoRootChild: readElement('#root > *', expoRootChild),
      authenticatedShell: readElement('authenticated-shell', authenticatedShell),
      contentFrame: readElement('content-frame', contentFrame),
      authenticatedRouteContent: readElement('authenticated-route-content', authenticatedRouteContent),
      previewRoot: readElement('preview-root', previewRoot),
      previewScreenShell: readElement('preview-screen-shell', previewScreenShell),
      previewScrollContainer: readElement('preview-scroll-container', previewScrollContainer),
      previewDeepScreenShell: readElement('preview-deep-screen-shell', previewDeepScreenShell),
      previewDeepScrollContainer: readElement('preview-deep-scroll-container', previewDeepScrollContainer),
    },
    ancestorChains: {
      authenticatedShell: ancestorChain('authenticated-shell', authenticatedShell),
      previewRoot: ancestorChain('preview-root', previewRoot),
      previewScreenShell: ancestorChain('preview-screen-shell', previewScreenShell),
    },
    viewportCandidates: viewportCandidates(root),
    scrollContainers: scrollContainers(root),
  };
}

function rectSummary(element: ElementSnapshot | null) {
  if (!element?.rect) return '-';
  return `${Math.round(element.rect.height)} [${Math.round(element.rect.top)}→${Math.round(element.rect.bottom)}]`;
}

function renderOverlay(overlay: HTMLPreElement, snapshot: ViewportSnapshot, count: number) {
  const viewport = snapshot.visualViewport;
  const safe = snapshot.resolvedInsets;
  overlay.textContent = [
    `fitmacros viewport probe #${count}`,
    `${snapshot.reason} · ${snapshot.displayMode} · ${snapshot.visibilityState}`,
    `path ${snapshot.pathname}`,
    `window  inner ${snapshot.window.innerWidth}×${snapshot.window.innerHeight}  outer ${snapshot.window.outerWidth}×${snapshot.window.outerHeight}`,
    `visual  ${viewport ? `${Math.round(viewport.width)}×${Math.round(viewport.height)} top=${Math.round(viewport.offsetTop)} scale=${viewport.scale}` : 'unavailable'}`,
    `document client ${snapshot.document.clientWidth}×${snapshot.document.clientHeight}`,
    `body    ${rectSummary(snapshot.elements.body)}`,
    `#root   ${rectSummary(snapshot.elements.root)}`,
    `expo    ${rectSummary(snapshot.elements.expoRootChild)}`,
    `auth    ${rectSummary(snapshot.elements.authenticatedShell)}  frame ${rectSummary(snapshot.elements.contentFrame)}`,
    `preview ${rectSummary(snapshot.elements.previewRoot)}  screen ${rectSummary(snapshot.elements.previewScreenShell)}  scroll ${rectSummary(snapshot.elements.previewScrollContainer)}`,
    `safe env t/b ${safe.envTop}/${safe.envBottom}  app t/b ${safe.appTop}/${safe.appBottom}  nav ${safe.bottomNavVisualBottomInset}`,
    `attrs standalone=${snapshot.rootAttributes.standalonePwa ?? '-'} ios=${snapshot.rootAttributes.iosStandalonePwa ?? '-'} theme=${snapshot.rootAttributes.theme ?? '-'}`,
  ].join('\n');
}

function createOverlay() {
  const overlay = document.createElement('pre');
  overlay.id = 'fitmacros-viewport-diagnostics';
  overlay.setAttribute('aria-hidden', 'true');
  Object.assign(overlay.style, {
    position: 'fixed',
    top: '4px',
    left: '4px',
    zIndex: '2147483647',
    maxWidth: 'calc(100vw - 8px)',
    maxHeight: '44vh',
    margin: '0',
    padding: '6px 8px',
    overflow: 'hidden',
    borderRadius: '8px',
    background: 'rgba(0, 0, 0, 0.82)',
    color: '#ffffff',
    font: '10px/1.28 ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
    whiteSpace: 'pre-wrap',
    pointerEvents: 'none',
    userSelect: 'none',
  });
  document.body.appendChild(overlay);
  return overlay;
}

export default function GlobalViewportInstrumentation() {
  useEffect(() => {
    const mode = resolveDiagnosticsMode();
    if (mode === 'off') return undefined;

    const snapshots: ViewportSnapshot[] = [];
    const startedAt = new Date().toISOString();
    const overlay = mode === 'overlay' ? createOverlay() : null;
    let sequence = 0;
    let animationFrame = 0;
    let pendingReason = '';
    let lastScrollCaptureAt = 0;

    const api: DiagnosticsApi = {
      version: '2026-10-02',
      enabled: true,
      mode,
      startedAt,
      snapshots,
      capture: (reason = 'manual') => {
        const snapshot = captureSnapshot(++sequence, reason);
        snapshots.push(snapshot);
        if (snapshots.length > MAX_SNAPSHOTS) snapshots.splice(0, snapshots.length - MAX_SNAPSHOTS);
        if (overlay) renderOverlay(overlay, snapshot, snapshots.length);
        return snapshot;
      },
      exportJson: () => JSON.stringify({
        version: api.version,
        startedAt: api.startedAt,
        mode: api.mode,
        snapshots: api.snapshots,
      }, null, 2),
      clear: () => {
        snapshots.splice(0, snapshots.length);
      },
    };

    window.__FITMACROS_VIEWPORT_DIAGNOSTICS__ = api;

    const scheduleCapture = (reason: string, minimumIntervalMs = 0) => {
      const now = Date.now();
      if (reason === 'scroll') {
        if (now - lastScrollCaptureAt < Math.max(minimumIntervalMs, SCROLL_CAPTURE_INTERVAL_MS)) return;
        lastScrollCaptureAt = now;
      }
      pendingReason = reason;
      if (animationFrame) return;
      animationFrame = window.requestAnimationFrame(() => {
        animationFrame = 0;
        const nextReason = pendingReason || 'animation-frame';
        pendingReason = '';
        api.capture(nextReason);
      });
    };

    const handleResize = () => scheduleCapture('window:resize');
    const handleOrientation = () => scheduleCapture('orientationchange');
    const handlePageShow = () => scheduleCapture('pageshow');
    const handleFocus = () => scheduleCapture('window:focus');
    const handleVisibility = () => scheduleCapture(`visibility:${document.visibilityState}`);
    const handleScroll = () => scheduleCapture('scroll', SCROLL_CAPTURE_INTERVAL_MS);
    const handleVisualResize = () => scheduleCapture('visualViewport:resize');
    const handleVisualScroll = () => scheduleCapture('visualViewport:scroll', SCROLL_CAPTURE_INTERVAL_MS);
    const handleDisplayMode = () => scheduleCapture('display-mode:change');

    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleOrientation);
    window.addEventListener('pageshow', handlePageShow);
    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibility);
    document.addEventListener('scroll', handleScroll, true);

    const viewport = window.visualViewport;
    viewport?.addEventListener('resize', handleVisualResize);
    viewport?.addEventListener('scroll', handleVisualScroll);

    const standaloneQuery = window.matchMedia?.('(display-mode: standalone)');
    standaloneQuery?.addEventListener?.('change', handleDisplayMode);

    const observer = new MutationObserver((mutations) => {
      const attributeMutation = mutations.find((mutation) => mutation.type === 'attributes');
      if (attributeMutation?.attributeName) {
        scheduleCapture(`root-attribute:${attributeMutation.attributeName}`);
        return;
      }
      scheduleCapture('dom-change');
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'data-standalone-pwa', 'data-ios-standalone-pwa'],
    });
    const root = document.getElementById('root');
    if (root) observer.observe(root, { childList: true, subtree: true });

    api.capture('mount');
    const launchTimers = [60, 250, 1000].map((delay) => window.setTimeout(
      () => api.capture(`launch+${delay}ms`),
      delay,
    ));

    return () => {
      launchTimers.forEach((timer) => window.clearTimeout(timer));
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
      observer.disconnect();
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleOrientation);
      window.removeEventListener('pageshow', handlePageShow);
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibility);
      document.removeEventListener('scroll', handleScroll, true);
      viewport?.removeEventListener('resize', handleVisualResize);
      viewport?.removeEventListener('scroll', handleVisualScroll);
      standaloneQuery?.removeEventListener?.('change', handleDisplayMode);
      overlay?.remove();
      if (window.__FITMACROS_VIEWPORT_DIAGNOSTICS__ === api) {
        delete window.__FITMACROS_VIEWPORT_DIAGNOSTICS__;
      }
    };
  }, []);

  return null;
}
