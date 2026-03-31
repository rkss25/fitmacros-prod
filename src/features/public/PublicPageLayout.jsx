import { typography } from '../../styles/typography';
import {
  Facebook,
  Instagram,
  Linkedin,
  Music2,
  Youtube,
} from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import PublicBackButton from '../../components/layout/PublicBackButton';
import { getPublicFooterContent } from './publicContentRuntime';

const socialIconMap = {
  Instagram,
  Facebook,
  YouTube: Youtube,
  LinkedIn: Linkedin,
  X: null,
  TikTok: Music2,
};

function navigateTo(href) {
  window.location.assign(href);
}

export default function PublicPageLayout({
  eyebrow = 'fitmacros',
  title,
  description,
  children,
  showLogin = true,
}) {
  const currentPath = typeof window === 'undefined' ? '/' : window.location.pathname || '/';
  const showBackButton = currentPath !== '/';
  const { companyLinks, legalLinks, socialLinks } = getPublicFooterContent();

  return (
    <div style={pageStyle}>
      <div style={contentStyle}>
        <header style={headerStyle}>
          <div style={headerLeadingStyle}>
            {showBackButton ? (
              <PublicBackButton currentPath={currentPath} fallbackHref="/" />
            ) : null}
            <button type="button" style={brandButtonStyle} onClick={() => navigateTo('/')}>
              <span style={logoDotStyle} />
              <span style={brandTextStyle}>fitmacros</span>
            </button>
          </div>
          {showLogin ? (
            <Button variant="secondary" onClick={() => navigateTo('/')} noPressEffect>
              Login
            </Button>
          ) : null}
        </header>

        <main style={mainStyle}>
          <Card variant="hero" style={heroCardStyle}>
            <div style={eyebrowStyle}>{eyebrow}</div>
            <h1 style={titleStyle}>{title}</h1>
            {description ? <p style={descriptionStyle}>{description}</p> : null}
          </Card>

          <div style={bodyStyle}>{children}</div>
        </main>

        <footer style={footerStyle}>
          <Card variant="subtle" padding="20px" style={footerCardStyle}>
            <div style={footerBrandWrapStyle}>
              <div style={footerBrandStyle}>
                <span style={logoDotStyle} />
                <span style={brandTextStyle}>fitmacros</span>
              </div>
              <p style={footerTaglineStyle}>
                Focused macro tracking for people who want a cleaner, faster,
                and more consistent daily nutrition workflow.
              </p>
            </div>

            <div style={footerLinksGridStyle}>
              <FooterLinkRow links={companyLinks} />
              <div style={copyrightStyle}>© 2026 fitmacros, Inc.</div>
              <FooterLinkRow links={legalLinks} />
            </div>

            <div style={socialRowStyle}>
              {socialLinks.map((item) => {
                const Icon = socialIconMap[item.label];
                return (
                  <span key={item.label} title={item.label} style={socialPillStyle} aria-label={item.label}>
                    {Icon ? <Icon size={15} strokeWidth={2.1} /> : <span style={xGlyphStyle}>𝕏</span>}
                  </span>
                );
              })}
            </div>
          </Card>
        </footer>
      </div>
    </div>
  );
}

function FooterLinkRow({ links }) {
  return (
    <div style={footerLinkRowStyle}>
      {links.map((link, index) => (
        <span key={link.label} style={footerLinkWrapStyle}>
          <a href={link.href} style={footerLinkStyle}>{link.label}</a>
          {index < links.length - 1 ? <span style={dividerStyle}>|</span> : null}
        </span>
      ))}
    </div>
  );
}

const pageStyle = {
  minHeight: 'max(100vh, var(--app-height))',
  background: 'var(--bg)',
  color: 'var(--text)',
  padding:
    'max(20px, var(--safe-area-top)) max(16px, var(--safe-area-right)) max(24px, var(--safe-area-bottom)) max(16px, var(--safe-area-left))',
};
const contentStyle = { maxWidth: 1040, margin: '0 auto', display: 'grid', gap: 18 };
const headerStyle = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' };
const headerLeadingStyle = { display: 'inline-flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' };
const brandButtonStyle = { display: 'inline-flex', alignItems: 'center', gap: 10, background: 'transparent', border: 'none', color: 'var(--text)', padding: 0, cursor: 'pointer', font: 'inherit' };
const brandTextStyle = { ...typography.displayCompact, fontSize: 18, fontWeight: 700, letterSpacing: '-0.02em' };
const logoDotStyle = { width: 12, height: 12, borderRadius: 999, background: 'linear-gradient(135deg, var(--accent), color-mix(in srgb, var(--premium) 55%, var(--accent)))', boxShadow: '0 0 0 4px color-mix(in srgb, var(--accent) 16%, transparent)' };
const mainStyle = { display: 'grid', gap: 18 };
const heroCardStyle = { display: 'grid', gap: 10 };
const eyebrowStyle = { fontSize: 'var(--font-caption)', color: 'var(--accent)', fontWeight: 800, letterSpacing: '0.06em', textTransform: 'uppercase' };
const titleStyle = { margin: 0, fontSize: 'clamp(28px, 5vw, 42px)', lineHeight: 1.02, letterSpacing: '-0.04em', fontWeight: 900 };
const descriptionStyle = { margin: 0, maxWidth: 760, fontSize: 'var(--text-sm)', lineHeight: 1.75, color: 'var(--text-muted)' };
const bodyStyle = { display: 'grid', gap: 16 };
const footerStyle = { marginTop: 8 };
const footerCardStyle = { display: 'grid', gap: 18 };
const footerBrandWrapStyle = { display: 'grid', gap: 10 };
const footerBrandStyle = { display: 'inline-flex', alignItems: 'center', gap: 10 };
const footerTaglineStyle = { ...typography.body, margin: 0, maxWidth: 560, fontSize: 'var(--text-sm)', lineHeight: 1.7, color: 'var(--text-muted)' };
const footerLinksGridStyle = { display: 'grid', gap: 10 };
const footerLinkRowStyle = { display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' };
const footerLinkWrapStyle = { display: 'inline-flex', gap: 8, alignItems: 'center' };
const footerLinkStyle = { ...typography.helper, color: 'var(--text-muted)', textDecoration: 'none', fontSize: 12, fontWeight: 600 };
const dividerStyle = { ...typography.helperSoft, color: 'var(--text-muted)', fontSize: 12 };
const copyrightStyle = { ...typography.helper, fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 };
const socialRowStyle = { display: 'flex', flexWrap: 'wrap', gap: 10 };
const socialPillStyle = { width: 34, height: 34, borderRadius: 999, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--divider)', background: 'var(--surface)', color: 'var(--text-muted)' };
const xGlyphStyle = { fontSize: 'var(--font-body)', fontWeight: 800, lineHeight: 1 };
