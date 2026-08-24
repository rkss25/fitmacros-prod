import { publicContentStandards } from './contentTrust.js';

export const pageContent = {
  about: {
    eyebrow: 'Company',
    title: 'About fitmacros',
    description:
      'fitmacros is built around a simple belief: macro tracking should feel deliberate, dependable, and much less chaotic than most nutrition apps make it.',
    sections: [
      {
        title: 'What fitmacros is for',
        body: 'Many nutrition apps are designed around breadth first: more database entries, more content, more tabs, more prompts, more extras. fitmacros is taking a different path. The product exists for people who want a tighter macro-tracking workflow built around their own meals, their own targets, and a clearer view of adherence over time.',
      },
      {
        title: 'The product philosophy',
        body: 'fitmacros is intentionally not trying to be everything at once. The aim is to keep logging cleaner, keep saved meals genuinely useful, keep analysis readable, and make premium features feel like deeper value rather than artificial gating. The best version of the product should help users think more clearly about their eating pattern without overwhelming them with product noise.',
        bullets: [
          'Clarity over clutter',
          'Repeatability over novelty',
          'Useful interpretation over dashboard theater',
          'A free core that is genuinely usable',
        ],
      },
      {
        title: 'How the product is maintained',
        body: 'fitmacros is available as a production web app across desktop and mobile browsers. Ongoing development focuses on reliability, public trust, support quality, and disciplined improvements that make daily logging and review genuinely easier.',
      },
      {
        title: 'How fitmacros publishes public guidance',
        body: 'Public nutrition and tracking guidance should make its publisher, evidence boundaries, update policy, and educational limits clear instead of borrowing authority from invented experts or hidden review claims.',
        bullets: publicContentStandards.map((standard) => `${standard.title}: ${standard.body}`),
        links: [
          { href: '/methodology', label: 'Read the fitmacros methodology' },
          { href: '/articles', label: 'Browse public guides' },
        ],
      },
    ],
  },
  careers: {
    eyebrow: 'Company',
    title: 'Careers',
    description:
      'fitmacros keeps hiring deliberate and tied to real product needs rather than vanity growth.',
    sections: [
      {
        title: 'Current hiring status',
        body: 'fitmacros is not running a broad public hiring program right now. The priority is product maturity, reliability, and measured growth rather than building the appearance of a large company before the product has earned it.',
      },
      {
        title: 'What fitmacros values',
        bullets: [
          'Product clarity over unnecessary complexity',
          'Careful execution over rushed feature volume',
          'Long-term usability over impressive-looking noise',
        ],
      },
      {
        title: 'Future interest',
        body: 'If hiring expands later, this page will be updated. fitmacros will be more interested in depth, product thinking, and real alignment than broad generic outreach.',
      },
    ],
  },
  contact: {
    eyebrow: 'Company',
    title: 'Contact fitmacros',
    description:
      'Contact is for structured business, account, billing, or company inquiries. It is not meant to be a catch-all inbox for every type of product request.',
    sections: [
      {
        title: 'Use Contact for the right kinds of requests',
        body: 'Contact is the right place for business inquiries, partnership discussions, press or media requests, general company questions, and account or billing matters that need a human response. Keeping Contact structured helps fitmacros respond more cleanly and keeps the inbox useful instead of turning it into a noisy support pile.',
      },
      {
        title: 'What does not belong here',
        body: 'Feature ideas, product suggestions, UX opinions, and general app improvement feedback should go through signed-in Feedback from More, not Contact. Troubleshooting should start in the Support Center and Troubleshooting pages first so the issue can be narrowed down properly before escalation.',
      },
      {
        title: 'How to get a faster, better response',
        bullets: [
          'Include the account email if you are an existing user',
          'Describe what happened and what outcome you need',
          'Add screenshots or timing details when they help clarify the issue',
        ],
      },
    ],
  },
  faq: {
    eyebrow: 'Help',
    title: 'Frequently asked questions',
    description:
      'FAQ is for quick answers. It should help you understand the product, the account model, and the current shape of fitmacros without sending you into a long support loop.',
    sections: [
      {
        title: 'What is fitmacros?',
        body: 'fitmacros is a macro-tracking product built around a cleaner workflow. It is designed for people who want to log their own meals, reuse what they eat often, stay close to calorie and macro targets, and understand their patterns without dealing with the clutter common in broader calorie apps.',
      },
      {
        title: 'Do I need Premium to use fitmacros?',
        body: 'No. fitmacros is meant to have a genuinely usable free core. Premium is there for users who want deeper planning, richer history, stronger insights, and fewer workflow limits once the product is already part of their routine.',
      },
      {
        title: 'How do templates work?',
        body: 'Templates let you save meals or repeat food combinations so logging becomes faster over time. They are one of the main ways fitmacros turns consistency into convenience instead of making repeated eating patterns feel like repeated admin work.',
      },
      {
        title: 'Where should I send product ideas or bug feedback?',
        body: 'Use Feedback from the More menu. fitmacros prefers product feedback from signed-in users because account-linked feedback is easier to trust, interpret, and act on than anonymous inbox noise.',
      },
    ],
  },
  support: {
    eyebrow: 'Help',
    title: 'Support Center',
    description:
      'Support Center is the help hub for fitmacros. Start here when you are not sure where to go, then use the path that best matches the issue you are dealing with.',
    sections: [
      {
        title: 'Start with the fastest path',
        body: 'Support Center is here to route you correctly before you lose time. Some questions belong in FAQ, some problems belong in Troubleshooting, and some cases need Contact or signed-in Feedback. The goal is better routing, not more noise.',
      },
      {
        title: 'When to use FAQ first',
        body: 'Use FAQ for quick product, account, free-versus-premium, onboarding, and general workflow questions.',
      },
      {
        title: 'When to use Troubleshooting first',
        body: 'Use Troubleshooting when sign-in, billing state, stale data, or browser/session behavior appears wrong and you want step-by-step recovery before escalating.',
      },
      {
        title: 'When to escalate',
        body: 'Escalate when the issue persists and you can describe the screen, the expected result, and what actually happened. Good context leads to better support.',
      },
    ],
  },
  troubleshooting: {
    eyebrow: 'Help',
    title: 'Troubleshooting',
    description:
      'Troubleshooting is for known issue patterns and practical recovery steps. Use it before escalating so simple problems can be resolved faster.',
    sections: [
      {
        title: 'Google sign-in is not completing',
        body: 'If the Google sign-in flow opens but does not complete, check whether the browser blocked the popup, whether a previous sign-in tab is still open, and whether you are signed into the Google account you expected to use.',
      },
      {
        title: 'Premium access or billing state looks stale',
        body: 'After checkout, entitlement state can sometimes take a short period to catch up. Refresh once, wait briefly, and use Contact if the issue still looks wrong.',
      },
      {
        title: 'General recovery steps',
        bullets: [
          'Refresh the page once',
          'Confirm you are signed into the correct account',
          'Check Status for broader incidents',
          'Capture the path, time, and expected result before escalating',
        ],
      },
    ],
  },
  deleteAccount: {
    eyebrow: 'Help',
    title: 'Delete account',
    description:
      'Delete Account explains how to delete your account from inside fitmacros, including the 7-day grace-period option and immediate deletion path.',
    sections: [
      {
        title: 'Review the implications first',
        body: 'Deleting an account can affect access to your saved history, meal templates, account-linked settings, and premium-related records. Review whether you still need any of that information before requesting deletion.',
      },
      {
        title: 'Use the in-app Delete Account flow first',
        body: 'If you can still sign in, use the Delete Account screen inside fitmacros instead of opening a manual support case. That flow lets you choose either immediate deletion or a 7-day grace period from the account owner session itself.',
      },
      {
        title: 'When Contact is still the right path',
        body: 'Use Contact only if you cannot access the account that needs to be deleted, need help resolving billing before deletion, or need support to verify ownership because you have lost normal account access.',
      },
      {
        title: 'What to expect after the request',
        body: 'Immediate deletion signs you out and starts permanent data removal right away. A 7-day grace-period request signs you out, pauses normal app access, and keeps a restore window available until the deadline passes.',
      },
    ],
  },
  status: {
    eyebrow: 'Help',
    title: 'Service status',
    description:
      'Status is the public place for current service health, recent incident notes, and honest communication when something is degraded or being investigated.',
    sections: [
      {
        title: 'Current status model',
        body: 'fitmacros is keeping status deliberately simple in this phase. Rather than pretending to operate a large external status platform, this page is meant to communicate the current state clearly and honestly.',
      },
      {
        title: 'Manual updates are intentional',
        body: 'In this launch phase, manual status updates are acceptable. Honest, timely manual communication is better than fake operational complexity that looks impressive but is not actually maintained.',
      },
    ],
  },
};
