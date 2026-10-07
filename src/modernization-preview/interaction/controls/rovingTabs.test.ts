import { describe, expect, it } from 'vitest';

import {
  resolvePreviewRovingTabIndex,
  resolvePreviewRovingTabTarget,
} from './rovingTabs';

describe('Preview roving tab keyboard model', () => {
  it('uses the selected enabled tab as the single tab stop', () => {
    expect(resolvePreviewRovingTabIndex(2, [false, false, false])).toBe(2);
  });

  it('falls back to the first enabled tab when the selected tab is disabled', () => {
    expect(resolvePreviewRovingTabIndex(1, [true, true, false, false])).toBe(2);
  });

  it('wraps ArrowRight while skipping disabled tabs', () => {
    expect(resolvePreviewRovingTabTarget({
      currentIndex: 2,
      key: 'ArrowRight',
      disabled: [false, true, false],
    })).toBe(0);
  });

  it('wraps ArrowLeft while skipping disabled tabs', () => {
    expect(resolvePreviewRovingTabTarget({
      currentIndex: 0,
      key: 'ArrowLeft',
      disabled: [false, true, false],
    })).toBe(2);
  });

  it('maps Home and End to the first and last enabled tabs', () => {
    const disabled = [true, false, false, true, false];
    expect(resolvePreviewRovingTabTarget({ currentIndex: 2, key: 'Home', disabled })).toBe(1);
    expect(resolvePreviewRovingTabTarget({ currentIndex: 2, key: 'End', disabled })).toBe(4);
  });
});
