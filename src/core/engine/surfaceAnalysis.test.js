import { describe, expect, it } from 'vitest';

import { analyzeTodaySurface } from './surfaceAnalysis';

describe('analyzeTodaySurface', () => {
  it('treats a cut day as closed when calories are effectively gone even if carbs are still open', () => {
    const result = analyzeTodaySurface({
      todayEntriesCount: 6,
      activeTarget: {
        kcal: 2166,
        proteinG: 132,
        carbsG: 315,
        fatG: 42,
        goal: 'cut',
      },
      totals: {
        kcal: 2153,
        proteinG: 260,
        carbsG: 132,
        fatG: 65,
      },
      templates: [
        { id: 'oho', name: 'ohohoho', kcal: 125, proteinG: 10, carbsG: 10, fatG: 5 },
      ],
    });

    expect(result[0].title).toMatch(/effectively closed/i);
    expect(result.some((item) => /carried as tomorrow energy flexibility/i.test(item.description))).toBe(true);
    expect(result.some((item) => /ohohoho/i.test(item.description))).toBe(false);
  });

  it('keeps gain guidance from telling the user to leave meaningful runway unused', () => {
    const result = analyzeTodaySurface({
      todayEntriesCount: 3,
      activeTarget: {
        kcal: 3200,
        proteinG: 180,
        carbsG: 420,
        fatG: 80,
        goal: 'gain',
      },
      totals: {
        kcal: 2350,
        proteinG: 120,
        carbsG: 250,
        fatG: 50,
      },
      templates: [
        { id: 'fit', name: 'Premium Now!', kcal: 330, proteinG: 50, carbsG: 10, fatG: 10 },
      ],
    });

    expect(result[0].title).toMatch(/open enough to finish productively|do not leave the day under-fuelled/i);
    expect(result.some((item) => /leaving too much of it unused/i.test(item.description))).toBe(true);
    expect(result.some((item) => /Premium Now!/i.test(item.description))).toBe(true);
  });

  it('uses a template only when it genuinely fits the remaining runway', () => {
    const result = analyzeTodaySurface({
      todayEntriesCount: 2,
      activeTarget: {
        kcal: 2200,
        proteinG: 160,
        carbsG: 220,
        fatG: 70,
        goal: 'maintain',
      },
      totals: {
        kcal: 1400,
        proteinG: 110,
        carbsG: 120,
        fatG: 56,
      },
      templates: [
        { id: 'fit', name: 'Lean Rice Bowl', kcal: 280, proteinG: 30, carbsG: 35, fatG: 6 },
        { id: 'bad', name: 'Fried Combo', kcal: 640, proteinG: 20, carbsG: 45, fatG: 28 },
      ],
    });

    expect(result.some((item) => /Lean Rice Bowl/i.test(item.description))).toBe(true);
    expect(result.some((item) => /Fried Combo/i.test(item.description))).toBe(false);
  });
});
