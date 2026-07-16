import { describe, expect, it } from 'vitest';
import { findTemplateSuggestions, scoreTemplateFit } from './todayTemplateFit.js';
describe('Today template-fit scoring', () => {
  it('selects the genuinely useful template and rejects an oversized high-fat alternative', () => {
    const suggestions = findTemplateSuggestions({ templates: [{ id: 'lean', name: 'Lean Rice Bowl', kcal: 280, proteinG: 30, carbsG: 35, fatG: 6 }, { id: 'fried', name: 'Fried Combo', kcal: 640, proteinG: 20, carbsG: 45, fatG: 28 }], remaining: { kcal: 800, proteinG: 50, carbsG: 100, fatG: 14 }, goal: 'maintain', state: 'open' });
    expect(suggestions.map((suggestion) => suggestion.template.id)).toContain('lean');
    expect(suggestions.map((suggestion) => suggestion.template.id)).not.toContain('fried');
  });
  it('does not recommend food when the chosen action is to stop or defer', () => {
    const template = { id: 'lean', name: 'Lean Rice Bowl', kcal: 280, proteinG: 30, carbsG: 35, fatG: 6 };
    const remaining = { kcal: 500, proteinG: 30, carbsG: 70, fatG: 15 };
    expect(scoreTemplateFit({ template, remaining, actionFamily: 'stop_here' })).toBeNull();
    expect(scoreTemplateFit({ template, remaining, actionFamily: 'defer_to_tomorrow' })).toBeNull();
  });
});
