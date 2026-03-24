import Card from '../../components/ui/Card';
import {
  pageLayoutStyle,
  sectionBlockLayoutStyle,
  sectionsLayoutStyle,
} from '../../components/layout/screenLayout';
import { createTextStyle } from '../../styles/typography';

const sections = [
  {
    title: '1. Information we collect',
    body: 'fitmacros may store profile details, nutrition targets, meal templates, food logs, history records, and account identifiers needed to provide a connected tracking experience.',
  },
  {
    title: '2. Why we use it',
    body: 'Your information is used to personalize targets, save progress, support app functionality, protect account integrity, and improve reliability and product quality over time.',
  },
  {
    title: '3. Billing and subscription data',
    body: 'If you subscribe to premium, certain subscription and entitlement information may be processed or synchronized through payment infrastructure and backend billing services so your account can receive the correct access level.',
  },
  {
    title: '4. Analytics and diagnostics',
    body: 'The application may collect lightweight analytics, diagnostics, and operational telemetry to improve performance, detect failures, and maintain release quality. We aim to keep this proportionate to operating the product responsibly.',
  },
  {
    title: '5. Security controls',
    body: 'fitmacros uses authentication, access rules, backend checks, and product safeguards designed to help protect user data. No system can guarantee absolute security, but we take reasonable measures appropriate to the product stage.',
  },
  {
    title: '6. Retention and deletion',
    body: 'Some profile and history information may be retained while your account remains active so your tracking timeline stays meaningful. Deletion requests and account-removal flows may affect what information remains available afterward.',
  },
  {
    title: '7. Third-party services',
    body: 'fitmacros may rely on third-party infrastructure providers such as authentication, hosting, analytics, or billing services. Their platforms may process limited data as required to support the service.',
  },
  {
    title: '8. Policy updates',
    body: 'This privacy policy may change as fitmacros expands its product, billing, support, or operational capabilities. Material updates may be reflected in revised in-app or public policy text.',
  },
];

export default function PrivacyScreen({ action = null }) {
  return (
    <section style={pageLayoutStyle}>
      <div style={sectionsLayoutStyle}>
        <div style={sectionBlockLayoutStyle}>
          <div style={pageHeaderStyle}>
            <div style={pageHeaderCopyStyle}>
              <div style={eyebrowStyle}>Privacy</div>
              <h1 style={pageTitleStyle}>Privacy Policy</h1>
              <p style={pageDescriptionStyle}>This policy explains how fitmacros handles product, account, and operational data.</p>
            </div>
            {action ? <div style={pageActionStyle}>{action}</div> : null}
          </div>

          <div style={legalContentStyle}>
            {sections.map((section) => (
              <Card key={section.title} padding="18px" style={sectionCardStyle}>
                <h2 style={sectionTitleStyle}>{section.title}</h2>
                <p style={paragraphStyle}>{section.body}</p>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

const pageHeaderStyle = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr) auto',
  alignItems: 'start',
  gap: 12,
};

const pageHeaderCopyStyle = {
  display: 'grid',
  gap: 4,
};

const pageActionStyle = {
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'flex-end',
};

const eyebrowStyle = createTextStyle('pageEyebrow');

const pageTitleStyle = createTextStyle('pageTitle', {
  margin: 0,
});

const pageDescriptionStyle = createTextStyle('pageDescription', {
  margin: 0,
});

const legalContentStyle = {
  display: 'grid',
  gap: 'var(--section-gap)',
};

const sectionCardStyle = {
  display: 'grid',
  gap: 10,
};

const sectionTitleStyle = createTextStyle('cardTitle', {
  margin: 0,
});

const paragraphStyle = createTextStyle('cardBody', {
  margin: 0,
});
