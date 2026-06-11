import { useState } from 'react';
import ContactForm from './components/ContactForm';
import FeedbackForm from './components/FeedbackForm';
import PublicButton from './components/layout/PublicButton';
import PublicCard from './components/layout/PublicCard';
import PublicDocumentShell from './components/layout/PublicDocumentShell';
import PublicSection from './components/layout/PublicSection';
import PublicSectionIntro from './components/layout/PublicSectionIntro';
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
      {!showContactForm && !showFeedbackForm ? (
        <PublicDocumentShell
          eyebrow={page.eyebrow}
          title={page.title}
          description={page.description}
          sections={page.sections ?? []}
        />
      ) : null}

      {supportLinks.length ? (
        <PublicSection divider density="tight">
          <PublicSectionIntro eyebrow="Help paths" title="Use the fastest route" description="Support works best when the page matches the job. Start with the path that best fits what you need." />
          <div className="fm-info-hub-grid">
            {supportLinks.map((item) => (
              <PublicCard
                key={item.href}
                variant="hub-link"
                title={item.title}
                body={item.body}
                onClick={() => onNavigate?.(item.href)}
              >
                <span className="fm-info-hub-link">Open {item.title} →</span>
              </PublicCard>
            ))}
          </div>
        </PublicSection>
      ) : null}

      {showContactForm ? (
        <PublicSection density="tight" tone="soft">
          <ContactForm />
        </PublicSection>
      ) : null}

      {showFeedbackForm ? (
        <PublicSection density="tight" tone="soft">
          <FeedbackForm pathname={pathname} onSignIn={onNavigate} />
        </PublicSection>
      ) : null}

      {showCookieControls ? (
        <PublicSection divider density="tight" tone="soft">
          <div className="fm-info-cookie-card">
            <PublicSectionIntro eyebrow="Cookie preferences" title="Your controls" description="Operational storage is required for authentication, routing, and app continuity. Optional analytics stay off until you explicitly allow them." />
            <div className="fm-info-consent-status">
              <span>Analytics: <strong>{consent?.analytics ? 'On' : 'Off'}</strong></span>
              <span>Marketing: <strong>{consent?.marketing ? 'On' : 'Off'}</strong></span>
            </div>
            <div className="fm-info-cookie-actions">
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
