import { describe, expect, it } from 'vitest';

import {
  formatDateTimeFieldValue,
  parseDateTimeFieldValue,
} from './dateTimeFieldModel';

describe('dateTimeFieldModel', () => {
  it('formats date input values without UTC conversion', () => {
    const value = new Date(2026, 8, 12, 14, 35);
    expect(formatDateTimeFieldValue(value, 'date')).toBe('2026-09-12');
    expect(formatDateTimeFieldValue(value, 'time')).toBe('14:35');
  });

  it('preserves the existing time when a local date changes', () => {
    const previous = new Date(2026, 8, 12, 14, 35);
    const next = parseDateTimeFieldValue('2026-10-03', 'date', previous);

    expect(next?.getFullYear()).toBe(2026);
    expect(next?.getMonth()).toBe(9);
    expect(next?.getDate()).toBe(3);
    expect(next?.getHours()).toBe(14);
    expect(next?.getMinutes()).toBe(35);
  });

  it('rejects impossible dates instead of normalizing them silently', () => {
    expect(parseDateTimeFieldValue('2026-02-31', 'date', new Date(2026, 0, 1))).toBeNull();
  });
});
