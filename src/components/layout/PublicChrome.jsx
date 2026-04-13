import { useEffect, useMemo, useState, useCallback } from 'react';
import { useAuthStore } from '../../stores/authStore';
import { topNavLinks, mobileNavLinks, footerColumns } from '../../features/public/publicNavConfig';

const PUBLIC_HISTORY_KEY = 'fitmacros.publicHistory';
const MAX_PUBLIC_HISTORY_ITEMS = 24;

const internalPaths = new Set([
  '/', '/login', '/features', '/pricing', '/about', '/contact', '/support',
  '/careers', '/feedback', '/terms', '/privacy', '/cookies', '/faq',
  '/troubleshooting', '/delete-account', '/status', '/articles', '/roadmap',
]);

export default function PublicChrome({ children, onNavigate, currentPath: resolvedPath = '/' }) {
  const currentYear = useMemo(() => new Date().getFullYear(), []);
  const currentPath = resolvedPath || '/';
  const isAuthenticated = Boolean(useAuthStore((state) => state.user));
  const [menuOpen, setMenuOpen] = useState(false);

  /* ── Session history (best-effort) ────────────────────────────────────── */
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

  /* ── Close menu on route change ───────────────────────────────────────── */
  useEffect(() => { setMenuOpen(false); }, [currentPath]);

  /* ── Lock document scroll while mobile overlay is open ─────────────── */
  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.style.overflow = menuOpen ? 'hidden' : '';
    return () => { document.documentElement.style.overflow = ''; };
  }, [menuOpen]);

  /* ── Escape key closes menu ───────────────────────────────────────────── */
  useEffect(() => {
    if (!menuOpen) return;
    const handler = (e) => { if (e.key === 'Escape') setMenuOpen(false); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [menuOpen]);

  /* ── Navigation helper ────────────────────────────────────────────────── */
  const navigate = useCallback((href) => {
    if (internalPaths.has(href)) {
      onNavigate?.(href);
    } else if (typeof window !== 'undefined') {
      window.location.assign(href);
    }
    setMenuOpen(false);
  }, [onNavigate]);

  function handleLink(event, href) {
    if (!internalPaths.has(href)) return;
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(href);
  }

  const isActive = (href) =>
    href === '/' ? currentPath === '/' : currentPath.startsWith(href);

  return (
    <>
      <style>{css}</style>
      {/* Shell: fixed to viewport height, flex column */}
      <div style={shellStyle}>

        {/* MOBILE OVERLAY */}
        <div className={menuOpen ? 'fm-overlay fm-overlay-open' : 'fm-overlay'} aria-hidden={!menuOpen}>
          <div style={overlayInnerStyle}>
            {mobileNavLinks.map((link) => (
              <button
                key={link.href}
                style={isActive(link.href) ? { ...mobLinkStyle, color: 'var(--text)' } : mobLinkStyle}
                onClick={() => navigate(link.href)}
                tabIndex={menuOpen ? 0 : -1}
              >
                <span>{link.label}</span>
                <span style={{ fontSize: 16, color: 'var(--text-muted)', display: 'inline-block' }}>→</span>
              </button>
            ))}
          </div>
          <div style={overlayFooterStyle}>
            <button style={mobCtaPrimaryStyle} onClick={() => navigate('/login')} tabIndex={menuOpen ? 0 : -1}>
              Start tracking free
            </button>
            <button style={mobCtaGhostStyle} onClick={() => navigate('/login')} tabIndex={menuOpen ? 0 : -1}>
              Sign in
            </button>
          </div>
        </div>

        {/* HEADER */}
        <header style={headerStyle}>
          <div style={headerInnerStyle}>
            <a href="/" style={brandStyle} onClick={(e) => handleLink(e, '/')}>fitmacros</a>

            <nav className="fm-desktop-nav" style={desktopNavStyle} aria-label="Main navigation">
              {topNavLinks.map((link) => (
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
                  <a href="/login" style={ctaStyle} onClick={(e) => handleLink(e, '/login')}>Sign in</a>
                ) : (
                  <a href="/today" style={ctaStyle} onClick={(e) => {
                    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                    e.preventDefault(); onNavigate?.('/today');
                  }}>Open app</a>
                )}
              </div>
              <button
                className="fm-hamburger"
                style={hamburgerStyle}
                aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((v) => !v)}
              >
                <span style={{ ...hamLineStyle, ...(menuOpen ? hamLine1Open : {}) }} />
                <span style={{ ...hamLineStyle, ...(menuOpen ? hamLine2Open : {}) }} />
                <span style={{ ...hamLineStyle, ...(menuOpen ? hamLine3Open : {}) }} />
              </button>
            </div>
          </div>
        </header>

        {/* SCROLL AREA — flex:1, overflowY auto, flex column inside to push footer down */}
        <div style={scrollAreaStyle}>
          <div style={scrollInnerStyle}>
            {/* Page content — full width, each page handles its own max-width */}
            <main style={mainContentStyle}>{children}</main>

            {/* FOOTER */}
            <footer style={footerStyle}>
              <div style={innerStyle}>
                <div className="fm-footer-grid" style={footerGridStyle}>
                  <div style={{ display: 'grid', gap: 12 }}>
                    <a href="/" style={brandStyle} onClick={(e) => handleLink(e, '/')}>fitmacros</a>
                    <p style={footerBodyStyle}>Macro tracking built for how you actually eat.</p>
                    <p style={footerMetaStyle}>Official social channels will appear here once they are live.</p>
                  </div>
                  {footerColumns.map((column) => (
                    <div key={column.heading} style={{ display: 'grid', gap: 10 }}>
                      <div style={footerHeadingStyle}>{column.heading}</div>
                      <div style={{ display: 'grid', gap: 10 }}>
                        {column.links.map((link) => (
                          <a key={link.href} href={link.href} style={footerLinkStyle} onClick={(e) => handleLink(e, link.href)}>{link.label}</a>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div style={bottomBarStyle}>
                <div style={{ ...innerStyle, display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
                  <span style={footerMetaStyle}>© {currentYear} fitmacros</span>
                  <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                    {[['Terms', '/terms'], ['Privacy', '/privacy'], ['Cookies', '/cookies']].map(([label, href]) => (
                      <a key={href} href={href} style={footerLinkStyle} onClick={(e) => handleLink(e, href)}>{label}</a>
                    ))}
                  </div>
                </div>
              </div>
            </footer>
          </div>
        </div>
      </div>
    </>
  );
}

// ── CSS ───────────────────────────────────────────────────────────────────────
const css = `
  .fm-desktop-nav { display: flex !important; }
  .fm-desktop-ctas { display: flex !important; }
  .fm-hamburger { display: none !important; }
  .fm-overlay {
    position: fixed; inset: 0; background: var(--bg); z-index: 99;
    display: flex; flex-direction: column;
    transform: translateX(100%);
    transition: transform 0.25s cubic-bezier(0.4,0,0.2,1);
  }
  .fm-overlay-open { transform: translateX(0) !important; }

  .fm-footer-grid {
    display: grid !important;
    grid-template-columns: 1.35fr repeat(4, minmax(0, 1fr)) !important;
    gap: 28px !important;
  }

  @media (max-width: 900px) {
    .fm-desktop-nav { display: none !important; }
    .fm-desktop-ctas { display: none !important; }
    .fm-hamburger { display: flex !important; }
    .fm-footer-grid {
      grid-template-columns: 1fr 1fr !important;
      gap: 20px 12px !important;
    }
  }
  @media (max-width: 640px) {
    .fm-footer-grid { grid-template-columns: 1fr !important; }
  }
`;

// ── SHELL — flex column, fills viewport, overflow hidden on the shell itself ─
const shellStyle = {
  height: 'var(--app-height)',
  background: 'var(--bg)',
  color: 'var(--text)',
  display: 'flex',
  flexDirection: 'column',
  overflow: 'hidden',
};

// ── HEADER ────────────────────────────────────────────────────────────────────
const headerStyle = {
  height: 'var(--header-offset-height)',
  paddingTop: 'var(--safe-area-top)',
  flexShrink: 0,
  background: 'color-mix(in srgb, var(--bg) 92%, transparent)',
  backdropFilter: 'blur(12px)',
  WebkitBackdropFilter: 'blur(12px)',
  borderBottom: '1px solid var(--border)',
  zIndex: 30,
};
const headerInnerStyle = {
  maxWidth: 'var(--public-content-max-width)',
  height: '100%',
  margin: '0 auto',
  padding: '0 max(16px, var(--safe-area-right)) 0 max(16px, var(--safe-area-left))',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 8,
  boxSizing: 'border-box',
};
const brandStyle = { fontSize: 16, fontWeight: 700, letterSpacing: '-0.02em', color: 'var(--text)', textDecoration: 'none', lineHeight: 1, flexShrink: 0 };
const desktopNavStyle = { alignItems: 'center', gap: 26, flex: 1, justifyContent: 'center' };
const navLinkStyle = { fontSize: 15, color: 'var(--text-muted)', textDecoration: 'none', padding: '8px 11px', borderRadius: 'var(--radius-md)', transition: 'background 0.12s, color 0.12s', whiteSpace: 'nowrap' };
const navLinkActiveStyle = { color: 'var(--text)', fontWeight: 'var(--font-weight-medium)', background: 'color-mix(in srgb, var(--accent) 6%, var(--surface-elevated))' };
const headerRightStyle = { display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 };
const desktopCtasStyle = { alignItems: 'center', gap: 8 };
const ctaStyle = { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: '10px 18px', borderRadius: 10, border: '1px solid var(--border-strong)', color: 'var(--text)', textDecoration: 'none', fontSize: 14, fontWeight: 600, whiteSpace: 'nowrap' };
const hamburgerStyle = { flexDirection: 'column', gap: 5, cursor: 'pointer', padding: '10px 8px', background: 'none', border: 'none' };
const hamLineStyle = { display: 'block', width: 20, height: 1.5, background: 'var(--text)', borderRadius: 2, transition: 'transform 0.2s, opacity 0.2s' };
const hamLine1Open = { transform: 'translateY(6.5px) rotate(45deg)' };
const hamLine2Open = { opacity: 0 };
const hamLine3Open = { transform: 'translateY(-6.5px) rotate(-45deg)' };

// ── MOBILE OVERLAY ────────────────────────────────────────────────────────────
const overlayInnerStyle = { flex: 1, overflowY: 'auto', padding: '80px 24px 24px', display: 'flex', flexDirection: 'column' };
const overlayFooterStyle = { padding: '20px 24px', borderTop: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 10, paddingBottom: 'max(20px, env(safe-area-inset-bottom, 20px))' };
const mobLinkStyle = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 0', background: 'none', border: 'none', borderBottom: '1px solid var(--border)', color: 'var(--text-muted)', fontSize: 22, fontWeight: 'var(--font-weight-medium)', fontFamily: 'inherit', textAlign: 'left', cursor: 'pointer', width: '100%' };
const mobCtaPrimaryStyle = { width: '100%', padding: '14px', borderRadius: 12, border: 'none', background: 'var(--button-bg)', color: 'var(--button-text)', fontSize: 15, fontWeight: 'var(--font-weight-semibold)', fontFamily: 'inherit', cursor: 'pointer' };
const mobCtaGhostStyle = { width: '100%', padding: '13px', borderRadius: 12, border: '1px solid var(--border-strong)', background: 'transparent', color: 'var(--text)', fontSize: 15, fontWeight: 'var(--font-weight-medium)', fontFamily: 'inherit', cursor: 'pointer' };

// ── SCROLL AREA — flex:1, overflow-y auto, flex column inside ─────────────────
const scrollAreaStyle = {
  flex: 1,
  minHeight: 0,
  overflowY: 'auto',
  overflowX: 'hidden',
  overscrollBehavior: 'contain',
  WebkitOverflowScrolling: 'touch',
  touchAction: 'pan-y pinch-zoom',
};

// scrollInnerStyle: flex column with min-height 100% so footer is always at bottom
const scrollInnerStyle = {
  minHeight: '100%',
  display: 'flex',
  flexDirection: 'column',
};

// Main content — full width, flex:1 pushes footer down on short pages
const mainContentStyle = { width: '100%', flex: 1 };

// ── Shared inner max-width wrapper ────────────────────────────────────────────
const innerStyle = { width: '100%', maxWidth: 'var(--public-content-max-width)', margin: '0 auto', padding: '0 max(16px, env(safe-area-inset-right, 16px)) 0 max(16px, env(safe-area-inset-left, 16px))', boxSizing: 'border-box' };

// ── FOOTER ────────────────────────────────────────────────────────────────────
const footerStyle = { width: '100%', borderTop: '1px solid var(--border)', background: 'var(--bg)', flexShrink: 0 };
const footerGridStyle = { padding: '40px 0' }; // grid layout controlled by .fm-footer-grid CSS class
const footerHeadingStyle = { fontSize: 12, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text)' };
const footerLinkStyle = { fontSize: 14, lineHeight: 1.5, color: 'var(--text-muted)', textDecoration: 'none' };
const footerBodyStyle = { margin: 0, fontSize: 15, lineHeight: 1.7, color: 'var(--type-color-page-description)', maxWidth: 260 };
const footerMetaStyle = { fontSize: 12, lineHeight: 1.6, color: 'var(--text-muted)' };
const bottomBarStyle = { width: '100%', borderTop: '1px solid var(--border)', padding: '14px 0' };
