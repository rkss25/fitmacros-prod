import { useEffect, useMemo, useRef, useState, type MouseEvent, type PropsWithChildren } from 'react';
import { Redirect, usePathname, useRouter } from 'expo-router';

import FitmacrosBrand from '@/components/brand/FitmacrosBrand';
import Button from '@/components/ui/Button';
import IconButton from '@/components/ui/IconButton';
import TapFeedbackButton from '@/components/ui/TapFeedbackButton';
import { appIcons } from '@/components/ui/appIcons';
import PublicSocialLinks from '@/features/public/components/PublicSocialLinks';
import { footerColumns, mobileNavLinks, topNavLinks } from '@/features/public/publicNavConfig';
import { PUBLIC_ROUTE_PATHS } from '@/legacy-app/seo/routeManifest';
import { useAuthSession } from '@/runtime/auth/AuthSessionContext';
import AuthenticatedFeatureRuntime from '@/features/protected/universal/AuthenticatedFeatureRuntime.web';
import { getAuthenticatedMoreScreenForPath } from '@/features/protected/universal/protectedRouteNavigation';

import './publicTheme.web.css';
import './publicWeb.css';

type PublicSiteChromeProps = PropsWithChildren;

const publicRoutePaths = new Set(PUBLIC_ROUTE_PATHS);

function isInternalPath(href: string) {
  return publicRoutePaths.has(href) || href.startsWith('/articles/');
}

export default function PublicSiteChrome({ children }: PublicSiteChromeProps) {
  const router = useRouter();
  const currentPath = usePathname() || '/';
  const session = useAuthSession();
  const isAuthenticated = session.status === 'authenticated';
  const authenticatedMoreScreen = isAuthenticated
    ? getAuthenticatedMoreScreenForPath(currentPath)
    : null;
  const currentYear = useMemo(() => new Date().getFullYear(), []);
  const [menuOpen, setMenuOpen] = useState(false);
  const [headerVisible, setHeaderVisible] = useState(true);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const lastScrollTopRef = useRef(0);
  const scrollIdleTimerRef = useRef<number | null>(null);
  const scrollAnimationFrameRef = useRef<number | null>(null);

  useEffect(() => {
    setMenuOpen(false);
    setHeaderVisible(true);
    lastScrollTopRef.current = 0;

    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [currentPath]);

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
      const bottomDistance = Math.max(0, scrollElement.scrollHeight - scrollElement.clientHeight - currentScrollTop);
      return { currentScrollTop, isNearBottom: bottomDistance <= 24 };
    };

    const scheduleIdleReveal = () => {
      clearIdleTimer();
      scrollIdleTimerRef.current = window.setTimeout(() => {
        const { currentScrollTop, isNearBottom } = getScrollMetrics();
        if (currentScrollTop <= 12 || menuOpen || !isNearBottom) setHeaderVisible(true);
      }, 5000);
    };

    const handleScroll = () => {
      if (scrollAnimationFrameRef.current !== null) return;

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
      if (scrollAnimationFrameRef.current !== null) {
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
    if (!menuOpen || typeof document === 'undefined') return undefined;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen]);

  function navigate(href: string) {
    if (isInternalPath(href)) {
      router.push(href as never);
    } else if (typeof window !== 'undefined') {
      window.location.assign(href);
    }
    setMenuOpen(false);
  }

  function handleLink(event: MouseEvent<HTMLAnchorElement>, href: string) {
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

  const isActive = (href: string) => href === '/' ? currentPath === '/' : currentPath.startsWith(href);
  const headerCta = isAuthenticated
    ? { label: 'Open app', href: '/today' }
    : { label: 'Sign In', href: '/login' };
  const showHeaderCta = isAuthenticated || currentPath !== '/login';
  const showFooter = currentPath !== '/login';

  if (isAuthenticated && session.postAuthPath === '/onboarding') {
    return <Redirect href="/onboarding" />;
  }

  if (isAuthenticated && authenticatedMoreScreen) {
    return <AuthenticatedFeatureRuntime path={currentPath} />;
  }

  if (isAuthenticated) {
    return <Redirect href="/today" />;
  }

  return (
    <div className="fm-public-chrome" data-public-theme="default">
      {menuOpen ? (
        <div className="fm-public-overlay fm-public-overlay--open">
          <nav className="fm-public-overlay__inner" aria-label="Mobile navigation">
            {mobileNavLinks.map((link) => (
              <TapFeedbackButton
                key={link.href}
                className={isActive(link.href) ? 'fm-public-mobile-link fm-public-mobile-link--active' : 'fm-public-mobile-link'}
                onClick={() => navigate(link.href)}
              >
                <span>{link.label}</span>
                <span className="fm-public-mobile-link__arrow">→</span>
              </TapFeedbackButton>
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

          <FitmacrosBrand
            as="a"
            href="/"
            className="fm-public-brand"
            onClick={(event: MouseEvent<HTMLAnchorElement>) => handleLink(event, '/')}
            size="md"
          />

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
                variant="primary"
                size="small"
                className="fm-public-header-cta"
                onClick={(event: MouseEvent<HTMLAnchorElement>) => handleLink(event, headerCta.href)}
                shape="rounded"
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
                  <FitmacrosBrand
                    as="a"
                    href="/"
                    className="fm-public-brand"
                    onClick={(event: MouseEvent<HTMLAnchorElement>) => handleLink(event, '/')}
                    size="md"
                  />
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
