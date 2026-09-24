import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
describe('shared Food logging source ownership', () => {
  it('shares the category filters and food imagery on web and native', () => {
    const source = readFileSync('src/features/quick-log/universal/FoodLogScreen.jsx', 'utf8');
    expect(source).toContain("['breakfast', 'lunch', 'dinner', 'snack']");
    expect(source).toContain('<FoodPhoto');
    expect(source).toContain('onChange={c.setActiveCategory}');
    for (const route of ['src/app/(protected)/(tabs)/quick-log.web.tsx', 'src/features/quick-log/native/QuickLogNativeScreen.tsx']) expect(readFileSync(route, 'utf8')).toContain('FoodLogScreen');
  });
});
