import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import FitmacrosBrand from '../brand/FitmacrosBrand';
import Button from '../ui/Button';
import IconButton from '../ui/IconButton';
import { appIcons } from '../ui/appIcons';
import { useAuthStore } from '../../stores/authStore';
import { footerColumns, footerLegalLinks, mobileNavLinks, topNavLinks } from '../../features/public/publicNavConfig';
import PublicSocialLinks from '../../features/public/components/PublicSocialLinks';
import moreStyles from '../../features/more/MoreOverlay.module.css';

const PUBLIC_HISTORY_KEY = 'fitmacros.publicHistory';
const MAX_PUBLIC_HISTORY_ITEMS = 24;
const rowIconProps = { size: 15, strokeWidth: 2.1 };

const internalPaths = new Set([
  '/', '/login', '/features', '/pricing', '/about', '/contact', '/support',
  '/careers', '/terms', '/privacy', '/cookies', '/faq',
  '/troubleshooting', '/delete-account', '/status', '/articles', '/roadmap',
]);

function isInternalPath(href) {
  return internalPaths.has(href) || (typeof href === 'string' && href.startsWith('/articles/'));
}

function PublicMenuIcon({ icon }) {
  if (icon === 'about') return <appIcons.more.about {...rowIconProps} />;
  if (icon === 'features') return <appIcons.more.features {...rowIconProps} />;
  if (icon === 'pricing') return <appIcons.more.pricing {...rowIconProps} />;
  return <appIcons.more.home {...rowIconProps} />;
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
    ? { label: 'Open App', href: '/today', onClick: handleAppLink }
    : { label: 'Sign In', href: '/login', onClick: (event) => handleLink(event, '/login') };
  const showHeaderCta = isAuthenticated || currentPath !== '/login';

  return (
    <div className="fm-public-chrome">
      {menuOpen ? (
        <div className={moreStyles.root} role="presentation">
          <button
            type="button"
            className={moreStyles.backdrop}
            aria-label="Close menu"
            onClick={() => setMenuOpen(false)}
          />
          <div className={moreStyles.panel} role="dialog" aria-modal="true" aria-label="Public menu">
            <div className={moreStyles.scrollBody}>
              <div className={moreStyles.list}>
                <MenuSection label="Navigation">
                  {mobileNavLinks.map((link) => (
                    <MenuRow
                      key={link.href}
                      icon={link.icon}
                      label={link.label}
                      active={isActive(link.href)}
                      onClick={() => navigate(link.href)}
                    />
                  ))}
                </MenuSection>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      <header className="fm-public-header">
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

          <footer className="fm-public-footer">
            <div className="fm-public-inner">
              <div className="fm-public-footer__grid">
                <div className="fm-public-footer__brand">
                  <FitmacrosBrand as="a" href="/" className="fm-public-brand" onClick={(event) => handleLink(event, '/')} size="md" />
                  <p className="fm-public-footer__body">Track meals, trends, and repeatable habits.</p>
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
                            <span aria-hidden="true">›</span>
                            <span>{link.label}</span>
                          </a>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="fm-public-footer__connect">
                  <div className="fm-public-footer__heading">Connect</div>
                  <PublicSocialLinks className="fm-public-socials" />
                </div>
              </div>
            </div>

            <div className="fm-public-footer__bottom">
              <div className="fm-public-inner fm-public-footer__bottom-inner">
                <span className="fm-public-footer__meta">© {currentYear} fitmacros</span>
                <div className="fm-public-footer__legal-links" aria-label="Legal links">
                  {footerLegalLinks.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      className="fm-public-footer__legal-link"
                      onClick={(event) => handleLink(event, link.href)}
                    >
                      {link.label}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}

function MenuSection({ label, children }) {
  return (
    <div className={moreStyles.menuSection} aria-label={label}>
      <div className={moreStyles.menuSectionLabel}>{label}</div>
      <div className={moreStyles.menuSectionRows}>{children}</div>
    </div>
  );
}

function MenuRow({ icon, label, active = false, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      data-no-press="true"
      data-active={active ? 'true' : 'false'}
      className={[moreStyles.row, active ? 'fm-public-more-row--active' : ''].filter(Boolean).join(' ')}
      aria-current={active ? 'page' : undefined}
    >
      <span className={moreStyles.iconWrap}><PublicMenuIcon icon={icon} /></span>
      <span className={moreStyles.labelWrap}>
        <span className={moreStyles.label}>{label}</span>
      </span>
      <span className={moreStyles.rowMetaPlaceholder} aria-hidden="true" />
    </button>
  );
}
