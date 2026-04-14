import { useState } from 'react';
import ContactForm from './components/ContactForm';
import FeedbackForm from './components/FeedbackForm';
import PublicPageHeader from './components/layout/PublicPageHeader';
import PublicSection from './components/layout/PublicSection';
import PublicSectionIntro from './components/layout/PublicSectionIntro';
import PublicButton from './components/layout/PublicButton';
import ConsentPreferencesSheet from '../../components/consent/ConsentPreferencesSheet';
import useConsentPreferences from '../../lib/hooks/useConsentPreferences';
import { useAuthUser } from '../../stores/authStore.selectors';

export default function InfoPageScreen({ page, onNavigate, pathname = '/' }) {
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const { acceptAll, rejectNonEssential, consent } = useConsentPreferences();
  const user = useAuthUser();

  if (!page) return null;

  const pageKey = page.key || pathname.replace(/^\//, '');
  const showContactForm = pageKey === 'contact';
  const showFeedbackForm = pageKey === 'feedback';
  const showCookieControls = pageKey === 'cookies' && Boolean(user);
  const supportLinks = pageKey === 'support'
    ? [
        { title: 'FAQ', body: 'Quick answers about free, premium, templates, onboarding, and product basics.', href: '/faq' },
        { title: 'Troubleshooting', body: 'Step-by-step recovery for sign-in, stale billing state, and session issues.', href: '/troubleshooting' },
        { title: 'Status', body: 'Current service health and incident communication.', href: '/status' },
        { title: 'Contact', body: 'Billing, account, business, and company inquiries.', href: '/contact' },
        { title: 'Feedback', body: 'Signed-in bug reports, workflow friction, and feature requests.', href: '/feedback' },
      ]
    : [];

  return (
    <div>
      <style>{responsiveCss}</style>
      <PublicPageHeader eyebrow={page.eyebrow} title={page.title} description={page.description} />

      <PublicSection divider density="tight">
        <div style={{ display: 'grid', gap: 18 }}>
          {page.sections?.map((section, index) => (
            <article key={section.title} className="fm-info-card" style={cardStyle}>
              <div className="fm-info-num" style={numberStyle}>{String(index + 1).padStart(2, '0')}</div>
              <div style={{ display: 'grid', gap: 10 }}>
                <h2 className="fm-info-title" style={sectionTitleStyle}>{section.title}</h2>
                {section.body ? <p style={bodyStyle}>{section.body}</p> : null}
                {section.bullets?.length ? (
                  <ul style={listStyle}>
                    {section.bullets.map((bullet) => <li key={bullet} style={listItemStyle}>{bullet}</li>)}
                  </ul>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      </PublicSection>

      {supportLinks.length ? (
        <PublicSection divider density="tight">
          <PublicSectionIntro eyebrow="Help paths" title="Use the fastest route" description="Support works best when the page matches the job. Start with the path that best fits what you need." />
          <div className="fm-hub-grid" style={linkGridStyle}>
            {supportLinks.map((item) => (
              <button key={item.href} type="button" style={hubCardStyle} onClick={() => onNavigate?.(item.href)}>
                <div style={hubTitleStyle}>{item.title}</div>
                <p style={hubBodyStyle}>{item.body}</p>
                <span style={hubLinkStyle}>Open {item.title} →</span>
              </button>
            ))}
          </div>
        </PublicSection>
      ) : null}

      {showContactForm ? (
        <PublicSection divider density="tight" tone="soft">
          <ContactForm />
        </PublicSection>
      ) : null}

      {showFeedbackForm ? (
        <PublicSection divider density="tight" tone="soft">
          <FeedbackForm pathname={pathname} onSignIn={onNavigate} />
        </PublicSection>
      ) : null}

      {showCookieControls ? (
        <PublicSection divider density="tight" tone="soft">
          <div style={cookieCardStyle}>
            <PublicSectionIntro eyebrow="Cookie preferences" title="Your controls" description="Operational storage is required for authentication, routing, and app continuity. Optional analytics stay off until you explicitly allow them." />
            <div style={consentStatusStyle}>
              <span>Analytics: <strong>{consent?.analytics ? 'On' : 'Off'}</strong></span>
              <span>Marketing: <strong>{consent?.marketing ? 'On' : 'Off'}</strong></span>
            </div>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <PublicButton onClick={() => setPreferencesOpen(true)}>Manage preferences</PublicButton>
              <PublicButton variant="secondary" onClick={acceptAll}>Accept all</PublicButton>
              <PublicButton variant="secondary" onClick={rejectNonEssential}>Reject non-essential</PublicButton>
            </div>
          </div>
          <ConsentPreferencesSheet open={preferencesOpen} onClose={() => setPreferencesOpen(false)} />
        </PublicSection>
      ) : null}
    </div>
  );
}

const responsiveCss = `
  @media (max-width: 900px) {
    .fm-info-card { grid-template-columns: 48px minmax(0,1fr) !important; gap: 12px !important; padding: 18px 20px !important; }
    .fm-info-card .fm-info-num { width: 32px !important; height: 32px !important; font-size: 11px !important; }
    .fm-info-card .fm-info-title { font-size: 16px !important; }
    .fm-hub-grid { grid-template-columns: 1fr !important; }
  }
`;

const cardStyle = { display: 'grid', gridTemplateColumns: '64px minmax(0,1fr)', gap: 18, padding: '24px 26px', border: '1px solid var(--border)', borderRadius: 14, background: 'var(--surface)' };
const numberStyle = { width: 40, height: 40, borderRadius: 999, border: '1px solid var(--border-strong)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: 'var(--text-muted)' };
const sectionTitleStyle = { margin: 0, fontSize: 20, lineHeight: 1.3, color: 'var(--type-color-card-title)', fontWeight: 700, letterSpacing: '-0.02em' };
const bodyStyle = { margin: 0, fontSize: 15, lineHeight: 1.75, color: 'var(--type-color-card-body)' };
const listStyle = { margin: 0, paddingLeft: 18, display: 'grid', gap: 8 };
const listItemStyle = { fontSize: 15, lineHeight: 1.7, color: 'var(--type-color-card-body)' };
const linkGridStyle = { display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 18, marginTop: 28 };
const hubCardStyle = { textAlign: 'left', display: 'grid', gap: 10, padding: '22px 24px', border: '1px solid var(--border)', borderRadius: 14, background: 'var(--surface)', cursor: 'pointer', fontFamily: 'inherit' };
const hubTitleStyle = { fontSize: 18, fontWeight: 700, lineHeight: 1.3, color: 'var(--type-color-card-title)' };
const hubBodyStyle = { margin: 0, fontSize: 15, lineHeight: 1.7, color: 'var(--type-color-card-body)' };
const hubLinkStyle = { fontSize: 14, fontWeight: 600, color: 'var(--text)' };
const cookieCardStyle = { display: 'grid', gap: 24, padding: '26px', border: '1px solid var(--border)', borderRadius: 14, background: 'var(--surface)' };
const consentStatusStyle = { display: 'flex', flexWrap: 'wrap', gap: 16, fontSize: 14, color: 'var(--text-muted)' };
