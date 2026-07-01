import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('QuickLogScreen category menu icons', () => {
  it('uses the same meal category icon semantics as Today for category filter menu items', () => {
    const source = readFileSync('src/features/quick-log/QuickLogScreen.jsx', 'utf8');

    expect(source).toContain("{ key: 'breakfast', label: 'Breakfast', icon: appIcons.meals.breakfast }");
    expect(source).toContain("{ key: 'lunch', label: 'Lunch', icon: appIcons.meals.lunch }");
    expect(source).toContain("{ key: 'dinner', label: 'Dinner', icon: appIcons.meals.dinner }");
    expect(source).toContain("{ key: 'snack', label: 'Snack', icon: appIcons.meals.snack }");
  });
});
