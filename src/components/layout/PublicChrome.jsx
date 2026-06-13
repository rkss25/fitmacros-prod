import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import FitmacrosBrand from '../brand/FitmacrosBrand';
import PublicButton from './public/PublicButton';
import { useAuthStore } from '../../stores/authStore';
import { footerColumns, mobileNavLinks, topNavLinks } from '../../features/public/publicNavConfig';
import PublicSocialLinks from '../../features/public/components/PublicSocialLinks';

const PUBLIC_HISTORY_KEY = 'fitmacros.publicHistory';
const MAX_PUBLIC_HISTORY_ITEMS = 24;

const internalPaths = new Set([
  '/', '/login', '/features', '/pricing', '/about', '/contact', '/support',
  '/careers', '/terms', '/privacy', '/cookies', '/faq',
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

  const headerCta = isAuthenticated
    ? { label: 'Open app', href: '/today', onClick: handleAppLink }
    : { label: 'Sign in', href: '/login', onClick: (event) => handleLink(event, '/login') };
  const showHeaderCta = isAuthenticated || currentPath !== '/login';

  return (
    <div className="fm-public-chrome">
      <div className={menuOpen ? 'fm-public-overlay fm-public-overlay--open' : 'fm-public-overlay'} aria-hidden={!menuOpen}>
        <div className="fm-public-overlay__inner">
          <div className="fm-public-overlay__label">Menu</div>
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
      </div>

      <header className="fm-public-header">
        <div className="fm-public-header__inner">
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
            {showHeaderCta ? (
              <PublicButton
                href={headerCta.href}
                variant="secondary"
                size="sm"
                onClick={headerCta.onClick}
              >
                {headerCta.label}
              </PublicButton>
            ) : null}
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
              <div className="fm-public-footer__top">
                <div className="fm-public-footer__brand">
                  <FitmacrosBrand as="a" href="/" className="fm-public-brand" onClick={(event) => handleLink(event, '/')} size="md" />
                  <p className="fm-public-footer__body">Track meals, understand trends, and build repeatable habits.</p>
                  <PublicSocialLinks className="fm-public-socials fm-public-socials--footer" />
                </div>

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
            </div>

            <div className="fm-public-footer__bottom">
              <div className="fm-public-inner fm-public-footer__bottom-inner">
                <span className="fm-public-footer__meta">© {currentYear} fitmacros</span>
                <span className="fm-public-footer__meta">Built for clear, repeatable nutrition tracking.</span>
              </div>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}
