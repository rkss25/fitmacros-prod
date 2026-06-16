import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import FitmacrosBrand from '../brand/FitmacrosBrand';
import Button from '../ui/Button';
import IconButton from '../ui/IconButton';
import { appIcons } from '../ui/appIcons';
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
  const [headerVisible, setHeaderVisible] = useState(true);
  const scrollRef = useRef(null);
  const lastScrollTopRef = useRef(0);
  const scrollIdleTimerRef = useRef(null);
  const scrollAnimationFrameRef = useRef(null);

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
    lastScrollTopRef.current = 0;
    setHeaderVisible(true);
  }, [currentPath, menuOpen]);

  useEffect(() => {
    const scrollElement = scrollRef.current;
    if (!scrollElement || typeof window === 'undefined') return undefined;

    const clearIdleTimer = () => {
      if (scrollIdleTimerRef.current) {
        window.clearTimeout(scrollIdleTimerRef.current);
        scrollIdleTimerRef.current = null;
      }
    };

    const getScrollMetrics = () => {
      const currentScrollTop = Math.max(0, scrollElement.scrollTop);
      const bottomDistance = Math.max(
        0,
        scrollElement.scrollHeight - scrollElement.clientHeight - currentScrollTop,
      );

      return {
        currentScrollTop,
        isNearBottom: bottomDistance <= 24,
      };
    };

    const scheduleIdleReveal = () => {
      clearIdleTimer();
      scrollIdleTimerRef.current = window.setTimeout(() => {
        const { currentScrollTop, isNearBottom } = getScrollMetrics();

        if (currentScrollTop <= 12 || menuOpen || !isNearBottom) {
          setHeaderVisible(true);
        }
      }, 5000);
    };

    const handleScroll = () => {
      if (scrollAnimationFrameRef.current) return;

      scrollAnimationFrameRef.current = window.requestAnimationFrame(() => {
        scrollAnimationFrameRef.current = null;

        const { currentScrollTop, isNearBottom } = getScrollMetrics();
        const delta = currentScrollTop - lastScrollTopRef.current;

        if (currentScrollTop <= 12 || menuOpen) {
          setHeaderVisible(true);
          scheduleIdleReveal();
        } else if (isNearBottom) {
          clearIdleTimer();
        } else if (delta > 6 && currentScrollTop > 80) {
          setHeaderVisible(false);
          scheduleIdleReveal();
        } else if (delta < -6) {
          setHeaderVisible(true);
          scheduleIdleReveal();
        } else {
          scheduleIdleReveal();
        }

        lastScrollTopRef.current = currentScrollTop;
      });
    };

    scrollElement.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      scrollElement.removeEventListener('scroll', handleScroll);
      clearIdleTimer();

      if (scrollAnimationFrameRef.current) {
        window.cancelAnimationFrame(scrollAnimationFrameRef.current);
        scrollAnimationFrameRef.current = null;
      }
    };
  }, [menuOpen]);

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
    : { label: 'Sign In', href: '/login', onClick: (event) => handleLink(event, '/login') };
  const showHeaderCta = isAuthenticated || currentPath !== '/login';
  const showFooter = currentPath !== '/login';

  return (
    <div className="fm-public-chrome">
      {menuOpen ? (
        <div className="fm-public-overlay fm-public-overlay--open">
          <nav className="fm-public-overlay__inner" aria-label="Mobile navigation">
            {mobileNavLinks.map((link) => (
              <button
                key={link.href}
                className={isActive(link.href) ? 'fm-public-mobile-link fm-public-mobile-link--active' : 'fm-public-mobile-link'}
                onClick={() => navigate(link.href)}
              >
                <span>{link.label}</span>
                <span className="fm-public-mobile-link__arrow">→</span>
              </button>
            ))}
          </nav>
        </div>
      ) : null}

      <header className={headerVisible ? 'fm-public-header' : 'fm-public-header fm-public-header--hidden'}>
        <div className="fm-public-header__inner">
          <IconButton
            icon={appIcons.layout.menu}
            onClick={() => setMenuOpen((value) => !value)}
            title={menuOpen ? 'Close menu' : 'Open menu'}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-pressed={menuOpen}
            size={22}
            strokeWidth={2.25}
            allowCustomSize
            noPressEffect
            variant="plain"
            className="fm-public-menu-button"
          />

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
              <Button
                href={headerCta.href}
                variant="publicPrimary"
                size="compact"
                className="fm-public-header-cta"
                onClick={headerCta.onClick}
              >
                {headerCta.label}
              </Button>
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

          {showFooter ? (
            <footer className="fm-public-footer">
              <div className="fm-public-inner">
                <div className="fm-public-footer__grid">
                  <div className="fm-public-footer__brand">
                    <FitmacrosBrand as="a" href="/" className="fm-public-brand" onClick={(event) => handleLink(event, '/')} size="md" />
                    <p className="fm-public-footer__body">Track meals, trends, and repeatable habits.</p>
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
                  <PublicSocialLinks className="fm-public-socials fm-public-socials--mobile" />
                </div>
              </div>

              <div className="fm-public-footer__bottom">
                <div className="fm-public-inner fm-public-footer__bottom-inner">
                  <span className="fm-public-footer__meta">© {currentYear} fitmacros</span>
                  <PublicSocialLinks className="fm-public-socials" />
                </div>
              </div>
            </footer>
          ) : null}
        </div>
      </div>
    </div>
  );
}
