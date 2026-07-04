export const coreConceptsArticle = {
  id: 'core-concepts',
  title: 'Core concepts',
  category: 'Core Concepts',
  summary: 'Shared nutrition and product vocabulary used across the app and the core engine.',
  keywords: ['calories', 'protein', 'carbs', 'fat', 'goal', 'bmr', 'tdee', 'adherence'],
  sections: [
    {
      id: 'calories-and-macros',
      title: 'Calories and macros',
      body: [
        {
          type: 'table',
          columns: ['Term', 'Meaning inside fitmacros'],
          rows: [
            ['Calories', 'The total daily energy intake and target used across Today, History, Insights, and planning tools.'],
            ['Protein', 'A primary macro target and a major emphasis of the recommendation system.'],
            ['Carbs', 'A primary macro target that usually absorbs the remaining calories after protein and fat bounds are applied.'],
            ['Fat', 'A primary macro target with minimum floor protection and bounded distribution rules.'],
          ],
        },
      ],
    },
    {
      id: 'bmr-and-tdee',
      title: 'BMR and TDEE',
      body: [
        {
          type: 'paragraph',
          text: 'The shared physiology layer computes BMR with the Mifflin-St Jeor formula and derives TDEE by multiplying BMR by the selected activity multiplier. These values feed onboarding recommendations, profile summaries, and the core engine target logic.',
        },
        {
          type: 'table',
          columns: ['Activity level', 'Multiplier'],
          rows: [
            ['sedentary', '1.20'],
            ['light', '1.375'],
            ['moderate', '1.55'],
            ['active', '1.725'],
            ['very_active', '1.90'],
          ],
        },
      ],
    },
    {
      id: 'goals-and-targets',
      title: 'Goals and targets',
      body: [
        {
          type: 'paragraph',
          text: 'The repo uses cut, maintain, and gain as the canonical goal values. The expected goal is inferred from current versus target weight with a 0.5 kg threshold, and onboarding/profile helpers keep the chosen goal aligned with that weight relationship.',
        },
        {
          type: 'list',
          items: [
            'Targets can be recommended by the engine or manually overridden by the user.',
            'The active target is what day-by-day behavior and adherence are measured against.',
            'The recommendation layer compares the active target with the engine-recommended target through an alignment model.',
          ],
        },
      ],
    },
    {
      id: 'behavior-metrics',
      title: 'Behavior metrics',
      body: [
        {
          type: 'paragraph',
          text: 'History and Insights both depend on shared behavior outputs from the core engine. Logging coverage, calorie consistency, calorie adherence, and macro adherence all come from shared engine/domain logic instead of being invented separately in each screen.',
        },
        {
          type: 'note',
          title: 'Documentation boundary',
          text: 'When documenting a metric in more detail, point back to the exact owner in src/core/engine/behavior/behavior.js or a related exported helper rather than describing the metric loosely.',
        },
      ],
    },
  ],
};
