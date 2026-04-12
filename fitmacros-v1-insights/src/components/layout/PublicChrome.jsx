import { useEffect, useMemo, useState, useCallback } from 'react';
import { useAuthStore } from '../../stores/authStore';
import { navLinks, mobileNavLinks, footerColumns } from '../../features/public/publicNavConfig';

const PUBLIC_HISTORY_KEY = 'fitmacros.publicHistory';
const MAX_PUBLIC_HISTORY_ITEMS = 24;

const internalPaths = new Set([
  '/', '/login', '/features', '/pricing', '/about', '/contact', '/support',
  '/careers', '/feedback', '/terms', '/privacy', '/cookies', '/faq',
  '/troubleshooting', '/delete-account', '/status',
]);

export default function PublicChrome({ children, onNavigate, currentPath: resolvedPath = '/' }) {
  const currentYear = useMemo(() => new Date().getFullYear(), []);
  const currentPath = resolvedPath || '/';
  const isAuthenticated = Boolean(useAuthStore((state) => state.user));
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const raw = window.sessionStorage.getItem(PUBLIC_HISTORY_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      const hist = Array.isArray(parsed) ? parsed.filter((e) => typeof e === 'string') : [];
      if (hist[hist.length - 1] === currentPath) return;
      window.sessionStorage.setItem(PUBLIC_HISTORY_KEY, JSON.stringify([...hist, currentPath].slice(-MAX_PUBLIC_HISTORY_ITEMS)));
    } catch { /* best-effort */ }
  }, [currentPath]);

  useEffect(() => { setMenuOpen(false); }, [currentPath]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.style.overflow = menuOpen ? 'hidden' : '';
    return () => { document.documentElement.style.overflow = ''; };
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const handler = (e) => { if (e.key === 'Escape') setMenuOpen(false); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [menuOpen]);

  const navigate = useCallback((href) => {
    if (internalPaths.has(href)) {
      onNavigate?.(href);
    } else if (typeof window !== 'undefined') {
      window.location.assign(href);
    }
    setMenuOpen(false);
  }, [onNavigate]);

  function handleLink(e, href) {
    if (!internalPaths.has(href)) return;
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navigate(href);
  }

  const isActive = (href) =>
    href === '/' ? currentPath === '/' : currentPath.startsWith(href);

  return (
    <>
      <style>{globalCSS}</style>
      <div style={shellStyle}>

        {/* MOBILE OVERLAY */}
        <div
          className={menuOpen ? 'fm-overlay fm-overlay-open' : 'fm-overlay'}
          aria-hidden={!menuOpen}
          aria-modal={menuOpen}
          role={menuOpen ? 'dialog' : undefined}
        >
          <div style={overlayInnerStyle}>
            {mobileNavLinks.map((link) => (
              <button
                key={link.href}
                className="fm-mob-link"
                style={isActive(link.href) ? { ...mobileNavLinkStyle, ...mobileNavLinkActiveStyle } : mobileNavLinkStyle}
                onClick={() => navigate(link.href)}
                tabIndex={menuOpen ? 0 : -1}
              >
                <span>{link.label}</span>
                <span style={mobileArrowStyle}>→</span>
              </button>
            ))}
          </div>
          <div style={overlayFooterStyle}>
            <button style={mobileCtaPrimaryStyle} onClick={() => navigate('/login')} tabIndex={menuOpen ? 0 : -1}>
              Start tracking free
            </button>
            <button style={mobileCtaGhostStyle} onClick={() => navigate('/login')} tabIndex={menuOpen ? 0 : -1}>
              Sign in
            </button>
          </div>
        </div>

        {/* HEADER */}
        <header style={headerStyle}>
          <div style={headerInnerStyle}>
            <a href="/" style={brandStyle} onClick={(e) => handleLink(e, '/')}>fitmacros</a>

            <nav className="fm-desktop-nav" style={desktopNavStyle} aria-label="Main navigation">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  style={isActive(link.href) ? { ...navLinkStyle, ...navLinkActiveStyle } : navLinkStyle}
                  onClick={(e) => handleLink(e, link.href)}
                >
                  {link.label}
                </a>
              ))}
            </nav>

            <div style={headerRightStyle}>
              <div className="fm-desktop-ctas" style={desktopCtasStyle}>
                {!isAuthenticated ? (
                  <>
                    <a href="/login" style={signInStyle} onClick={(e) => handleLink(e, '/login')}>Sign in</a>
                    <a href="/login" style={startFreeStyle} onClick={(e) => handleLink(e, '/login')}>Start free</a>
                  </>
                ) : (
                  <a href="/today" style={startFreeStyle} onClick={(e) => { if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); onNavigate?.('/today'); }}>
                    Open app
                  </a>
                )}
              </div>
              <button
                className="fm-hamburger"
                style={hamburgerStyle}
                aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((v) => !v)}
              >
                <span style={{ ...hamLineStyle, ...(menuOpen ? hamLine1OpenStyle : {}) }} />
                <span style={{ ...hamLineStyle, ...(menuOpen ? hamLine2OpenStyle : {}) }} />
                <span style={{ ...hamLineStyle, ...(menuOpen ? hamLine3OpenStyle : {}) }} />
              </button>
            </div>
          </div>
        </header>

        {/* MAIN */}
        <main style={scrollAreaStyle}>
          <div style={currentPath === '/' ? landingContentStyle : contentStyle}>
            {children}
          </div>
        </main>

        {/* FOOTER */}
        <footer style={footerShellStyle}>
          <div className="fm-footer-inner" style={footerInnerStyle}>
            <div style={footerBrandColStyle}>
              <a href="/" style={footerBrandStyle} onClick={(e) => handleLink(e, '/')}>fitmacros</a>
              <p style={footerTaglineStyle}>Macro tracking built for how you actually eat.</p>
              <p style={footerCopyrightStyle}>© {currentYear} fitmacros</p>
            </div>
            <div className="fm-footer-cols" style={footerColsStyle}>
              {footerColumns.map((col) => (
                <div key={col.heading} style={footerColStyle}>
                  <div style={footerColHeadingStyle}>{col.heading}</div>
                  {col.links.map((link) => (
                    <a key={link.href} href={link.href} style={footerLinkStyle} onClick={(e) => handleLink(e, link.href)}>
                      {link.label}
                    </a>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}

const globalCSS = `
  .fm-desktop-nav { display: flex !important; }
  .fm-desktop-ctas { display: flex !important; }
  .fm-hamburger { display: none !important; }
  .fm-overlay {
    position: fixed; inset: 0;
    background: var(--bg);
    z-index: 99;
    display: flex; flex-direction: column;
    transform: translateX(100%);
    transition: transform 0.25s cubic-bezier(0.4,0,0.2,1);
  }
  .fm-overlay-open { transform: translateX(0) !important; }
  .fm-mob-link:hover span:last-child { transform: translateX(4px); }

  @media (max-width: 768px) {
    .fm-desktop-nav { display: none !important; }
    .fm-desktop-ctas { display: none !important; }
    .fm-hamburger { display: flex !important; }
    .fm-footer-inner { flex-direction: column !important; gap: 32px !important; }
    .fm-footer-cols { grid-template-columns: repeat(2, auto) !important; gap: 20px 32px !important; }
  }
`;

const shellStyle = {
  minHeight: 'var(--app-height)', height: 'var(--app-height)',
  background: 'var(--bg)', color: 'var(--text)',
  position: 'relative',
  display: 'grid', gridTemplateRows: 'var(--header-offset-height) minmax(0, 1fr) auto',
  overflow: 'clip',
};

const overlayInnerStyle = {
  flex: 1, overflowY: 'auto',
  padding: '80px 24px 24px',
  display: 'flex', flexDirection: 'column',
};

const overlayFooterStyle = {
  padding: '20px 24px',
  borderTop: '1px solid var(--border)',
  display: 'flex', flexDirection: 'column', gap: 10,
  paddingBottom: 'max(20px, env(safe-area-inset-bottom, 20px))',
};

const mobileNavLinkStyle = {
  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
  padding: '14px 0',
  background: 'none', border: 'none', borderBottom: '1px solid var(--border)',
  color: 'var(--text)', fontSize: 22,
  fontWeight: 'var(--font-weight-medium)', fontFamily: 'inherit',
  textAlign: 'left', cursor: 'pointer', width: '100%', transition: 'color 0.1s',
};

const mobileNavLinkActiveStyle = { color: 'var(--accent)' };

const mobileArrowStyle = {
  fontSize: 16, color: 'var(--text-muted)',
  transition: 'transform 0.15s', display: 'inline-block',
};

const mobileCtaPrimaryStyle = {
  width: '100%', padding: '14px 20px', borderRadius: 12, border: 'none',
  background: 'var(--button-bg)', color: 'var(--button-text)',
  fontSize: 15, fontWeight: 'var(--font-weight-semibold)', fontFamily: 'inherit', cursor: 'pointer',
};

const mobileCtaGhostStyle = {
  width: '100%', padding: '13px 20px', borderRadius: 12,
  border: '1px solid var(--border-strong)', background: 'transparent',
  color: 'var(--text)', fontSize: 15,
  fontWeight: 'var(--font-weight-medium)', fontFamily: 'inherit', cursor: 'pointer',
};

const headerStyle = {
  position: 'relative', height: 'var(--header-offset-height)', paddingTop: 'var(--safe-area-top)',
  background: 'color-mix(in srgb, var(--chrome-surface) 92%, transparent)',
  backdropFilter: 'blur(18px)', WebkitBackdropFilter: 'blur(18px)',
  borderBottom: '1px solid var(--border-strong)', zIndex: 30,
};

const headerInnerStyle = {
  maxWidth: 'var(--content-max-width)', height: '100%', margin: '0 auto',
  padding: '0 max(16px, var(--safe-area-right)) 0 max(16px, var(--safe-area-left))',
  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
  gap: 8, boxSizing: 'border-box',
};

const brandStyle = {
  fontSize: 15, fontWeight: 'var(--font-weight-semibold)',
  color: 'var(--text)', textDecoration: 'none',
  letterSpacing: '-0.01em', whiteSpace: 'nowrap', flexShrink: 0,
};

const desktopNavStyle = {
  alignItems: 'center', gap: 2, flex: 1, justifyContent: 'center',
};

const navLinkStyle = {
  fontSize: 'var(--type-size-body)', fontWeight: 'var(--font-weight-regular)',
  color: 'var(--text-muted)', textDecoration: 'none',
  padding: '6px 10px', borderRadius: 'var(--radius-md)',
  transition: 'background 0.12s, color 0.12s', whiteSpace: 'nowrap',
};

const navLinkActiveStyle = {
  color: 'var(--text)', fontWeight: 'var(--font-weight-medium)',
  background: 'color-mix(in srgb, var(--accent) 6%, var(--surface-elevated))',
};

const headerRightStyle = { display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 };

const desktopCtasStyle = { alignItems: 'center', gap: 8 };

const signInStyle = {
  fontSize: 'var(--type-size-body)', fontWeight: 'var(--font-weight-medium)',
  color: 'var(--text-muted)', textDecoration: 'none',
  padding: '7px 12px', borderRadius: 'var(--radius-md)',
  border: '1px solid var(--border-strong)', whiteSpace: 'nowrap',
};

const startFreeStyle = {
  fontSize: 'var(--type-size-body)', fontWeight: 'var(--font-weight-semibold)',
  color: 'var(--button-text)', textDecoration: 'none',
  padding: '7px 14px', borderRadius: 'var(--radius-md)',
  background: 'var(--button-bg)', whiteSpace: 'nowrap',
};

const hamburgerStyle = {
  flexDirection: 'column', gap: 5, cursor: 'pointer',
  padding: '10px 8px', background: 'none', border: 'none', marginLeft: 4,
};

const hamLineStyle = {
  display: 'block', width: 20, height: 1.5,
  background: 'var(--text)', borderRadius: 2,
  transition: 'transform 0.2s, opacity 0.2s',
};

const hamLine1OpenStyle = { transform: 'translateY(6.5px) rotate(45deg)' };
const hamLine2OpenStyle = { opacity: 0 };
const hamLine3OpenStyle = { transform: 'translateY(-6.5px) rotate(-45deg)' };

const scrollAreaStyle = {
  position: 'relative', minHeight: 0, height: '100%',
  overflowY: 'auto', overscrollBehavior: 'contain',
  WebkitOverflowScrolling: 'touch', touchAction: 'pan-y pinch-zoom', overflowX: 'hidden',
};

const contentStyle = {
  maxWidth: 'var(--content-max-width)', margin: '0 auto',
  paddingTop: 'var(--space-3)',
  paddingRight: 'max(14px, var(--safe-area-right))',
  paddingBottom: 'max(16px, var(--safe-area-bottom))',
  paddingLeft: 'max(14px, var(--safe-area-left))',
  boxSizing: 'border-box', display: 'grid', gap: 'var(--space-3)',
};

const landingContentStyle = { width: '100%', boxSizing: 'border-box' };

const footerShellStyle = {
  background: 'color-mix(in srgb, var(--chrome-surface) 94%, transparent)',
  backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)',
  borderTop: '1px solid var(--border-strong)',
  paddingBottom: 'var(--safe-area-bottom)',
};

const footerInnerStyle = {
  maxWidth: 'var(--content-max-width)', margin: '0 auto',
  padding: '40px max(20px, var(--safe-area-right)) 36px max(20px, var(--safe-area-left))',
  display: 'flex', flexDirection: 'row', gap: 48,
  boxSizing: 'border-box', alignItems: 'flex-start',
};

const footerBrandColStyle = { display: 'grid', gap: 8, minWidth: 160, flexShrink: 0 };

const footerBrandStyle = {
  fontSize: 15, fontWeight: 'var(--font-weight-semibold)',
  color: 'var(--text)', textDecoration: 'none', letterSpacing: '-0.01em',
};

const footerTaglineStyle = {
  margin: 0, fontSize: 'var(--type-size-body)',
  color: 'var(--text-muted)', lineHeight: 'var(--line-height-relaxed)', maxWidth: 200,
};

const footerCopyrightStyle = {
  margin: 0, fontSize: 'var(--type-size-caption)',
  color: 'var(--text-muted)', opacity: 0.7, marginTop: 4,
};

const footerColsStyle = {
  display: 'grid', gridTemplateColumns: 'repeat(4, auto)',
  gap: '24px 40px', flex: 1, justifyContent: 'flex-end',
};

const footerColStyle = { display: 'grid', gap: 10, alignContent: 'start' };

const footerColHeadingStyle = {
  fontSize: 'var(--type-size-caption)', fontWeight: 'var(--font-weight-semibold)',
  letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--text)', marginBottom: 2,
};

const footerLinkStyle = {
  fontSize: 'var(--type-size-body)', color: 'var(--text-muted)',
  textDecoration: 'none', lineHeight: 'var(--line-height-tight)',
};
