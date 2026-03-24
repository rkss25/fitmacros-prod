import Card from '../../components/ui/Card';
import {
  pageLayoutStyle,
  sectionBlockLayoutStyle,
  sectionsLayoutStyle,
} from '../../components/layout/screenLayout';
import { createTextStyle } from '../../styles/typography';

const sections = [
  {
    title: '1. Acceptance of these terms',
    body: 'These Terms of Service govern your access to and use of fitmacros. By accessing or using the service, you agree to these terms. If you do not agree, do not use fitmacros.',
  },
  {
    title: '2. Eligibility and account responsibility',
    body: 'You are responsible for maintaining accurate account information and for activities that occur under your session. You must not impersonate another person, share access in a misleading or abusive way, or use the service unlawfully.',
  },
  {
    title: '3. What fitmacros provides',
    body: 'fitmacros is a nutrition and macro-tracking product that helps users manage targets, templates, meal logs, history, and related premium workflows. The service may evolve over time as features are improved, removed, or expanded.',
  },
  {
    title: '4. Acceptable use',
    body: 'You agree not to misuse fitmacros, interfere with normal operation, attempt unauthorized access, probe security boundaries, reverse engineer restricted services where prohibited, or use the product in a way that harms the platform, other users, or third parties.',
  },
  {
    title: '5. User content and data',
    body: 'You retain responsibility for the content and data you enter into fitmacros, including meal templates, nutrition logs, profile information, and target settings. You should ensure that information you enter is lawful and appropriate for your intended use.',
  },
  {
    title: '6. Premium subscriptions and billing',
    body: 'Some features may require an active premium subscription. Subscription billing, renewals, upgrades, cancellations, and payment processing may be handled through third-party billing providers such as Stripe. Access to premium features depends on successful payment and entitlement status.',
  },
  {
    title: '7. Refunds and billing disputes',
    body: 'Any refund handling may depend on the applicable billing channel, payment processor policies, local law, and the specific circumstances of the purchase. If you believe there is a billing error, contact support promptly with the relevant details.',
  },
  {
    title: '8. Service availability',
    body: 'We aim to keep fitmacros reliable, but the service may experience maintenance windows, incidents, updates, interruptions, or feature changes. We do not guarantee uninterrupted availability at all times.',
  },
  {
    title: '9. Health and nutrition disclaimer',
    body: 'fitmacros is an informational and planning tool. It does not provide medical advice, diagnosis, treatment, or individualized nutritional care. You should consult qualified professionals for medical or clinical guidance.',
  },
];

export default function TermsScreen({ action = null }) {
  return (
    <section style={pageLayoutStyle}>
      <div style={sectionsLayoutStyle}>
        <div style={sectionBlockLayoutStyle}>
          <div style={pageHeaderStyle}>
            <div style={pageHeaderCopyStyle}>
              <div style={eyebrowStyle}>Legal</div>
              <h1 style={pageTitleStyle}>Terms of Service</h1>
              <p style={pageDescriptionStyle}>These terms explain the conditions that apply when you use fitmacros.</p>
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
