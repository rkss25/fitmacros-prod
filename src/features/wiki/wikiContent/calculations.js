export const calculationsArticle = {
  id: 'calculations',
  title: 'Calculations',
  category: 'Calculations',
  summary: 'Code-verified recommendation rules for physiology, calories, and macro targets.',
  keywords: ['calculation', 'mifflin', 'tdee', 'macro split', 'protein', 'fat', 'carb floor'],
  sections: [
    {
      id: 'physiology-formulas',
      title: 'Physiology formulas',
      body: [
        {
          type: 'paragraph',
          text: 'computeEngineBmr in src/core/engine/physiology/physiology.js uses Mifflin-St Jeor. For female users it returns 10×weightKg + 6.25×heightCm − 5×age − 161. For male users it returns 10×weightKg + 6.25×heightCm − 5×age + 5. TDEE is the rounded BMR multiplied by the selected activity multiplier.',
        },
      ],
    },
    {
      id: 'goal-calorie-adjustments',
      title: 'Goal calorie adjustments',
      body: [
        {
          type: 'table',
          columns: ['Goal', 'Base rate', 'Bounded adjustment', 'Extra rule'],
          rows: [
            ['cut', '−12% of TDEE', 'absolute deficit clamped between 250 and 500 kcal', 'result still respects calorie floors and the hard minimum'],
            ['maintain', '0%', 'no adjustment', 'recommended calories stay at TDEE unless manually changed'],
            ['gain', '+8% of TDEE', 'absolute surplus clamped between 150 and 300 kcal', 'surplus is additionally capped to TDEE + 1000 kcal'],
          ],
        },
        {
          type: 'note',
          title: 'Calorie floors',
          text: 'The shared thresholds currently use sex-based calorie floors of 1200 kcal for female users and 1400 kcal for male users, plus an absolute hard minimum of 800 kcal.',
        },
      ],
    },
    {
      id: 'macro-recommendation-rules',
      title: 'Macro recommendation rules',
      body: [
        {
          type: 'table',
          columns: ['Rule group', 'Current implementation'],
          rows: [
            ['Protein factor', 'cut 2.2 g/kg, maintain 1.85 g/kg, gain 2.0 g/kg'],
            ['Protein floor', 'cut 1.8 g/kg, maintain 1.6 g/kg, gain 1.6 g/kg'],
            ['Fat factor', 'cut 0.7 g/kg, maintain 0.75 g/kg, gain 0.8 g/kg'],
            ['Fat minimums', 'minimum 35 g and at least 20% of calories'],
            ['Fat preferred max', '35% of calories'],
            ['Carb floor', 'minimum 50 g, then weight-based floor of 0.8 / 1.0 / 1.2 g per kg for cut / maintain / gain, capped at 140 g'],
            ['Carb preferred max', '60% of calories before additional fat expansion is attempted'],
          ],
        },
      ],
    },
    {
      id: 'alignment-model',
      title: 'Alignment model',
      body: [
        {
          type: 'paragraph',
          text: 'buildEngineTargetAlignment compares the recommended target with the active target component by component. The thresholds classify slight, moderate, strong, and severe misalignment using percent-distance bands from the recommended values.',
        },
        {
          type: 'note',
          title: 'Where to extend',
          text: 'If a future section needs the full alignment scoring details, document them directly from src/core/engine/targets/targets.js and the governance threshold/weight files rather than summarizing loosely.',
        },
      ],
    },
  ],
};
