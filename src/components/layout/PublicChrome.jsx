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

  const isLanding = currentPath === '/';

  return (
    <>
      <style>{globalCSS}</style>
      {/* Shell: header fixed height, main takes remaining space as flex column */}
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
                  <a href="/login" style={signInStyle} onClick={(e) => handleLink(e, '/login')}>Sign in</a>
                ) : (
                  <a href="/today" style={signInStyle} onClick={(e) => {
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

        {/* SCROLL AREA — flex column so footer is pushed to bottom on short pages */}
        <div style={scrollAreaStyle}>
          <div style={scrollInnerStyle}>
            {/* Page content */}
            <div style={isLanding ? landingWrapStyle : contentWrapStyle}>
              {children}
            </div>

            {/* FOOTER — inside flex column, grows to push down, scrolls naturally */}
            <footer style={footerStyle}>
              <div className="fm-footer-inner" style={footerInnerStyle}>
                {/* Brand + social */}
                <div style={footerBrandColStyle}>
                  <a href="/" style={footerBrandStyle} onClick={(e) => handleLink(e, '/')}>fitmacros</a>
                  <p style={footerTaglineStyle}>Macro tracking built for how you actually eat.</p>
                  <div style={socialRowStyle}>
                    {socialLinks.map((s) => (
                      <a key={s.label} href={s.href} style={socialLinkStyle} aria-label={s.label} title={s.label}>
                        <s.icon />
                      </a>
                    ))}
                  </div>
                </div>

                {/* Link columns */}
                <div className="fm-footer-cols" style={footerColsStyle}>
                  {footerColumns.map((col) => (
                    <div key={col.heading} style={footerColStyle}>
                      <div style={footerColHeadStyle}>{col.heading}</div>
                      {col.links.map((link) => (
                        <a key={link.href} href={link.href} style={footerLinkStyle} onClick={(e) => handleLink(e, link.href)}>
                          {link.label}
                        </a>
                      ))}
                    </div>
                  ))}
                </div>
              </div>

              {/* Bottom bar */}
              <div style={footerBottomStyle}>
                <div style={footerBottomInnerStyle}>
                  <span style={copyrightStyle}>© {currentYear} fitmacros</span>
                  <div style={{ display: 'flex', gap: 16 }}>
                    {[['Terms', '/terms'], ['Privacy', '/privacy'], ['Cookies', '/cookies']].map(([l, h]) => (
                      <a key={h} href={h} style={bottomLinkStyle} onClick={(e) => handleLink(e, h)}>{l}</a>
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

// ── SOCIAL ICONS ──────────────────────────────────────────────────────────────
function InstagramIcon() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" stroke="none"/></svg>;
}
function XIcon() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.73-8.835L1.254 2.25H8.08l4.253 5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>;
}
function FacebookIcon() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>;
}
function YouTubeIcon() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46A2.78 2.78 0 0 0 1.46 6.42 29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.95 1.96C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.96-1.96A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58zM9.75 15.02V8.98L15.5 12l-5.75 3.02z"/></svg>;
}

const socialLinks = [
  { label: 'Instagram', href: '#', icon: InstagramIcon },
  { label: 'X', href: '#', icon: XIcon },
  { label: 'Facebook', href: '#', icon: FacebookIcon },
  { label: 'YouTube', href: '#', icon: YouTubeIcon },
];

// ── CSS ───────────────────────────────────────────────────────────────────────
const globalCSS = `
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

  /* Footer: desktop = single row, mobile = brand above, 2-col links below */
  .fm-footer-inner {
    display: grid !important;
    grid-template-columns: 180px 1fr !important;
    gap: 48px !important;
    align-items: start !important;
  }
  .fm-footer-cols {
    display: grid !important;
    grid-template-columns: repeat(4, 1fr) !important;
    gap: 0 16px !important;
  }

  @media (max-width: 768px) {
    .fm-desktop-nav { display: none !important; }
    .fm-desktop-ctas { display: none !important; }
    .fm-hamburger { display: flex !important; }
    .fm-footer-inner {
      grid-template-columns: 1fr !important;
      gap: 28px !important;
    }
    .fm-footer-cols {
      grid-template-columns: repeat(2, 1fr) !important;
      gap: 20px 12px !important;
    }
  }
`;

// ── SHELL — flex column so header is fixed height and scroll area fills rest ──
const shellStyle = {
  height: 'var(--app-height)',
  background: 'var(--bg)', color: 'var(--text)',
  display: 'flex', flexDirection: 'column',
  overflow: 'hidden',
};

// ── OVERLAY ───────────────────────────────────────────────────────────────────
const overlayInnerStyle = { flex: 1, overflowY: 'auto', padding: '80px 24px 24px', display: 'flex', flexDirection: 'column' };
const overlayFooterStyle = { padding: '20px 24px', borderTop: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 10, paddingBottom: 'max(20px, env(safe-area-inset-bottom, 20px))' };
const mobLinkStyle = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 0', background: 'none', border: 'none', borderBottom: '1px solid var(--border)', color: 'var(--text-muted)', fontSize: 22, fontWeight: 'var(--font-weight-medium)', fontFamily: 'inherit', textAlign: 'left', cursor: 'pointer', width: '100%' };
const mobCtaPrimaryStyle = { width: '100%', padding: '14px', borderRadius: 12, border: 'none', background: 'var(--button-bg)', color: 'var(--button-text)', fontSize: 15, fontWeight: 'var(--font-weight-semibold)', fontFamily: 'inherit', cursor: 'pointer' };
const mobCtaGhostStyle = { width: '100%', padding: '13px', borderRadius: 12, border: '1px solid var(--border-strong)', background: 'transparent', color: 'var(--text)', fontSize: 15, fontWeight: 'var(--font-weight-medium)', fontFamily: 'inherit', cursor: 'pointer' };

// ── HEADER ────────────────────────────────────────────────────────────────────
const headerStyle = {
  height: 'var(--header-offset-height)', paddingTop: 'var(--safe-area-top)', flexShrink: 0,
  background: 'color-mix(in srgb, var(--chrome-surface) 92%, transparent)',
  backdropFilter: 'blur(18px)', WebkitBackdropFilter: 'blur(18px)',
  borderBottom: '1px solid var(--border-strong)', zIndex: 30,
};
const headerInnerStyle = {
  maxWidth: 'var(--public-content-max-width)', height: '100%', margin: '0 auto',
  padding: '0 max(20px, var(--safe-area-right)) 0 max(20px, var(--safe-area-left))',
  display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, boxSizing: 'border-box',
};
const brandStyle = { fontSize: 15, fontWeight: 'var(--font-weight-semibold)', color: 'var(--text)', textDecoration: 'none', letterSpacing: '-0.01em', flexShrink: 0 };
const desktopNavStyle = { alignItems: 'center', gap: 2, flex: 1, justifyContent: 'center' };
const navLinkStyle = { fontSize: 'var(--type-size-body)', color: 'var(--text-muted)', textDecoration: 'none', padding: '6px 11px', borderRadius: 'var(--radius-md)', transition: 'background 0.12s, color 0.12s', whiteSpace: 'nowrap' };
const navLinkActiveStyle = { color: 'var(--text)', fontWeight: 'var(--font-weight-medium)', background: 'color-mix(in srgb, var(--accent) 6%, var(--surface-elevated))' };
const headerRightStyle = { display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 };
const desktopCtasStyle = { alignItems: 'center', gap: 8 };
const signInStyle = { fontSize: 'var(--type-size-body)', color: 'var(--text-muted)', textDecoration: 'none', padding: '7px 13px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-strong)', whiteSpace: 'nowrap' };
const hamburgerStyle = { flexDirection: 'column', gap: 5, cursor: 'pointer', padding: '10px 8px', background: 'none', border: 'none' };
const hamLineStyle = { display: 'block', width: 20, height: 1.5, background: 'var(--text)', borderRadius: 2, transition: 'transform 0.2s, opacity 0.2s' };
const hamLine1Open = { transform: 'translateY(6.5px) rotate(45deg)' };
const hamLine2Open = { opacity: 0 };
const hamLine3Open = { transform: 'translateY(-6.5px) rotate(-45deg)' };

// ── SCROLL AREA — flex:1, overflow-y auto, flex column inside ─────────────────
const scrollAreaStyle = {
  flex: 1, minHeight: 0,
  overflowY: 'auto', overflowX: 'hidden',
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

const landingWrapStyle = { width: '100%' };
const contentWrapStyle = {
  maxWidth: 'var(--public-content-max-width)', margin: '0 auto', width: '100%',
  padding: 'var(--space-4) max(20px, var(--safe-area-right)) max(20px, var(--safe-area-bottom)) max(20px, var(--safe-area-left))',
  boxSizing: 'border-box', display: 'grid', gap: 'var(--space-3)',
  flex: 1,
};

// ── FOOTER — flex: none, pushed to bottom by flex column ─────────────────────
const footerStyle = { borderTop: '1px solid var(--border)', background: 'var(--bg)', flexShrink: 0 };
const footerInnerStyle = {
  maxWidth: 'var(--public-content-max-width)',
  margin: '0 auto',
  padding: '44px max(20px, var(--safe-area-right)) 36px max(20px, var(--safe-area-left))',
  boxSizing: 'border-box',
}; // grid layout controlled by .fm-footer-inner CSS class
const footerBrandColStyle = { display: 'grid', gap: 10 };
const footerBrandStyle = { fontSize: 15, fontWeight: 'var(--font-weight-semibold)', color: 'var(--text)', textDecoration: 'none', letterSpacing: '-0.01em' };
const footerTaglineStyle = { margin: 0, fontSize: 'var(--type-size-body)', color: 'var(--text-muted)', lineHeight: 'var(--line-height-relaxed)', maxWidth: 180 };
const socialRowStyle = { display: 'flex', gap: 8, marginTop: 4, flexWrap: 'wrap' };
const socialLinkStyle = { color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 30, height: 30, borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', textDecoration: 'none' };
const footerColsStyle = {}; // controlled by .fm-footer-cols CSS
const footerColStyle = { display: 'grid', gap: 8, alignContent: 'start' };
const footerColHeadStyle = { fontSize: 'var(--type-size-caption)', fontWeight: 'var(--font-weight-semibold)', letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--text)', marginBottom: 2 };
const footerLinkStyle = { fontSize: 'var(--type-size-body)', color: 'var(--text-muted)', textDecoration: 'none', lineHeight: 'var(--line-height-relaxed)' };


// Bottom bar
const footerBottomStyle = { borderTop: '1px solid var(--border)', padding: '14px max(20px, var(--safe-area-right))' };
const footerBottomInnerStyle = { maxWidth: 'var(--public-content-max-width)', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' };
const copyrightStyle = { fontSize: 'var(--type-size-caption)', color: 'var(--text-muted)', opacity: 0.6 };
const bottomLinkStyle = { fontSize: 'var(--type-size-caption)', color: 'var(--text-muted)', textDecoration: 'none', opacity: 0.6 };
