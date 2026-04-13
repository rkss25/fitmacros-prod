import PublicDocumentShell from '../public/components/layout/PublicDocumentShell';

const sections = [
  {
    title: '1. Information fitmacros may collect',
    body: 'fitmacros may store account identifiers, profile settings, nutrition targets, meal templates, food logs, support submissions, subscription state, and other product data required to provide a connected macro-tracking experience.',
  },
  {
    title: '2. Why that information is used',
    body: 'Data is used to operate the service, authenticate users, preserve templates and history, maintain subscription access, improve reliability, support customer requests, and make the product more useful over time.',
  },
  {
    title: '3. Billing and entitlement data',
    body: 'If you use premium features, certain subscription and entitlement information may be processed through billing and payment infrastructure so your account can receive the correct access level. fitmacros does not need to store full payment card details to provide that access.',
  },
  {
    title: '4. Cookies, storage, and analytics',
    body: 'fitmacros relies on necessary browser storage and session-related technologies for authentication, routing, product continuity, and core settings. Optional analytics should remain off until the user explicitly allows them through cookie preferences or equivalent consent controls as those controls mature.',
    bullets: [
      'Necessary storage is used for core product operation',
      'Optional analytics should not be treated as automatically on',
      'Support and operational diagnostics may still be required to keep the product working safely',
    ],
  },
  {
    title: '5. Security and access controls',
    body: 'fitmacros uses authentication, backend checks, access rules, and other reasonable safeguards designed to protect account and product data. No system can guarantee absolute security, but the product is built with practical controls appropriate to its stage.',
  },
  {
    title: '6. Retention and deletion',
    body: 'Some information may be retained while your account remains active so the product continues to function as expected. Deletion requests and account-removal flows may affect what information remains available afterward, including history, templates, and support context.',
  },
  {
    title: '7. Third-party providers',
    body: 'fitmacros may rely on third-party infrastructure providers such as authentication, hosting, analytics, email, or billing services. Those platforms may process limited data as required to support the service.',
  },
  {
    title: '8. Policy updates and contact',
    body: 'This policy may change as fitmacros expands its product, support, billing, or operational capabilities. Material updates will be reflected in revised public policy text. Use Contact for privacy-related questions that need a direct response.',
  },
];

export default function PrivacyScreen() {
  return (
    <PublicDocumentShell
      eyebrow="Privacy"
      title="Privacy Policy"
      description="This policy explains how fitmacros handles product, account, support, and operational data, including necessary browser storage and premium-related processing."
      sections={sections}
    />
  );
}
