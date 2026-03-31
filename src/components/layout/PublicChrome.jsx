import { useEffect, useMemo } from 'react';

import PublicBackButton from './PublicBackButton';
import { typography } from '../../styles/typography';
import { useAuthStore } from '../../stores/authStore';

const internalPaths = new Set([
  '/',
  '/login',
  '/features',
  '/pricing',
  '/about',
  '/contact',
  '/support',
  '/careers',
  '/feedback',
  '/terms',
  '/privacy',
  '/cookies',
  '/faq',
  '/troubleshooting',
  '/delete-account',
  '/status',
]);

const PUBLIC_HISTORY_KEY = 'fitmacros.publicHistory';
const MAX_PUBLIC_HISTORY_ITEMS = 24;

export default function PublicChrome({ children, onNavigate, currentPath: resolvedPath = '/' }) {
  const currentYear = useMemo(() => new Date().getFullYear(), []);
  const currentPath = resolvedPath || '/';
  const isLanding = currentPath === '/';
  const isLoginPage = currentPath === '/login';
  const isGrowthPage = currentPath === '/features' || currentPath === '/pricing';
  const isAuthenticated = Boolean(useAuthStore((state) => state.user));
  const showHeaderBackButton = isAuthenticated && isGrowthPage;
  const showBackButton = !isLanding && !showHeaderBackButton;

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    try {
      const rawHistory = window.sessionStorage.getItem(PUBLIC_HISTORY_KEY);
      const parsedHistory = rawHistory ? JSON.parse(rawHistory) : [];
      const publicHistory = Array.isArray(parsedHistory)
        ? parsedHistory.filter((entry) => typeof entry === 'string')
        : [];

      if (publicHistory[publicHistory.length - 1] === currentPath) {
        return;
      }

      const nextHistory = [...publicHistory, currentPath].slice(-MAX_PUBLIC_HISTORY_ITEMS);
      window.sessionStorage.setItem(PUBLIC_HISTORY_KEY, JSON.stringify(nextHistory));
    } catch {
      // sessionStorage is best-effort only for public back navigation.
    }
  }, [currentPath]);

  function handleInternalNavigation(event, href) {
    if (!internalPaths.has(href)) return;
    if (event.defaultPrevented) return;
    if (event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onNavigate?.(href);
  }

  return (
    <div style={shellStyle}>
      <header style={fixedHeaderStyle}>
        <div style={headerInnerStyle}>
          <a
            href="/"
            style={brandLinkStyle}
            onClick={(event) => handleInternalNavigation(event, '/')}
          >
            fitmacros
          </a>

          {showHeaderBackButton ? (
            <PublicBackButton
              currentPath={currentPath}
              fallbackHref="/today"
              onNavigate={onNavigate}
            />
          ) : !isLoginPage ? (
            <a
              href="/login"
              style={signInLinkStyle}
              onClick={(event) => handleInternalNavigation(event, '/login')}
            >
              Sign in
            </a>
          ) : null}
        </div>
      </header>

      <main style={scrollAreaStyle}>
        <div style={isLanding ? landingContentInnerStyle : contentInnerStyle}>
          {showBackButton ? (
            <div style={utilityRowStyle}>
              <PublicBackButton
                currentPath={currentPath}
                fallbackHref="/"
                onNavigate={onNavigate}
              />
            </div>
          ) : null}
          {children}
        </div>
      </main>

      <footer style={footerShellStyle}>
        <div style={footerInnerStyle}>
          <div style={footerLineStyle}>
            © {currentYear} fitmacros{' '}
            <a href="/features" style={footerLinkStyle} onClick={(e) => handleInternalNavigation(e, '/features')}>Features</a>{' '}
            <a href="/pricing" style={footerLinkStyle} onClick={(e) => handleInternalNavigation(e, '/pricing')}>Pricing</a>{' '}
            <a href="/about" style={footerLinkStyle} onClick={(e) => handleInternalNavigation(e, '/about')}>About</a>{' '}
            <a href="/contact" style={footerLinkStyle} onClick={(e) => handleInternalNavigation(e, '/contact')}>Contact</a>
          </div>
          <div style={footerLineStyle}>
            <a href="/feedback" style={footerLinkStyle} onClick={(e) => handleInternalNavigation(e, '/feedback')}>Feedback</a>{' '}
            <a href="/terms" style={footerLinkStyle} onClick={(e) => handleInternalNavigation(e, '/terms')}>Terms</a>{' '}
            <a href="/privacy" style={footerLinkStyle} onClick={(e) => handleInternalNavigation(e, '/privacy')}>Privacy</a>{' '}
            <a href="/cookies" style={footerLinkStyle} onClick={(e) => handleInternalNavigation(e, '/cookies')}>Cookies</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

const shellStyle = {
  minHeight: 'var(--app-height)',
  height: 'var(--app-height)',
  background: 'var(--bg)',
  color: 'var(--text)',
  position: 'relative',
  display: 'grid',
  gridTemplateRows:
    'var(--header-offset-height) minmax(0, 1fr) var(--public-footer-total-height)',
  overflow: 'clip',
};

const fixedHeaderStyle = {
  position: 'relative',
  height: 'var(--header-offset-height)',
  paddingTop: 'var(--safe-area-top)',
  background: 'color-mix(in srgb, var(--chrome-surface) 92%, transparent)',
  backdropFilter: 'blur(18px)',
  WebkitBackdropFilter: 'blur(18px)',
  borderBottom: '1px solid var(--border-strong)',
  zIndex: 30,
};

const headerInnerStyle = {
  maxWidth: 'var(--content-max-width)',
  height: '100%',
  margin: '0 auto',
  padding: '0 max(12px, var(--safe-area-right)) 0 max(12px, var(--safe-area-left))',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  boxSizing: 'border-box',
};

const brandLinkStyle = {
  ...typography.brand,
  textDecoration: 'none',
  whiteSpace: 'nowrap',
  color: 'var(--text)',
};

const signInLinkStyle = {
  fontSize: 'var(--type-size-label)',
  fontWeight: 'var(--font-weight-medium)',
  color: 'var(--text-muted)',
  textDecoration: 'none',
  minHeight: '44px',
  display: 'inline-flex',
  alignItems: 'center',
  padding: '0 var(--space-2)',
};

const scrollAreaStyle = {
  position: 'relative',
  minHeight: 0,
  height: '100%',
  overflowY: 'auto',
  overscrollBehavior: 'contain',
  WebkitOverflowScrolling: 'touch',
  touchAction: 'pan-y pinch-zoom',
  overflowX: 'hidden',
};

const contentInnerStyle = {
  maxWidth: 'var(--content-max-width)',
  margin: '0 auto',
  paddingTop: 'var(--space-3)',
  paddingRight: 'max(14px, var(--safe-area-right))',
  paddingBottom: 'max(16px, var(--safe-area-bottom))',
  paddingLeft: 'max(14px, var(--safe-area-left))',
  boxSizing: 'border-box',
  display: 'grid',
  gap: 'var(--space-3)',
};

const landingContentInnerStyle = {
  maxWidth: 'var(--content-max-width)',
  margin: '0 auto',
  paddingTop: 'var(--space-2)',
  paddingRight: 'max(14px, var(--safe-area-right))',
  paddingBottom: 'max(24px, var(--safe-area-bottom))',
  paddingLeft: 'max(14px, var(--safe-area-left))',
  boxSizing: 'border-box',
};

const utilityRowStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-start',
};

const footerShellStyle = {
  position: 'relative',
  minHeight: 'var(--public-footer-total-height)',
  paddingBottom: 'var(--safe-area-bottom)',
  background: 'color-mix(in srgb, var(--chrome-surface) 94%, transparent)',
  backdropFilter: 'blur(20px)',
  WebkitBackdropFilter: 'blur(20px)',
  borderTop: '1px solid var(--border-strong)',
  zIndex: 40,
};

const footerInnerStyle = {
  maxWidth: 'var(--content-max-width)',
  minHeight: 'var(--public-footer-height)',
  margin: '0 auto',
  padding: '6px max(8px, var(--safe-area-right)) 7px max(8px, var(--safe-area-left))',
  display: 'grid',
  alignContent: 'center',
  justifyItems: 'center',
  gap: 2,
  textAlign: 'center',
  boxSizing: 'border-box',
};

const footerLineStyle = {
  ...typography.controlMuted,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 8,
  flexWrap: 'nowrap',
  whiteSpace: 'nowrap',
  lineHeight: 'var(--line-height-tight)',
  color: 'var(--text-muted-ui)',
};

const footerLinkStyle = {
  color: 'var(--text-muted)',
  textDecoration: 'none',
};
