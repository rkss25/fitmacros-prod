import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import FitmacrosBrand from '../brand/FitmacrosBrand';
import { useAuthStore } from '../../stores/authStore';
import { footerColumns, mobileNavLinks, topNavLinks } from '../../features/public/publicNavConfig';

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

  useEffect(() => {
    if (typeof window === 'undefined') return;

    try {
      const raw = window.sessionStorage.getItem(PUBLIC_HISTORY_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      const hist = Array.isArray(parsed) ? parsed.filter((entry) => typeof entry === 'string') : [];

      if (hist[hist.length - 1] === currentPath) return;

      window.sessionStorage.setItem(
        PUBLIC_HISTORY_KEY,
        JSON.stringify([...hist, currentPath].slice(-MAX_PUBLIC_HISTORY_ITEMS)),
      );
    } catch {
      // best-effort session history only
    }
  }, [currentPath]);

  useEffect(() => {
    setMenuOpen(false);
  }, [currentPath]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [currentPath]);

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;

    document.documentElement.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.documentElement.style.overflow = '';
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return undefined;

    const handler = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };

    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [menuOpen]);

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
    if (
      event.defaultPrevented
      || event.button !== 0
      || event.metaKey
      || event.ctrlKey
      || event.shiftKey
      || event.altKey
    ) {
      return;
    }

    event.preventDefault();
    navigate(href);
  }

  function handleAppLink(event) {
    if (
      event.defaultPrevented
      || event.button !== 0
      || event.metaKey
      || event.ctrlKey
      || event.shiftKey
      || event.altKey
    ) {
      return;
    }

    event.preventDefault();
    onNavigate?.('/today');
  }

  const isActive = (href) =>
    href === '/' ? currentPath === '/' : currentPath.startsWith(href);

  return (
    <div className="fm-public-chrome">
      <div className={menuOpen ? 'fm-public-overlay fm-public-overlay--open' : 'fm-public-overlay'} aria-hidden={!menuOpen}>
        <div className="fm-public-overlay__inner">
          {mobileNavLinks.map((link) => (
            <button
              key={link.href}
              className={isActive(link.href) ? 'fm-public-mobile-link fm-public-mobile-link--active' : 'fm-public-mobile-link'}
              onClick={() => navigate(link.href)}
              tabIndex={menuOpen ? 0 : -1}
            >
              <span>{link.label}</span>
              <span className="fm-public-mobile-link__arrow">→</span>
            </button>
          ))}
        </div>
        <div className="fm-public-overlay__footer">
          <button className="fm-public-mobile-cta" onClick={() => navigate('/login')} tabIndex={menuOpen ? 0 : -1}>
            Sign in
          </button>
        </div>
      </div>

      <header className="fm-public-header">
        <div className="fm-public-header__inner">
          <FitmacrosBrand as="a" href="/" className="fm-public-brand" onClick={(event) => handleLink(event, '/')} size="md" />

          <nav className="fm-public-desktop-nav" aria-label="Main navigation">
            {topNavLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className={isActive(link.href) ? 'fm-public-nav-link fm-public-nav-link--active' : 'fm-public-nav-link'}
                onClick={(event) => handleLink(event, link.href)}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="fm-public-header__right">
            <div className="fm-public-desktop-ctas">
              {!isAuthenticated ? (
                <a href="/login" className="fm-public-cta" onClick={(event) => handleLink(event, '/login')}>Sign in</a>
              ) : (
                <a href="/today" className="fm-public-cta" onClick={handleAppLink}>Open app</a>
              )}
            </div>

            <button
              className={menuOpen ? 'fm-public-hamburger fm-public-hamburger--open' : 'fm-public-hamburger'}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((value) => !value)}
            >
              <span className="fm-public-hamburger__line fm-public-hamburger__line--top" />
              <span className="fm-public-hamburger__line fm-public-hamburger__line--middle" />
              <span className="fm-public-hamburger__line fm-public-hamburger__line--bottom" />
            </button>
          </div>
        </div>
      </header>

      <div ref={scrollRef} className="fm-public-scroll">
        <div className="fm-public-scroll__inner">
          <main className="fm-public-main">
            <div key={currentPath} className="fm-public-route-transition">
              {children}
            </div>
          </main>

          <footer className="fm-public-footer">
            <div className="fm-public-inner">
              <div className="fm-public-footer__grid">
                <div className="fm-public-footer__brand">
                  <FitmacrosBrand as="a" href="/" className="fm-public-brand" onClick={(event) => handleLink(event, '/')} size="md" />
                  <p className="fm-public-footer__body">Macro tracking built for how you actually eat.</p>
                </div>

                <div className="fm-public-footer__mobile-divider" />

                <div className="fm-public-footer__columns">
                  {footerColumns.map((column) => (
                    <div key={column.heading} className="fm-public-footer__column">
                      <div className="fm-public-footer__heading">{column.heading}</div>
                      <div className="fm-public-footer__links">
                        {column.links.map((link) => (
                          <a
                            key={link.href}
                            href={link.href}
                            className="fm-public-footer__link"
                            onClick={(event) => handleLink(event, link.href)}
                          >
                            {link.label}
                          </a>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="fm-public-footer__mobile-copy">
                <span className="fm-public-footer__meta">© {currentYear} fitmacros</span>
                <div className="fm-public-socials fm-public-socials--mobile">
                  <SocialLinks />
                </div>
              </div>
            </div>

            <div className="fm-public-footer__bottom">
              <div className="fm-public-inner fm-public-footer__bottom-inner">
                <span className="fm-public-footer__meta">© {currentYear} fitmacros</span>
                <div className="fm-public-socials">
                  <SocialLinks />
                </div>
              </div>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}

function SocialLinks() {
  return (
    <>
      <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="fm-public-social-link" aria-label="Instagram"><InstagramIcon /></a>
      <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="fm-public-social-link" aria-label="Facebook"><FacebookIcon /></a>
      <a href="https://tiktok.com" target="_blank" rel="noopener noreferrer" className="fm-public-social-link" aria-label="TikTok"><TikTokIcon /></a>
      <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" className="fm-public-social-link" aria-label="YouTube"><YouTubeIcon /></a>
    </>
  );
}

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
