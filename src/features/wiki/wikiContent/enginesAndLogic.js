export const enginesAndLogicArticle = {
  id: 'engines-and-logic',
  title: 'Engines and logic',
  category: 'Engines and Logic',
  summary: 'How the core engine is composed, why logic must stay out of screens, and how behavior/recommendation outputs flow through the app.',
  keywords: ['core engine', 'behavior', 'adaptive', 'recommendations', 'projection', 'auto-log', 'guidance'],
  sections: [
    {
      id: 'core-engine-orchestration',
      title: 'Core engine orchestration',
      body: [
        {
          type: 'paragraph',
          text: 'runCoreEngine is the central orchestration layer. It does not render UI. It receives profile, active target, logs, weight history, program phases, date range, and today key, then returns a structured output that the product can present on Today, Insights, History, and planning surfaces.',
        },
        {
          type: 'ordered-list',
          items: [
            'Validate the input contract. Invalid input returns an empty engine output rather than partial unreliable analysis.',
            'Normalize profile and active target inputs so downstream modules work from predictable shapes.',
            'Compute physiology from profile data: age, BMR, TDEE, and activity multiplier.',
            'Build target state: recommended target, active target, and target alignment.',
            'Build program phase state from saved/active phase inputs.',
            'Compute behavior from daily logs and active target.',
            'Compute progress from weight history.',
            'Build context that summarizes range confidence, target state, and program phase state.',
            'Compute adaptive analysis, recommendations, coaching readiness, and presentation models.',
          ],
        },
        {
          type: 'code',
          text: 'src/core/engine/index.js → runCoreEngine(input) → { physiology, targets, behavior, progress, adaptive, recommendations, coachingReadiness, presentation }',
        },
      ],
    },
    {
      id: 'why-screens-should-not-own-logic',
      title: 'Why screens should not own logic',
      body: [
        {
          type: 'paragraph',
          text: 'If Today, Insights, History, and Simulator each calculate their own interpretation of calories or adherence, the app will eventually contradict itself. The engine exists so multiple surfaces can render the same truth with different presentation. UI should decide layout and interaction, not invent nutrition rules.',
        },
        {
          type: 'table',
          columns: ['Layer', 'Should own', 'Should avoid'],
          rows: [
            ['Domain', 'Pure data normalization, sanitization, and reusable product rules.', 'Screen-specific visual state.'],
            ['Core engine', 'Physiology, targets, behavior, progress, recommendations, and presentation-ready analysis.', 'Firebase reads/writes and UI event handlers.'],
            ['Stores', 'Loading, caching, orchestration of repo calls, and bound actions.', 'Hardcoded formulas that should be shared by the engine.'],
            ['Screens/components', 'Rendering, controls, empty states, and composed interaction.', 'Business logic that would need to be duplicated elsewhere.'],
          ],
        },
      ],
    },
    {
      id: 'behavior-engine',
      title: 'Behavior engine',
      body: [
        {
          type: 'paragraph',
          text: 'The behavior engine reads logged daily data against the active target and selected date range. It produces execution quality signals such as logging coverage, calorie consistency, calorie adherence, macro adherence, highlight cards, and trend-card payloads.',
        },
        {
          type: 'paragraph',
          text: 'This matters because a recommendation is only as trustworthy as the logged data behind it. A user with strong logging coverage and high adherence can be evaluated differently from a user with sparse logs or inconsistent target execution.',
        },
        {
          type: 'note',
          title: 'Practical interpretation',
          text: 'When a screen says the pattern is readable, drifting, strong, or not ready, that language should be backed by engine outputs. Future copy changes should not bypass those data-quality checks.',
        },
      ],
    },
    {
      id: 'adaptive-and-recommendations',
      title: 'Adaptive and recommendations',
      body: [
        {
          type: 'paragraph',
          text: 'Adaptive analysis combines physiology, targets, behavior, progress, and program phase context. Recommendation output is then derived from adaptive status rather than isolated screen heuristics. This is why broad guidance changes are risky: they can affect Today, Insights, and projection-related interpretation at the same time.',
        },
        {
          type: 'list',
          items: [
            'Adaptive viability checks whether the inputs are usable enough to make meaningful recommendations.',
            'Aggressiveness and sustainability checks help separate a technically possible target from a realistically executable one.',
            'Recommendations are downstream of adaptive analysis, so they should not be hardcoded into individual cards.',
          ],
        },
      ],
    },
    {
      id: 'auto-log-boundary',
      title: 'Auto-log boundary',
      body: [
        {
          type: 'paragraph',
          text: 'Auto-log is a premium-sensitive feature. Template mutation access checks whether auto-log is allowed, and user-triggered sync is routed through the Firebase HTTP sync helper instead of being hidden in a screen component. This keeps premium gating, template writes, and server sync concerns separated.',
        },
        {
          type: 'note',
          title: 'Future documentation gap',
          text: 'A deeper auto-log article should document template slots, day-key handling, reconciliation/backfill behavior, pending/unresolved day keys, and Firestore write cost assumptions from the exact domain/store/repo implementation.',
        },
      ],
    },
  ],
};
