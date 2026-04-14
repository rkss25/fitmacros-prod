import PublicDocumentShell from '../public/components/layout/PublicDocumentShell';

const sections = [
  {
    title: '1. Acceptance and scope',
    body: 'These Terms of Service constitute a legally binding agreement between you and fitmacros governing your access to and use of the fitmacros service, including all associated websites, applications, APIs, and related product surfaces. By accessing or using fitmacros in any capacity, you acknowledge that you have read, understood, and agree to be bound by these terms in their entirety. If you do not agree to these terms, you must discontinue use of the service immediately. These terms apply to all users of fitmacros, whether accessing the service through a free account, a premium subscription, or as an unauthenticated visitor to any public-facing pages.',
  },
  {
    title: '2. Eligibility and account responsibility',
    body: 'You must be at least 16 years of age to create an account or use fitmacros. By creating an account, you represent and warrant that you meet this age requirement and that all registration information you provide is accurate, current, and complete. You are solely responsible for maintaining the confidentiality of your account credentials, for all activities that occur under your account, and for promptly notifying fitmacros of any unauthorized use. You must not create accounts under false identities, impersonate another person, or use the service in any manner that is deceptive, fraudulent, or misleading. fitmacros reserves the right to suspend or terminate accounts that violate these requirements.',
  },
  {
    title: '3. Description of the service',
    body: 'fitmacros is a macro-tracking and nutrition planning product designed to help users log meals, track calorie and macronutrient intake, save reusable meal templates, review dietary history and adherence patterns, and access planning and insight tools. The service may include features such as daily dashboards, meal logging, template management, history and trend review, projection simulators, premium planning capabilities, support documentation, and other related product functionality. fitmacros reserves the right to modify, update, expand, or discontinue any feature or aspect of the service at any time, with or without prior notice, as part of the normal product development lifecycle.',
  },
  {
    title: '4. User conduct and acceptable use',
    body: 'You agree to use fitmacros only for its intended purpose and in compliance with all applicable laws, regulations, and these terms. You must not engage in any activity that could harm, disable, overburden, or impair the service or interfere with any other party\'s use of fitmacros.',
    bullets: [
      'Do not attempt to gain unauthorized access to any part of the service, other user accounts, or any systems or networks connected to fitmacros',
      'Do not use automated scripts, bots, crawlers, or other automated tools to access or interact with fitmacros without express written permission',
      'Do not upload, transmit, or distribute any content that is unlawful, abusive, threatening, defamatory, obscene, or otherwise objectionable',
      'Do not attempt to reverse-engineer, decompile, or disassemble any part of the fitmacros software or infrastructure',
      'Do not circumvent, disable, or interfere with any security features, authentication mechanisms, or access controls',
      'Do not use the service for any commercial purpose not expressly authorized by fitmacros',
      'Do not intentionally abuse support channels, submit fraudulent reports, or engage in behavior that wastes operational resources',
    ],
  },
  {
    title: '5. User content and data ownership',
    body: 'You retain ownership of the content and data you submit to fitmacros, including nutrition entries, meal templates, profile information, targets, and any other user-generated data. By submitting content to fitmacros, you grant fitmacros a limited, non-exclusive, worldwide license to use, store, process, and display that content solely for the purpose of providing and improving the service. You are responsible for ensuring that content you submit does not infringe on the intellectual property rights or other rights of any third party, and that it is lawful, accurate, and appropriate for your intended use. fitmacros does not claim ownership of your data and will not sell your personal content to third parties.',
  },
  {
    title: '6. Premium subscriptions, billing, and refunds',
    body: 'Certain features and capabilities within fitmacros require an active premium subscription. Premium subscriptions are billed on a recurring basis (monthly or annually, depending on the plan selected) through authorized third-party payment processors. By subscribing to a premium plan, you authorize fitmacros and its payment processor to charge the applicable subscription fee to your designated payment method at the start of each billing cycle. Subscription renewals occur automatically unless cancelled before the start of the next billing cycle. Cancellation stops future charges but does not retroactively refund the current billing period. Refund requests are handled on a case-by-case basis and should be directed to the fitmacros support team via the Contact page. fitmacros reserves the right to modify subscription pricing, features included in each tier, and billing terms. Material pricing changes will be communicated to affected subscribers before taking effect.',
  },
  {
    title: '7. Free plan and feature availability',
    body: 'fitmacros provides a free tier that includes core product functionality. The free plan is not a time-limited trial — it is intended to be a permanent, genuinely usable product experience. However, fitmacros reserves the right to adjust the scope, features, and limitations of the free tier as the product evolves. Certain features, such as advanced planning tools, extended history access, and additional workflow capabilities, may be restricted to premium subscribers. Feature availability across plans may change as the product matures.',
  },
  {
    title: '8. Intellectual property',
    body: 'All intellectual property rights in the fitmacros service, including but not limited to software, design, branding, trademarks, documentation, and content created by fitmacros, are and remain the exclusive property of fitmacros and its licensors. These terms do not grant you any right, title, or interest in or to any fitmacros intellectual property except for the limited right to access and use the service as expressly permitted by these terms. You must not reproduce, distribute, modify, create derivative works from, or publicly display any fitmacros intellectual property without prior written authorization.',
  },
  {
    title: '9. Service availability and maintenance',
    body: 'fitmacros strives to maintain reliable and consistent service availability. However, the service is provided on an "as available" basis, and fitmacros does not guarantee uninterrupted, error-free, or continuous access at all times. Planned maintenance, infrastructure updates, security patches, emergency fixes, and unforeseen technical issues may temporarily affect availability. fitmacros will make reasonable efforts to communicate planned downtime in advance through the Status page when practical. fitmacros shall not be liable for any losses, damages, or inconvenience arising from service interruptions or unavailability.',
  },
  {
    title: '10. Health, nutrition, and medical disclaimer',
    body: 'fitmacros is an informational and organizational tool designed to assist with macro and nutrition tracking. It does not provide medical advice, clinical nutrition counseling, dietary prescriptions, diagnosis, or treatment recommendations of any kind. The calorie and macronutrient calculations, projections, insights, and suggestions provided by fitmacros are estimates based on user-supplied inputs and generalized formulas — they should not be treated as clinically validated or individually prescribed guidance. You should consult with a qualified healthcare professional, registered dietitian, or licensed nutritionist before making significant changes to your diet, exercise routine, or health management approach. fitmacros expressly disclaims any liability for health outcomes resulting from reliance on information provided through the service.',
  },
  {
    title: '11. Limitation of liability',
    body: 'To the maximum extent permitted by applicable law, fitmacros and its officers, directors, employees, agents, and affiliates shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising out of or related to your use of or inability to use the service, including but not limited to loss of data, loss of revenue, loss of goodwill, or any other intangible losses, regardless of whether such damages were foreseeable or whether fitmacros has been advised of the possibility of such damages. In no event shall the total aggregate liability of fitmacros exceed the amount you have paid to fitmacros in the twelve (12) months immediately preceding the event giving rise to the claim.',
  },
  {
    title: '12. Indemnification',
    body: 'You agree to indemnify, defend, and hold harmless fitmacros and its officers, directors, employees, and agents from and against any and all claims, damages, losses, liabilities, costs, and expenses (including reasonable legal fees) arising out of or relating to your use of the service, your violation of these terms, your violation of any applicable law or regulation, or your infringement of any intellectual property or other right of any third party.',
  },
  {
    title: '13. Account termination and suspension',
    body: 'fitmacros reserves the right to suspend or terminate your account at any time, with or without cause and with or without notice, if fitmacros reasonably believes that you have violated these terms, engaged in fraudulent or abusive behavior, or posed a risk to the security or integrity of the service. You may delete your own account at any time through the Delete Account feature. Upon account termination or deletion, your right to access the service ceases immediately, and fitmacros may delete your data in accordance with its data retention and privacy policies.',
  },
  {
    title: '14. Modifications to these terms',
    body: 'fitmacros reserves the right to modify these Terms of Service at any time. When material changes are made, fitmacros will update the effective date and make the revised terms available through the public website. Your continued use of the service after any such modification constitutes your acceptance of the revised terms. If you do not agree with the updated terms, you should discontinue use of the service and, if applicable, delete your account. It is your responsibility to review these terms periodically for changes.',
  },
  {
    title: '15. Governing law and dispute resolution',
    body: 'These terms shall be governed by and construed in accordance with applicable laws, without regard to conflict of law principles. Any disputes arising out of or relating to these terms or the use of fitmacros shall be resolved through good-faith negotiation between the parties. If a dispute cannot be resolved through negotiation, either party may pursue resolution through the appropriate legal channels in the jurisdiction applicable to fitmacros.',
  },
  {
    title: '16. Severability and entire agreement',
    body: 'If any provision of these terms is found to be invalid, illegal, or unenforceable by a court of competent jurisdiction, the remaining provisions shall continue in full force and effect. These Terms of Service, together with the Privacy Policy and any other policies referenced herein, constitute the entire agreement between you and fitmacros with respect to the use of the service and supersede all prior or contemporaneous agreements, representations, warranties, and understandings relating to the subject matter.',
  },
];

export default function TermsScreen() {
  return (
    <PublicDocumentShell
      eyebrow="Legal"
      title="Terms of Service"
      description="These terms govern your access to and use of fitmacros, including account responsibilities, subscription billing, acceptable use policies, intellectual property rights, and the limitations of the service. Please read them carefully."
      sections={sections}
    />
  );
}
