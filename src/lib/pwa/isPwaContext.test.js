import { afterEach, describe, expect, it, vi } from 'vitest';

import { getIsPwaContext } from './isPwaContext';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('getIsPwaContext', () => {
  it('returns false without a browser window', () => {
    expect(getIsPwaContext({})).toBe(false);
  });

  it('returns true for standalone display mode', () => {
    const environment = {
      window: {
        matchMedia: vi.fn(() => ({ matches: true })),
        navigator: {},
      },
    };
    expect(getIsPwaContext(environment)).toBe(true);
  });

  it('returns true for the iOS standalone flag', () => {
    const environment = {
      window: {
        matchMedia: vi.fn(() => ({ matches: false })),
        navigator: { standalone: true },
      },
    };
    expect(getIsPwaContext(environment)).toBe(true);
  });

  it('returns false for a normal browser tab', () => {
    const environment = {
      window: {
        matchMedia: vi.fn(() => ({ matches: false })),
        navigator: { standalone: false },
      },
    };
    expect(getIsPwaContext(environment)).toBe(false);
  });
});
