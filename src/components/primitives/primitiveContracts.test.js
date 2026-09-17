import { describe, expect, it } from 'vitest';

import {
  getMinimumHitSlop,
  getPressableAccessibilityState,
  resolveAccessibilityLabel,
} from './accessibility';
import {
  getButtonVisualHeight,
  normalizeButtonSize,
  normalizeButtonVariant,
  textVariants,
  iconSizeRoles,
} from './primitiveContracts';

describe('universal primitive contracts', () => {
  it('preserves legacy button aliases while normalizing to universal variants', () => {
    expect(normalizeButtonVariant('ghost')).toBe('plain');
    expect(normalizeButtonVariant('compactUtility')).toBe('bordered');
    expect(normalizeButtonVariant('publicPrimary')).toBe('primary');
    expect(normalizeButtonVariant('unknown')).toBe('primary');
  });

  it('preserves approved visual button heights with accessible hit targets', () => {
    expect(normalizeButtonSize('compact')).toBe('small');
    expect(getButtonVisualHeight('small')).toBe(32);
    expect(getButtonVisualHeight('normal')).toBe(36);
    expect(getButtonVisualHeight('medium')).toBe(44);
    expect(getMinimumHitSlop(32)).toEqual({ top: 6, right: 6, bottom: 6, left: 6 });
    expect(getMinimumHitSlop(44)).toEqual({ top: 0, right: 0, bottom: 0, left: 0 });
  });


  it('exposes the authenticated mobile semantic text and icon roles additively', () => {
    expect(textVariants).toContain('navigationTitle');
    expect(textVariants).toContain('screenHeading');
    expect(textVariants).toContain('rowTitle');
    expect(textVariants).toContain('rowDetail');
    expect(textVariants).toContain('metricPrimary');
    expect(textVariants).toContain('tabLabel');
    expect(textVariants).toContain('screenTitle');
    expect(iconSizeRoles).toEqual(['small', 'standard', 'action', 'navigation']);
  });

  it('provides consistent default accessibility state and label fallbacks', () => {
    expect(resolveAccessibilityLabel(undefined, 'Save')).toBe('Save');
    expect(resolveAccessibilityLabel('Save changes', 'Save')).toBe('Save changes');
    expect(getPressableAccessibilityState({ disabled: true, busy: true, expanded: false })).toEqual({
      disabled: true,
      busy: true,
      expanded: false,
    });
  });
});
