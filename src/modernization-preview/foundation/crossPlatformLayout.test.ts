import { describe, expect, it } from 'vitest';

import { resolvePreviewBottomNavOffset } from './crossPlatformLayout';

describe('Modernization Preview cross-platform layout', () => {
  it('preserves the desktop web bottom-nav gap when there is no safe-area inset', () => {
    expect(resolvePreviewBottomNavOffset(0)).toBe(18);
  });

  it('keeps small browser insets from shrinking the approved nav gap', () => {
    expect(resolvePreviewBottomNavOffset(12)).toBe(18);
  });

  it('honors an installed-PWA or native home-indicator inset when larger', () => {
    expect(resolvePreviewBottomNavOffset(34)).toBe(36);
  });

  it('normalizes invalid or negative inset values', () => {
    expect(resolvePreviewBottomNavOffset(-20)).toBe(18);
    expect(resolvePreviewBottomNavOffset(Number.NaN)).toBe(18);
  });
});
