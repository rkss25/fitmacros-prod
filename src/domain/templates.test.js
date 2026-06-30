import { describe, expect, it } from 'vitest';
import {
  getTemplateSuggestedCalories,
  normalizeTemplateInput,
  sanitizeTemplateForWrite,
  validateTemplateInput,
  buildAutoLogTimestampForDay,
} from './templates';

describe('templates domain', () => {
  it('normalizes template input', () => {
    const result = normalizeTemplateInput({
      name: 'Chicken Rice',
      category: 'lunch',
      description: 'Grilled with garlic and lemon.',
      defaultServings: '1.5',
      proteinG: '35',
      carbsG: '50',
      fatG: '10',
      kcal: '430',
    });

    expect(result.name).toBe('Chicken Rice');
    expect(result.category).toBe('lunch');
    expect(result.description).toBe('Grilled with garlic and lemon.');
    expect(result.defaultServings).toBe(1.5);
    expect(result.proteinG).toBe(35);
    expect(result.carbsG).toBe(50);
    expect(result.fatG).toBe(10);
    expect(result.kcal).toBe(430);
    expect(result.recurringLog).toEqual({
      enabled: false,
      isInfinite: true,
      startDate: '',
      endDate: '',
      daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
      timingMode: 'category_default',
      scheduledMinuteOfDay: null,
    });
  });

  it('cleans template descriptions before saving', () => {
    const result = normalizeTemplateInput({
      name: 'Chicken Rice',
      category: 'lunch',
      description: '  grilled   chicken  \n\n\n with   garlic  , lemon  ',
      defaultServings: 1,
      proteinG: 35,
      carbsG: 50,
      fatG: 10,
      kcal: 430,
    });

    expect(result.description).toBe('Grilled chicken\n\nwith garlic, lemon');
  });

  it('keeps recurring timing future-ready while defaulting to category timestamps', () => {
    const result = normalizeTemplateInput({
      name: 'Chicken Rice',
      category: 'lunch',
      recurringLog: {
        enabled: true,
        isInfinite: true,
        startDate: '2026-04-01',
        daysOfWeek: [1, 2, 3],
      },
    });

    expect(result.recurringLog.timingMode).toBe('category_default');
    expect(result.recurringLog.scheduledMinuteOfDay).toBeNull();
  });

  it('derives stable auto-log timestamps from category defaults or future custom times', () => {
    const lunchTimestamp = buildAutoLogTimestampForDay('2026-04-20', {
      category: 'lunch',
      recurringLog: {
        enabled: true,
        isInfinite: true,
        startDate: '2026-04-01',
        daysOfWeek: [1],
      },
    });
    const customTimestamp = buildAutoLogTimestampForDay('2026-04-20', {
      category: 'snack',
      recurringLog: {
        enabled: true,
        isInfinite: true,
        startDate: '2026-04-01',
        daysOfWeek: [1],
        timingMode: 'custom_time',
        scheduledMinuteOfDay: 450,
      },
    });

    expect(lunchTimestamp.toISOString()).toContain('T13:00:00.000Z');
    expect(customTimestamp.toISOString()).toContain('T07:30:00.000Z');
  });

  it('calculates suggested calories from macros', () => {
    const result = getTemplateSuggestedCalories({
      proteinG: 30,
      carbsG: 40,
      fatG: 10,
    });

    expect(result).toBe(370);
  });

  it('validates a good custom recurring template', () => {
    const result = validateTemplateInput({
      name: 'Oats Bowl',
      category: 'breakfast',
      defaultServings: 1,
      proteinG: 25,
      carbsG: 45,
      fatG: 12,
      kcal: 388,
      recurringLog: {
        enabled: true,
        isInfinite: false,
        startDate: '2026-03-18',
        endDate: '2026-03-31',
        daysOfWeek: [1, 3, 5],
      },
    });

    expect(result.isValid).toBe(true);
  });

  it('validates an infinite recurring template with weekdays', () => {
    const result = validateTemplateInput({
      name: 'Daily Oats',
      category: 'breakfast',
      defaultServings: 1,
      proteinG: 25,
      carbsG: 45,
      fatG: 12,
      kcal: 388,
      recurringLog: {
        enabled: true,
        isInfinite: true,
        startDate: '2026-03-18',
        endDate: '',
        daysOfWeek: [1, 2, 3, 4, 5],
      },
    });

    expect(result.isValid).toBe(true);
  });

  it('flags recurring config when no weekdays are selected', () => {
    const result = validateTemplateInput({
      name: 'Chicken Rice',
      category: 'lunch',
      defaultServings: 1,
      proteinG: 35,
      carbsG: 50,
      fatG: 10,
      kcal: 430,
      recurringLog: {
        enabled: true,
        isInfinite: true,
        startDate: '2026-03-19',
        endDate: '',
        daysOfWeek: [],
      },
    });

    expect(result.isValid).toBe(false);
    expect(result.errors.recurringLog).toBeTruthy();
  });

  it('flags invalid template input', () => {
    const result = validateTemplateInput({
      name: '',
      category: 'meal',
      defaultServings: 0,
      proteinG: 999999,
      carbsG: 10,
      fatG: 10,
      kcal: 10,
      recurringLog: {
        enabled: true,
        isInfinite: false,
        startDate: '2026-03-25',
        endDate: '2026-03-20',
        daysOfWeek: [1, 2, 3],
      },
    });

    expect(result.isValid).toBe(false);
    expect(result.errors.name).toBeTruthy();
    expect(result.errors.defaultServings).toBeTruthy();
    expect(result.errors.proteinG).toBeTruthy();
    expect(result.errors.recurringLog).toBeTruthy();
  });

  it('sanitizes a valid template for write', () => {
    const result = sanitizeTemplateForWrite({
      name: 'Greek Yogurt Bowl',
      category: 'snack',
      defaultServings: '1',
      proteinG: '20',
      carbsG: '15',
      fatG: '5',
      kcal: '',
      recurringLog: {
        enabled: true,
        isInfinite: true,
        startDate: '2026-03-18',
        endDate: '2026-04-01',
        daysOfWeek: [1, 2, 3, 4, 5],
      },
    });

    expect(result.name).toBe('Greek Yogurt Bowl');
    expect(result.category).toBe('snack');
    expect(result.defaultServings).toBe(1);
    expect(result.proteinG).toBe(20);
    expect(result.carbsG).toBe(15);
    expect(result.fatG).toBe(5);
    expect(result.kcal).toBeGreaterThan(0);
    expect(result.recurringLog).toEqual({
      enabled: true,
      isInfinite: true,
      startDate: '2026-03-18',
      endDate: '',
      daysOfWeek: [1, 2, 3, 4, 5],
      timingMode: 'category_default',
      scheduledMinuteOfDay: null,
    });
  });


  it('normalizes persisted food image metadata and clears preset icon for image templates', () => {
    const result = sanitizeTemplateForWrite({
      name: 'Salmon Bowl',
      category: 'lunch',
      foodIconId: 'salmon-fillet',
      foodImage: {
        source: 'uploaded',
        storagePath: 'meal_images/user-1/salmon.webp',
        contentType: 'image/webp',
        width: 1080,
        height: 810,
        sizeBytes: 138000,
      },
      defaultServings: 1,
      proteinG: 38,
      carbsG: 40,
      fatG: 14,
      kcal: 438,
    });

    expect(result.foodIconId).toBe('');
    expect(result.foodImage).toEqual({
      source: 'uploaded',
      storagePath: 'meal_images/user-1/salmon.webp',
      contentType: 'image/webp',
      width: 1080,
      height: 810,
      sizeBytes: 138000,
    });
  });

  it('throws when sanitizing invalid template', () => {
    expect(() =>
      sanitizeTemplateForWrite({
        name: '',
        category: 'meal',
        defaultServings: 0,
        proteinG: 10,
        carbsG: 10,
        fatG: 10,
        kcal: 100,
      })
    ).toThrow();
  });

  it('normalizes invalid recurring-log dates safely', () => {
    const result = normalizeTemplateInput({
      name: 'Meal Prep',
      category: 'meal',
      defaultServings: 1,
      proteinG: 40,
      carbsG: 50,
      fatG: 15,
      kcal: 495,
      recurringLog: {
        enabled: true,
        isInfinite: false,
        startDate: 'bad-date',
        endDate: 'also-bad',
        daysOfWeek: ['1', '3', '8', '-1'],
      },
    });

    expect(result.recurringLog).toEqual({
      enabled: true,
      isInfinite: false,
      startDate: '',
      endDate: '',
      daysOfWeek: [1, 3],
      timingMode: 'category_default',
      scheduledMinuteOfDay: null,
    });
  });
});

// FILE: /src/domain/templates.test.js