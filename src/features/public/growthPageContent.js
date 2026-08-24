export const growthPageContent = {
  home: {
    heroTag: 'Calorie & macro tracking',
    heroHeadline: 'Track.\nReflect.\nStay consistent.',
    heroSub: 'Clarity for your calories and macros.',
    heroCtas: [
      { label: 'Start Free', variant: 'primary' },
      { label: 'Explore Features', variant: 'secondary', href: '/features' },
    ],
    heroNote: 'Web app available now · Works across desktop and mobile browsers',

    valueStrip: [
      {
        icon: 'log',
        title: 'Log meals quickly',
        body: 'Quick entries and saved meals keep everyday tracking simple.',
      },
      {
        icon: 'learn',
        title: 'Understand trends',
        body: 'Calories, macros, and patterns stay clear over time.',
      },
      {
        icon: 'repeat',
        title: 'Build repeatable habits',
        body: 'Templates support meals you already eat often.',
      },
    ],

    workflow: {
      eyebrow: 'The workflow',
      title: 'Log. Learn. Adjust.',
      body:
        'Review your history, log faster, and use trends to make the next choice simpler.',
      steps: [
        { index: '01', icon: 'history', title: 'Review history', body: 'See calories and macros without digging.' },
        { index: '02', icon: 'quickLog', title: 'Log faster', body: 'Reuse saved meals instead of starting over.' },
        { index: '03', icon: 'learn', title: 'Adjust from trends', body: 'Spot patterns and keep the next choice simple.' },
      ],
    },

    featureCards: [
      {
        icon: 'dashboard',
        title: 'Today stays clear',
        body: 'Calories, protein, carbs, and fat stay visible so you always know where the day stands.',
      },
      {
        icon: 'learn',
        title: 'Insights stay practical',
        body: 'Trends and guidance focus on patterns you can act on, not dashboard noise.',
      },
      {
        icon: 'templates',
        title: 'Meals get faster',
        body: 'Saved foods and templates reduce repeated logging for meals you eat often.',
      },
    ],

    premium: {
      eyebrow: 'Premium',
      title: 'See the full picture.',
      body: 'Auto-logging. Full history. Smarter simulations.',
      items: ['Auto-log templates', 'Projection simulator', 'Advanced insights', 'Ad-free experience'],
      cta: 'View Plans',
    },

    finalCta: {
      title: 'Start building better nutrition habits.',
      body: 'Track meals, trends, and habits with a calmer workflow.',
      cta: 'Start Free',
    },

    // Legacy fields kept for any existing consumers
    eyebrow: 'Macro tracking with a cleaner product philosophy',
    title: 'A focused macro tracker for people who want accuracy, repeatability, and less daily friction.',
    description:
      'fitmacros is built for people who care about what they are actually eating, not just how fast they can tap through a giant food database. Build your own meals, reuse what works, stay close to your targets, and review your nutrition with a workflow that feels clean instead of bloated.',
    highlights: [
      {
        title: 'Built around repeatable eating patterns',
        body: 'If you eat variations of the same breakfasts, lunches, prep meals, or go-to dinners, fitmacros helps that routine become faster over time instead of forcing you to start from scratch every day.',
      },
      {
        title: 'Macro-first, not database-first',
        body: 'The product is designed around calories, protein, carbs, fat, targets, templates, and adherence. The goal is to make macro tracking feel intentional and readable, not noisy.',
      },
      {
        title: 'Smart enough to help without turning into a lecture',
        body: 'History, insights, and projections are there to help you understand your pattern and make better decisions, not bury you under charts you will never use.',
      },
    ],
    sections: [
      {
        title: 'Why fitmacros exists',
        body: 'A lot of nutrition apps try to do everything at once: giant food libraries, recipe feeds, coaching language, scanner-first workflows, and endless menus. fitmacros is taking a narrower, more disciplined route. The product is for people who want a dependable daily macro workflow that stays focused on logging, targets, repeat meals, and adherence over time.',
      },
      {
        title: 'Who fitmacros is for',
        body: 'fitmacros is a strong fit for people cutting, maintaining, bulking, or simply trying to eat with more consistency when they already have a rough idea of what they want to eat. It is especially good for people who prefer building their own meals, saving repeat entries, and tracking from a known set of foods instead of guessing through a cluttered catalog.',
        bullets: [
          'People who meal prep or rotate through familiar meals',
          'Gym-focused users who care about protein and macro balance',
          'Users who want a cleaner alternative to broad calorie-tracking apps',
          'Trackers who value consistency and reusability more than novelty features',
        ],
      },
      {
        title: 'How the workflow is meant to feel',
        body: 'The day-to-day experience should feel calm, fast, and understandable. You should be able to log meals, review totals, understand your position against targets, and move on. As your history grows, fitmacros should become more useful because your saved meals, templates, and patterns start working for you instead of creating more maintenance.',
      },
      {
        title: 'Free first, premium when it earns the upgrade',
        body: 'The free experience should be good enough to understand the product properly. Premium is meant for people who want deeper planning, more history, more automation, and richer decision support. The goal is not to cripple the free experience; it is to reserve the deeper tooling for the users who will actually benefit from it.',
      },
      {
        title: 'Support that respects your time',
        body: 'The public site is being shaped to make the product easier to understand before you sign in and easier to navigate when you need help. That means clearer pricing, clearer support paths, a real troubleshooting page, an honest status page, and a more credible explanation of what fitmacros is becoming.',
      },
    ],
    featurePreview: [
      'Log calories, protein, carbs, and fat with a macro-first daily view',
      'Save reusable meals and templates so repeat days get faster',
      'Review recent history and consistency without dashboard clutter',
      'Use insights to understand recurring patterns instead of guessing',
      'Use projection tools when you want deeper premium planning support',
      'Get support through clearer help, troubleshooting, and contact routes',
    ],
  },
  features: {
    // Page header
    headline: 'Macro tracking built around the daily workflow.',
    subhead: 'Log faster, reuse repeat meals, review your patterns, and keep calories, protein, carbs, and fat clear without turning tracking into clutter.',

    // Feature deep-dives with numbers and specifics
    deepDives: [
      {
        num: '01',
        eyebrow: 'Daily tracking',
        title: 'A dashboard that shows where you stand',
        body: 'See calories, protein, carbs, and fat for the day without hunting through tabs or noisy screens. The daily view is built around targets and remaining macros.',
        bullets: [
          'Calories and all three macros visible at a glance',
          'Per-meal breakdown so you can see where your day went',
          'Quick-add logging for meals you track often',
          'Real-time target tracking as you log throughout the day',
        ],
        tag: 'Free',
      },
      {
        num: '02',
        eyebrow: 'Templates and reuse',
        title: 'Repeat meals get faster over time',
        body: 'Save the meals and combinations you eat often, then log them quickly instead of rebuilding the same entry every day.',
        bullets: [
          'Save any meal or food combination as a reusable template',
          'Log a full prep meal in a single tap',
          'Edit saved templates as your meals evolve',
          'Auto-log recurring meals you eat on a schedule',
        ],
        tag: 'Free + Premium',
      },
      {
        num: '03',
        eyebrow: 'History and adherence',
        title: 'Review the pattern behind the day',
        body: 'History shows how your calories and macros behave across time, so you can see consistency, drift, and repeat habits instead of judging one day alone.',
        bullets: [
          'Day-by-day history with macro and calorie breakdown',
          'Consistency scoring across any range of dates',
          'Pattern visibility — where you typically drift and when',
          'Premium unlocks extended history depth beyond the free window',
        ],
        tag: 'Free + Premium',
      },
      {
        num: '04',
        eyebrow: 'Insights',
        title: 'Insights that surface repeated behavior',
        body: 'Insights are designed to highlight useful recurring signals in your own data, not fill the page with generic coaching text.',
        bullets: [
          'Recurring pattern detection across macro categories',
          'Adherence trend analysis over time',
          'Day-of-week and meal-timing pattern visibility',
          'Premium unlocks advanced insight depth and smart guidance',
        ],
        tag: 'Free + Premium',
      },
      {
        num: '05',
        eyebrow: 'Projection simulator',
        title: 'Pressure-test a plan before you commit',
        body: 'Premium projection tools help you compare calorie and macro setups before spending weeks on a plan that may not fit your goal.',
        bullets: [
          'Scenario modelling for cuts, bulks, and maintenance phases',
          'Tradeoff analysis between different calorie and protein setups',
          'Realistic output based on your actual adherence history',
          'Useful before starting a new phase, not just during it',
        ],
        tag: 'Premium',
      },
    ],

    learningGuides: [
      {
        slug: 'how-to-tell-whether-your-calorie-target-is-wrong-or-your-execution-is-inconsistent',
        label: 'Calorie target or inconsistent execution?',
      },
      {
        slug: 'why-incomplete-food-logging-should-lower-confidence-not-count-as-failed-adherence',
        label: 'What incomplete logging can actually tell you',
      },
      {
        slug: 'how-to-read-a-weight-trend-without-overreacting-to-daily-scale-changes',
        label: 'How to read a weight trend without overreacting',
      },
    ],

    // Summary comparison table data
    freeFeatures: [
      'Daily macro dashboard — calories, protein, carbs, fat',
      'Quick-add and everyday logging',
      'Meal templates up to free plan limit',
      'Core history access',
      'Basic insights and consistency view',
      'Full onboarding and target setup',
    ],
    premiumFeatures: [
      'Everything in Free',
      'Unlimited templates and auto-log',
      'Extended history — no date limit',
      'Advanced insights and pattern analysis',
      'Projection simulator and scenario planning',
      'Ad-free experience',
      'Priority access to new features',
    ],

    // Legacy fields kept for any existing consumers
    eyebrow: 'Features',
    title: 'Macro tracking built around the daily workflow.',
    description: 'fitmacros concentrates on the daily macro workflow that matters: logging, targets, repeat meals, history, and useful interpretation.',
    sections: [],
  },

  pricing: {
    // Page header
    headline: 'Start free. Upgrade when depth matters.',
    subhead: 'Use the core macro tracker for free. Premium adds longer ranges, automation, planning tools, richer insights, and an ad-free experience.',

    // Plan details
    freePlan: {
      badge: 'Free',
      price: '$0',
      cadence: 'No credit card · No expiry',
      headline: 'Core tracking, free.',
      body: 'A real macro-tracking workflow for daily logging, targets, saved meals, and everyday progress checks.',
      features: [
        { text: 'Daily macro dashboard — calories, protein, carbs, fat', included: true },
        { text: 'Quick Log and everyday logging tools', included: true },
        { text: 'Saved meal templates up to the free limit', included: true },
        { text: 'One week of history and consistency review', included: true },
        { text: 'One week of insights and adherence tracking', included: true },
        { text: 'Full onboarding and target setup', included: true },
        { text: 'Projection simulator', included: false },
        { text: 'Full history and insights ranges', included: false },
        { text: 'Unlimited templates and auto-log', included: false },
        { text: 'Advanced insights and pattern analysis', included: false },
      ],
      cta: 'Start for free',
      note: 'No card needed. Upgrade only when Premium earns it.',
    },
    premiumPlan: {
      badge: 'Premium',
      price: '$4.99',
      annualPrice: '$39.99',
      cadence: 'Monthly or annual · one trial per account',
      monthlyLabel: 'Flexible',
      annualLabel: 'Recommended',
      headline: 'More depth when you need it.',
      body: 'Premium adds the higher-leverage tools for deeper review and repeat routines: full ranges, advanced insights, projections, PDF reports, auto-log, unlimited templates, and no ads.',
      features: [
        { text: 'Everything in Free', included: true },
        { text: 'Full history and insights ranges for deeper progress review', included: true },
        { text: 'Advanced charts and pattern analysis for smarter decisions', included: true },
        { text: 'Projection simulator and PDF reports for plan testing', included: true },
        { text: 'Unlimited templates and auto-log for repeat routines', included: true },
        { text: 'Ad-free experience', included: true },
        { text: 'Priority access to new features', included: true },
      ],
      // bullets: legacy alias — kept for backwards compatibility
      get bullets() { return this.features.map((f) => f.text); },
      cta: 'Start tracking free',
      note: 'New Premium subscribers get one 14-day trial. After it has been used, future checkouts start as paid subscriptions. Cancel anytime.',
      highlighted: true,
    },

    // FAQ-style objection handlers
    faq: [
      {
        q: 'Will the free plan stay free?',
        a: 'Yes. The free plan is a permanent part of the product, not a limited-time offer. We want people to understand whether fitmacros fits how they eat before they pay for anything.',
      },
      {
        q: 'What happens if I cancel Premium?',
        a: 'You drop back to the free plan. Your data stays intact. You keep everything you logged — you just lose access to Premium features like projection tools, full history ranges, advanced insights, auto-log, and ad-free tracking until you resubscribe.',
      },
      {
        q: 'Is there a free trial of Premium?',
        a: 'Yes. New Premium subscribers get one 14-day trial. Once that trial has been used, future checkouts start as paid subscriptions without another trial.',
      },
      {
        q: 'Can I change or cancel any time?',
        a: 'Yes. Premium can be billed monthly or annually. You can cancel at any time from your account settings and keep Premium until the end of the paid period.',
      },
    ],

    // Legacy fields
    eyebrow: 'Pricing',
    title: 'pricing that starts free.',
    description: 'Track your macros properly at no cost. Premium adds full ranges, automation, planning tools, PDF reports, an ad-free app, and one trial for new Premium subscribers.',
    sections: [],
  },
};
