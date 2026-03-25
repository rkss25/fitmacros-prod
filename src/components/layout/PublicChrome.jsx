import { typography } from '../../styles/typography';
import { useMemo } from 'react';

const internalPaths = new Set([
  '/',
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

export default function PublicChrome({
  children,
  onNavigate,
}) {
  const currentYear = useMemo(() => new Date().getFullYear(), []);

  function handleInternalNavigation(event, href) {
    if (!internalPaths.has(href)) {
      return;
    }

    if (event.defaultPrevented) {
      return;
    }

    if (event.button !== 0) {
      return;
    }

    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }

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
        </div>
      </header>

      <main style={scrollAreaStyle}>
        <div style={contentInnerStyle}>{children}</div>
      </main>

      <footer style={footerShellStyle}>
        <div style={footerInnerStyle}>
          <div style={footerLineStyle}>
            © {currentYear} fitmacros{' '}
            <a
              href="/about"
              style={footerLinkStyle}
              onClick={(event) => handleInternalNavigation(event, '/about')}
            >
              About
            </a>{' '}
            <a
              href="/contact"
              style={footerLinkStyle}
              onClick={(event) => handleInternalNavigation(event, '/contact')}
            >
              Contact
            </a>{' '}
            <a
              href="/support"
              style={footerLinkStyle}
              onClick={(event) => handleInternalNavigation(event, '/support')}
            >
              Support
            </a>{' '}
            <a
              href="/careers"
              style={footerLinkStyle}
              onClick={(event) => handleInternalNavigation(event, '/careers')}
            >
              Careers
            </a>
          </div>
          <div style={footerLineStyle}>
            <a
              href="/feedback"
              style={footerLinkStyle}
              onClick={(event) => handleInternalNavigation(event, '/feedback')}
            >
              Feedback
            </a>{' '}
            <a
              href="/terms"
              style={footerLinkStyle}
              onClick={(event) => handleInternalNavigation(event, '/terms')}
            >
              Terms
            </a>{' '}
            <a
              href="/privacy"
              style={footerLinkStyle}
              onClick={(event) => handleInternalNavigation(event, '/privacy')}
            >
              Privacy
            </a>{' '}
            <a
              href="/cookies"
              style={footerLinkStyle}
              onClick={(event) => handleInternalNavigation(event, '/cookies')}
            >
              Cookies
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

const shellStyle = {
  height: 'var(--app-height)',
  background: 'var(--bg)',
  color: 'var(--text)',
  position: 'relative',
  overflow: 'hidden',
};

const fixedHeaderStyle = {
  position: 'absolute',
  top: 0,
  left: 0,
  right: 0,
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
  padding:
    '0 max(12px, var(--safe-area-right)) 0 max(12px, var(--safe-area-left))',
  display: 'flex',
  alignItems: 'center',
  boxSizing: 'border-box',
};

const brandLinkStyle = {
  ...typography.brand,
  textDecoration: 'none',
  whiteSpace: 'nowrap',
  color: 'var(--text)',
};



const scrollAreaStyle = {
  position: 'absolute',
  top: 'var(--header-offset-height)',
  left: 0,
  right: 0,
  bottom: 'max(var(--public-footer-total-height), var(--keyboard-inset-height))',
  overflowY: 'auto',
  overscrollBehavior: 'contain',
  WebkitOverflowScrolling: 'touch',
  overflowX: 'hidden',
  minHeight: 0,
  touchAction: 'pan-y pinch-zoom',
};

const contentInnerStyle = {
  maxWidth: 'var(--content-max-width)',
  margin: '0 auto',
  paddingTop: 'var(--content-top-gap)',
  paddingRight: 'max(14px, var(--safe-area-right))',
  paddingBottom:
    'max(16px, var(--safe-area-bottom), calc(var(--keyboard-inset-height) + 16px))',
  paddingLeft: 'max(14px, var(--safe-area-left))',
  boxSizing: 'border-box',
};

const footerShellStyle = {
  position: 'fixed',
  left: 0,
  right: 0,
  bottom: 0,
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
