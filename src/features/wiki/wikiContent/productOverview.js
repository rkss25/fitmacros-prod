export const productOverviewArticle = {
  id: 'product-overview',
  title: 'Product Overview',
  category: 'Product Overview',
  summary: 'The internal purpose of fitmacros, what the Wiki owns, and how the product is split across public, authenticated, premium, and admin surfaces.',
  keywords: ['fitmacros', 'wiki', 'overview', 'product', 'public', 'authenticated', 'admin'],
  sections: [
    {
      id: 'wiki-purpose',
      title: 'Wiki Purpose',
      body: [
        {
          type: 'paragraph',
          text: 'Wiki is the internal documentation layer for fitmacros. It is not a public help center and it is not a marketing page. Its job is to explain how the product actually works: user-facing behavior, route ownership, calculation rules, premium boundaries, Firebase data paths, engine logic, and operational rules that future development sessions must preserve.',
        },
        {
          type: 'paragraph',
          text: 'The screen is intentionally admin-only and static in the frontend for this phase. That keeps the feature safe while still giving the codebase a place to accumulate serious product and technical documentation. Later, screenshots and deeper per-feature notes can be added once each section is verified against the current repo.',
        },
        {
          type: 'note',
          title: 'Admin Documentation Boundary',
          text: 'This content should explain implementation truth, not guesses. If a future note cannot be verified in source code, tests, or approved docs, it should be marked as pending rather than written as fact.',
        },
      ],
    },
    {
      id: 'product-surface-model',
      title: 'Product Surface Model',
      body: [
        {
          type: 'paragraph',
          text: 'fitmacros is organized into four broad surfaces. Each surface has a different audience and a different architecture owner. Mixing these surfaces is where regressions usually happen, so the Wiki should keep their boundaries visible.',
        },
        {
          type: 'table',
          columns: ['Surface', 'Audience', 'What belongs there', 'Verified owner'],
          rows: [
            ['Public site', 'Logged-out and logged-in visitors', 'Landing, features, pricing, articles, support, legal, account deletion information, and public utility pages.', 'src/legacy-app/seo/routeManifest.js for current production/reference behavior; src/app/(public) for the migration route shell'],
            ['Authenticated app', 'Signed-in users', 'Today, History, Quick Log, Meals, Insights, Profile, Premium, notifications, and hidden app destinations.', 'src/legacy-app/routes.config.js and src/components/layout/AppShell.jsx for current behavior; src/app/(protected) for the migration route shell'],
            ['Premium layer', 'Users with paid access or purchase intent', 'Simulator access, advanced/premium surfaces, checkout, restore purchases, entitlement interpretation, and paid-feature gating.', 'billing store/selectors, premium screens, billing runtime helpers'],
            ['Admin layer', 'Accounts with server-issued admin claims', 'Admin screen and Wiki. These must stay hidden from regular users and excluded from public SEO/sitemap surfaces.', 'auth admin-claim selectors, More overlay, protected route manifest entries'],
          ],
        },
      ],
    },
    {
      id: 'documentation-quality-rule',
      title: 'Documentation Quality Rule',
      body: [
        {
          type: 'paragraph',
          text: 'Good Wiki content should answer three questions: what the user sees, what code owns it, and what must not be changed casually. The goal is not to produce short blurbs. The goal is to make future development safer by explaining the product logic behind the UI.',
        },
        {
          type: 'ordered-list',
          items: [
            'Start from the current repo, not memory.',
            'Name the file, store, route, helper, or domain layer that owns the behavior.',
            'Separate formulas and rules into their own blocks so they are readable.',
            'Explain why the rule exists and what would break if it moved to the wrong layer.',
            'Keep screenshots and examples free of secrets, private keys, real user data, or sensitive account details.',
          ],
        },
      ],
    },
  ],
};
