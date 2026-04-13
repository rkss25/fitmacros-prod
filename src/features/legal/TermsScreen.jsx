import PublicDocumentShell from '../public/components/layout/PublicDocumentShell';

const sections = [
  {
    title: '1. Acceptance and scope',
    body: 'These Terms of Service govern access to and use of fitmacros. By using the service, you agree to these terms. If you do not agree, do not use fitmacros. These terms apply to the public site, authenticated product areas, support channels, and any related premium workflows that are part of the fitmacros service.',
  },
  {
    title: '2. Eligibility and account responsibility',
    body: 'You are responsible for keeping your account information accurate and for activity that occurs through your authenticated session. You must not impersonate another person, misrepresent your relationship to an account, or use the service in a way that is unlawful, abusive, or misleading.',
  },
  {
    title: '3. What fitmacros provides',
    body: 'fitmacros is a macro-tracking and nutrition workflow product. It may include target setting, meal logging, templates, history, premium planning features, support content, and other related product capabilities. The service can evolve over time as features are improved, removed, added, or reorganized.',
  },
  {
    title: '4. Acceptable use',
    body: 'You agree not to misuse fitmacros, interfere with normal operation, attempt unauthorized access, probe security boundaries, use automation in a way that degrades the service, or use the product in a way that harms the platform, other users, or third parties.',
    bullets: [
      'Do not attempt to bypass authentication or billing controls',
      'Do not upload or submit abusive, fraudulent, or unlawful content',
      'Do not intentionally disrupt service availability or abuse support channels',
    ],
  },
  {
    title: '5. Your data and content',
    body: 'You remain responsible for the content and data you enter into fitmacros, including nutrition targets, meal templates, food logs, profile details, and support submissions. You should ensure information you enter is lawful, appropriate, and suitable for your intended use.',
  },
  {
    title: '6. Premium subscriptions and billing',
    body: 'Some features may require an active premium subscription. Billing, renewals, upgrades, cancellations, and payment processing may be handled through third-party providers. Access to premium features depends on successful payment, entitlement state, and any applicable platform or processor rules.',
  },
  {
    title: '7. Availability, changes, and support',
    body: 'fitmacros aims to be reliable, but service availability is not guaranteed at all times. Maintenance windows, incidents, infrastructure issues, and product changes can affect access. Support is provided on a reasonable-effort basis and may evolve as the product matures.',
  },
  {
    title: '8. Health and nutrition disclaimer',
    body: 'fitmacros is an informational and planning tool. It does not provide medical advice, diagnosis, treatment, or individualized nutrition care. Decisions about health, treatment, or clinical nutrition should be made with appropriate qualified professionals.',
  },
  {
    title: '9. Limitation of liability and updates',
    body: 'To the fullest extent permitted by applicable law, fitmacros is provided without guarantees of uninterrupted availability or guaranteed outcomes. These terms may be updated as the product, infrastructure, billing model, and legal requirements evolve. Continued use after updates means you accept the revised terms.',
  },
];

export default function TermsScreen() {
  return (
    <PublicDocumentShell
      eyebrow="Legal"
      title="Terms of Service"
      description="These terms explain the conditions that apply when you use fitmacros, including access, account responsibility, premium billing, and the limits of the service."
      sections={sections}
    />
  );
}
