import { describe, expect, it } from 'vitest';
import { suppressTodayLinesForRecurringPattern } from './todayRecurringPatterns.js';
describe('Today recurring-pattern suppression', () => {
  it('removes generic carb-room lines when protein-carb crowding already explains the drift', () => {
    const recurringPatternLine = { id: 'today-recurring-pattern', description: 'Recurring pattern' };
    const lines = suppressTodayLinesForRecurringPattern([recurringPatternLine, { id: 'today-open-carb-room', description: 'Generic carb room' }, { id: 'today-protein-gap', description: 'Protein gap' }], { recurringPatternLine, recurringPattern: { patternType: 'protein-carb-crowding' } });
    expect(lines.map((line) => line.id)).toEqual(['today-recurring-pattern', 'today-protein-gap']);
  });
  it('keeps ordinary lines unchanged when there is no recurring-pattern card', () => {
    const lines = [{ id: 'today-open-carb-room', description: 'Generic carb room' }];
    expect(suppressTodayLinesForRecurringPattern(lines)).toEqual(lines);
  });
});
