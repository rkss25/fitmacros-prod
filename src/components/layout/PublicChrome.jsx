import { useEffect, useMemo, useState, useCallback, useRef } from 'react';
import { useAuthStore } from '../../stores/authStore';
import { topNavLinks, mobileNavLinks, footerColumns } from '../../features/public/publicNavConfig';

const PUBLIC_HISTORY_KEY = 'fitmacros.publicHistory';
const MAX_PUBLIC_HISTORY_ITEMS = 24;

const internalPaths = new Set([
  '/', '/login', '/features', '/pricing', '/about', '/contact', '/support',
  '/careers', '/feedback', '/terms', '/privacy', '/cookies', '/faq',
  '/troubleshooting', '/delete-account', '/status', '/articles', '/roadmap',
]);

function isInternalPath(href) {
  return internalPaths.has(href) || (typeof href === 'string' && href.startsWith('/articles/'));
}

export default function PublicChrome({ children, onNavigate, currentPath: resolvedPath = '/' }) {
  const currentYear = useMemo(() => new Date().getFullYear(), []);
  const currentPath = resolvedPath || '/';
  const isAuthenticated = Boolean(useAuthStore((state) => state.user));
  const [menuOpen, setMenuOpen] = useState(false);
  const scrollRef = useRef(null);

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

  /* ── Scroll to top on route change ────────────────────────────────────── */
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [currentPath]);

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
    if (isInternalPath(href)) {
      onNavigate?.(href);
    } else if (typeof window !== 'undefined') {
      window.location.assign(href);
    }
    setMenuOpen(false);
  }, [onNavigate]);

  function handleLink(event, href) {
    if (!isInternalPath(href)) return;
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
        <div ref={scrollRef} style={scrollAreaStyle}>
          <div style={scrollInnerStyle}>
            {/* Page content — full width, each page handles its own max-width */}
            <main style={mainContentStyle}><div key={currentPath} className="fm-public-route-transition">{children}</div></main>

            {/* FOOTER */}
            <footer style={footerStyle}>
              <div style={innerStyle}>
                <div className="fm-footer-grid" style={footerGridStyle}>
                  <div className="fm-footer-brand" style={{ display: 'grid', gap: 8 }}>
                    <a href="/" style={brandStyle} onClick={(e) => handleLink(e, '/')}>fitmacros</a>
                    <p style={footerBodyStyle}>Macro tracking built for how you actually eat.</p>
                  </div>
                  <div className="fm-footer-mobile-divider" style={footerDividerStyle} />
                  <div className="fm-footer-cols" style={footerColsWrapStyle}>
                    {footerColumns.map((column) => (
                      <div key={column.heading} style={{ display: 'grid', gap: 6 }}>
                        <div style={footerHeadingStyle}>{column.heading}</div>
                        <div style={{ display: 'grid', gap: 6 }}>
                          {column.links.map((link) => (
                            <a key={link.href} href={link.href} style={footerLinkStyle} onClick={(e) => handleLink(e, link.href)}>{link.label}</a>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="fm-footer-mobile-copy" style={mobileCopyStyle}>
                  <span style={footerMetaStyle}>© {currentYear} fitmacros</span>
                  <div style={mobileSocialsStyle}>
                    <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" style={socialLinkStyle} aria-label="Instagram"><InstagramIcon /></a>
                    <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" style={socialLinkStyle} aria-label="Facebook"><FacebookIcon /></a>
                    <a href="https://tiktok.com" target="_blank" rel="noopener noreferrer" style={socialLinkStyle} aria-label="TikTok"><TikTokIcon /></a>
                    <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" style={socialLinkStyle} aria-label="YouTube"><YouTubeIcon /></a>
                  </div>
                </div>
              </div>
              <div className="fm-footer-bottom" style={bottomBarStyle}>
                <div style={{ ...innerStyle, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                  <span style={footerMetaStyle}>© {currentYear} fitmacros</span>
                  <div style={socialRowStyle}>
                    <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" style={socialLinkStyle} aria-label="Instagram"><InstagramIcon /></a>
                    <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" style={socialLinkStyle} aria-label="Facebook"><FacebookIcon /></a>
                    <a href="https://tiktok.com" target="_blank" rel="noopener noreferrer" style={socialLinkStyle} aria-label="TikTok"><TikTokIcon /></a>
                    <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" style={socialLinkStyle} aria-label="YouTube"><YouTubeIcon /></a>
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
  .fm-public-route-transition {
    animation: fm-public-content-enter 180ms ease both;
    will-change: opacity, transform;
  }

  @keyframes fm-public-content-enter {
    from { opacity: 0; transform: translateY(6px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .fm-desktop-nav { display: flex !important; }
  .fm-desktop-ctas { display: flex !important; }
  .fm-hamburger { display: none !important; }
  .fm-overlay {
    position: fixed; inset: 0; background: color-mix(in srgb, var(--bg) 97%, transparent); z-index: 99;
    display: flex; flex-direction: column;
    opacity: 0;
    pointer-events: none;
    transform: translateX(24px);
    transition: transform 0.25s cubic-bezier(0.4,0,0.2,1), opacity 180ms ease;
  }
  .fm-overlay-open {
    opacity: 1;
    pointer-events: auto;
    transform: translateX(0) !important;
  }

  .fm-footer-grid {
    display: grid !important;
    grid-template-columns: 200px minmax(0, 1fr) !important;
    gap: 48px !important;
    align-items: start !important;
  }
  .fm-footer-cols {
    display: grid !important;
    grid-template-columns: repeat(4, 1fr) !important;
    gap: 0 16px !important;
  }
  .fm-footer-brand { max-width: 200px; }
  .fm-footer-bottom { display: flex !important; }
  .fm-footer-mobile-copy { display: none !important; }
  .fm-footer-mobile-divider { display: none !important; }

  @media (max-width: 900px) {
    .fm-desktop-nav { display: none !important; }
    .fm-desktop-ctas { display: none !important; }
    .fm-hamburger { display: flex !important; }
    .fm-footer-grid {
      grid-template-columns: 1fr !important;
      gap: 0 !important;
    }
    .fm-footer-brand { max-width: none !important; padding-bottom: 20px !important; }
    .fm-footer-mobile-divider { display: block !important; }
    .fm-footer-cols {
      grid-template-columns: 1fr 1fr !important;
      gap: 20px 16px !important;
      padding-top: 20px !important;
    }
    .fm-footer-bottom { display: none !important; }
    .fm-footer-mobile-copy { display: flex !important; }
  }

  @media (prefers-reduced-motion: reduce) {
    .fm-public-route-transition,
    .fm-overlay {
      animation: none !important;
      transition: none !important;
    }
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
const mobLinkStyle = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', background: 'none', border: 'none', borderBottom: '1px solid var(--border)', color: 'var(--text-muted)', fontSize: 18, fontWeight: 'var(--font-weight-medium)', fontFamily: 'inherit', textAlign: 'left', cursor: 'pointer', width: '100%' };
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
const footerGridStyle = { padding: '28px 0' }; // grid layout controlled by .fm-footer-grid CSS class
const footerColsWrapStyle = {}; // grid layout controlled by .fm-footer-cols CSS class
const footerHeadingStyle = { fontSize: 12, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text)' };
const footerLinkStyle = { fontSize: 14, lineHeight: 1.5, color: 'var(--text-muted)', textDecoration: 'none' };
const footerBodyStyle = { margin: 0, fontSize: 14, lineHeight: 1.6, color: 'var(--type-color-page-description)' };
const footerMetaStyle = { fontSize: 12, lineHeight: 1.6, color: 'var(--text-muted)' };
const bottomBarStyle = { width: '100%', borderTop: '1px solid var(--border)', padding: '10px 0' };
const mobileCopyStyle = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '14px 0', borderTop: '1px solid var(--border)' };
const mobileSocialsStyle = { display: 'flex', gap: 8, flexShrink: 0 };
const footerDividerStyle = { height: 1, background: 'var(--border)', width: '100%' };
const socialRowStyle = { display: 'flex', gap: 8, marginTop: 2, flexWrap: 'wrap' };
const socialLinkStyle = { color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 30, height: 30, borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', textDecoration: 'none' };

// ── SOCIAL ICONS ──────────────────────────────────────────────────────────────
function InstagramIcon() {
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" stroke="none"/></svg>;
}
function FacebookIcon() {
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>;
}
function TikTokIcon() {
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.6 5.82A4.28 4.28 0 0 1 13.4 2h-3.1v13.67a2.6 2.6 0 1 1-1.82-2.48V10a5.81 5.81 0 1 0 5.02 5.77V9.34A7.36 7.36 0 0 0 17.7 11V7.72a4.33 4.33 0 0 1-1.1-1.9z"/></svg>;
}
function YouTubeIcon() {
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46A2.78 2.78 0 0 0 1.46 6.42 29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.95 1.96C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.96-1.96A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58zM9.75 15.02V8.98L15.5 12l-5.75 3.02z"/></svg>;
}
