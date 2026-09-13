import { describe, expect, it } from 'vitest';
import {
  buildLinePath,
  buildStackedAreaPath,
  createChartGeometry,
  getChartX,
  getChartY,
  getNearestChartIndex,
} from './nativeChartGeometry';

const geometry = createChartGeometry({
  width: 300,
  height: 180,
  padding: { top: 12, right: 12, bottom: 28, left: 36 },
  domain: [0, 100],
});

describe('native chart geometry', () => {
  it('maps indexes and values into the plot frame', () => {
    expect(getChartX(0, 3, geometry)).toBe(36);
    expect(getChartX(2, 3, geometry)).toBe(288);
    expect(getChartY(100, geometry)).toBe(12);
    expect(getChartY(0, geometry)).toBe(152);
  });

  it('selects the nearest data point for scrub input', () => {
    expect(getNearestChartIndex(36, 5, geometry)).toBe(0);
    expect(getNearestChartIndex(288, 5, geometry)).toBe(4);
  });

  it('builds line and stacked area paths', () => {
    expect(buildLinePath([{ value: 10 }, { value: 20 }], 'value', geometry)).toMatch(/^M /);
    expect(buildStackedAreaPath([{ a: 10, b: 20 }, { a: 12, b: 18 }], 'b', ['a'], geometry)).toContain('Z');
  });
});
