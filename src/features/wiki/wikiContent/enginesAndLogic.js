export const enginesAndLogicArticle = {
  id: 'engines-and-logic',
  title: 'Engines and logic',
  category: 'Engines and Logic',
  summary: 'How the shared engine is composed and where cross-screen product logic currently lives.',
  keywords: ['core engine', 'behavior', 'adaptive', 'recommendations', 'projection', 'auto-log'],
  sections: [
    {
      id: 'core-engine-orchestration',
      title: 'Core engine orchestration',
      body: [
        {
          type: 'paragraph',
          text: 'runCoreEngine in src/core/engine/index.js is the central orchestrator. It validates input, normalizes profile and target data, then builds physiology, targets, program phase state, behavior, progress, context, adaptive outputs, recommendations, coaching readiness, and presentation data in sequence.',
        },
        {
          type: 'ordered-list',
          items: [
            'validate input contracts',
            'normalize profile and target input',
            'compute physiology and recommended/active targets',
            'compute behavior and progress',
            'build context and adaptive analysis',
            'derive recommendations, readiness, and presentation models',
          ],
        },
      ],
    },
    {
      id: 'logic-ownership-boundary',
      title: 'Logic ownership boundary',
      body: [
        {
          type: 'list',
          items: [
            'Business rules should live in domain, engine, store, service, or repository layers.',
            'UI screens should compose data, render state, and capture input instead of owning calculation truth.',
            'When a metric or recommendation appears in multiple screens, the preferred fix is to centralize it rather than duplicate screen-local logic.',
          ],
        },
      ],
    },
    {
      id: 'auto-log-and-template-flow',
      title: 'Auto-log and template flow',
      body: [
        {
          type: 'paragraph',
          text: 'Template operations live in the template store and Firebase template repository. Auto-log access is premium-gated in the template store, and user-triggered server sync runs through src/lib/firebase/autoLogServerSync.js rather than being hidden in UI components.',
        },
        {
          type: 'note',
          title: 'Verified boundary',
          text: 'This wiki revision documents the ownership boundary and gating shape only. A deeper auto-log reconciliation article should be written from the dedicated domain/store code and any approved operational docs.',
        },
      ],
    },
  ],
};
