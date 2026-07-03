export const calculationsArticle = {
  id: 'calculations',
  title: 'Calculations',
  category: 'Calculations',
  summary: 'Starter area for target, macro, calorie, and planning calculation documentation.',
  keywords: ['targets', 'calculation', 'macro split', 'recommended targets', 'manual targets'],
  sections: [
    {
      id: 'calculation-documentation-rule',
      title: 'Calculation documentation rule',
      body: [
        {
          type: 'paragraph',
          text: 'Calculation notes in this wiki must be copied from verified domain or feature code. Do not document formulas from memory or product intent unless the implementation has been inspected in the current repo.',
        },
      ],
    },
    {
      id: 'planned-calculation-topics',
      title: 'Planned calculation topics',
      body: [
        {
          type: 'list',
          items: [
            'Recommended versus manual targets.',
            'BMR and TDEE calculation inputs.',
            'Macro split and gram targets.',
            'Goal direction and target-weight effects.',
            'Simulator and projection assumptions.',
          ],
        },
      ],
    },
  ],
};
