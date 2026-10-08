import { describe, expect, it } from 'vitest';

import { resolveHeroPageIndex, resolveHeroPageTarget } from './carouselPaging';

describe('shared hero carousel paging', () => {
  it('reads the current page from an actual horizontal scroll offset', () => {
    expect(resolveHeroPageIndex(0, 360, 3)).toBe(0);
    expect(resolveHeroPageIndex(190, 360, 3)).toBe(1);
    expect(resolveHeroPageIndex(721, 360, 3)).toBe(2);
    expect(resolveHeroPageIndex(4000, 360, 3)).toBe(2);
  });

  it('guards empty and not-yet-measured carousels', () => {
    expect(resolveHeroPageIndex(200, 0, 3)).toBe(0);
    expect(resolveHeroPageIndex(200, 360, 0)).toBe(0);
    expect(resolveHeroPageIndex(Number.NaN, 360, 3)).toBe(0);
  });

  it('bounds next, previous, and selected dot navigation', () => {
    expect(resolveHeroPageTarget(1, 3)).toBe(1);
    expect(resolveHeroPageTarget(-1, 3)).toBe(0);
    expect(resolveHeroPageTarget(8, 3)).toBe(2);
    expect(resolveHeroPageTarget(1, 0)).toBe(0);
  });
});
