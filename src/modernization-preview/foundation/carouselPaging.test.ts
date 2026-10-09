import { describe, expect, it } from 'vitest';

import { resolveCarouselPageCount, resolveCarouselTargetOffset, resolveHeroPageIndex, resolveHeroPageTarget } from './carouselPaging';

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
  it('uses real content/viewport overflow for partial-width card shelves', () => {
    expect(resolveCarouselPageCount(896, 620, 128)).toBe(4);
    expect(resolveCarouselPageCount(620, 620, 128)).toBe(1);
    expect(resolveCarouselPageCount(0, 0, 128)).toBe(1);
    expect(resolveCarouselPageCount(1300, 650, 650)).toBe(2);
    expect(resolveCarouselTargetOffset(3, 128, 276)).toBe(276);
    expect(resolveCarouselTargetOffset(9, 128, 276)).toBe(276);
    expect(resolveCarouselTargetOffset(-1, 128, 276)).toBe(0);
  });

});
