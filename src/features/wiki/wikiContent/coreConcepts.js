export const coreConceptsArticle = {
  id: 'core-concepts',
  title: 'Core concepts',
  category: 'Core Concepts',
  summary: 'Definitions for nutrition and product terms that appear across fitmacros.',
  keywords: ['calories', 'macros', 'protein', 'carbs', 'fat', 'bmr', 'tdee', 'adherence'],
  sections: [
    {
      id: 'nutrition-basics',
      title: 'Nutrition basics',
      body: [
        {
          type: 'paragraph',
          text: 'Core nutrition labels in fitmacros include calories, protein, carbs, and fat. These terms should stay consistent across Today, Quick Log, Meals, History, Insights, Profile, and Premium surfaces.',
        },
        {
          type: 'table',
          columns: ['Term', 'Meaning'],
          rows: [
            ['Calories', 'The energy budget and intake value used across daily tracking.'],
            ['Protein', 'One of the main macro targets and food-entry totals.'],
            ['Carbs', 'One of the main macro targets and food-entry totals.'],
            ['Fat', 'One of the main macro targets and food-entry totals.'],
          ],
        },
      ],
    },
    {
      id: 'pending-metrics',
      title: 'Pending metric documentation',
      body: [
        {
          type: 'note',
          title: 'Pending documentation',
          text: 'BMR, TDEE, adherence, consistency, and goal-type calculations should be documented here only after the relevant calculation modules are reviewed in the current repo.',
        },
      ],
    },
  ],
};
