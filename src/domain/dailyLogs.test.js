import {
  buildAdjustmentEntry,
  buildDaySummary,
  buildEmptyDayTotals,
  buildLoggedEntryFromTemplate,
  areTemplateSnapshotsEqual,
  computeAdjustmentDeltaTotals,
  getEntryTotals,
  isAdjustmentEntry,
  isZeroDayTotals,
  mergeDayTotals,
  normalizeDayEntry,
  normalizeDaySummary,
  sanitizeDayEntryForWrite,
  validateDayEntryInput,
} from './dailyLogs';

describe('daily logs domain', () => {
  it('builds empty day totals', () => {
    expect(buildEmptyDayTotals()).toEqual({
      proteinG: 0,
      carbsG: 0,
      fatG: 0,
      kcal: 0,
    });
  });

  it('normalizes a day entry', () => {
    const entry = normalizeDayEntry({
      id: 'entry-1',
      templateName: 'Chicken Bowl',
      category: 'lunch',
      servings: '2',
      proteinG: '40',
      carbsG: '30',
      fatG: '10',
      kcal: '370',
    });

    expect(entry.id).toBe('entry-1');
    expect(entry.servings).toBe(2);
    expect(entry.proteinG).toBe(40);
    expect(entry.carbsG).toBe(30);
    expect(entry.fatG).toBe(10);
    expect(entry.kcal).toBe(370);
  });

  it('cleans logged entry descriptions before saving', () => {
    const entry = normalizeDayEntry({
      id: 'entry-1',
      templateName: 'Chicken Bowl',
      category: 'lunch',
      description: '  homemade   bowl  \n\n\n chicken   and   rice  ',
      servings: 1,
      proteinG: 40,
      carbsG: 30,
      fatG: 10,
      kcal: 370,
    });

    expect(entry.description).toBe('Homemade bowl\n\nchicken and rice');
  });

  it('keeps adjustment descriptions empty', () => {
    const entry = normalizeDayEntry({
      source: 'adjustment',
      description: '  should not be saved  ',
      proteinG: 1,
      carbsG: 1,
      fatG: 1,
      kcal: 1,
    });

    expect(entry.description).toBe('');
  });

  it('extracts entry totals', () => {
    const totals = getEntryTotals({
      templateName: 'Meal',
      servings: 1,
      proteinG: 25,
      carbsG: 40,
      fatG: 12,
      kcal: 368,
    });

    expect(totals).toEqual({
      proteinG: 25,
      carbsG: 40,
      fatG: 12,
      kcal: 368,
    });
  });

  it('merges totals by addition', () => {
    const result = mergeDayTotals(
      { proteinG: 20, carbsG: 30, fatG: 10, kcal: 290 },
      { proteinG: 10, carbsG: 15, fatG: 5, kcal: 145 },
      'add'
    );

    expect(result).toEqual({
      proteinG: 30,
      carbsG: 45,
      fatG: 15,
      kcal: 435,
    });
  });

  it('merges totals by subtraction without going negative', () => {
    const result = mergeDayTotals(
      { proteinG: 20, carbsG: 30, fatG: 10, kcal: 290 },
      { proteinG: 25, carbsG: 40, fatG: 12, kcal: 400 },
      'subtract'
    );

    expect(result).toEqual({
      proteinG: 0,
      carbsG: 0,
      fatG: 0,
      kcal: 0,
    });
  });

  it('supports signed adjustment totals', () => {
    const result = mergeDayTotals(
      { proteinG: 120, carbsG: 180, fatG: 50, kcal: 1900 },
      { proteinG: -10, carbsG: 20, fatG: -5, kcal: -200 },
      'add'
    );

    expect(result).toEqual({
      proteinG: 110,
      carbsG: 200,
      fatG: 45,
      kcal: 1700,
    });
  });

  it('builds and normalizes a summary', () => {
    const summary = buildDaySummary(
      '2026-03-09',
      { proteinG: 120, carbsG: 200, fatG: 60, kcal: 1820 },
      4
    );

    const normalized = normalizeDaySummary(summary);

    expect(normalized.dayId).toBe('2026-03-09');
    expect(normalized.entryCount).toBe(4);
    expect(normalized.totals.kcal).toBe(1820);
  });

  it('builds a logged entry from a template', () => {
    const entry = buildLoggedEntryFromTemplate(
      {
        id: 'template-1',
        name: 'Salmon Rice',
        category: 'dinner',
        proteinG: 35,
        carbsG: 45,
        fatG: 12,
        kcal: 428,
      },
      2
    );

    expect(entry.templateId).toBe('template-1');
    expect(entry.templateName).toBe('Salmon Rice');
    expect(entry.servings).toBe(2);
    expect(entry.proteinG).toBe(70);
    expect(entry.carbsG).toBe(90);
    expect(entry.fatG).toBe(24);
    expect(entry.kcal).toBe(856);
  });


  it('preserves food image metadata in logged entries and template snapshots', () => {
    const foodImage = {
      source: 'uploaded',
      storagePath: 'meal_images/user-1/salmon.webp',
      contentType: 'image/webp',
      width: 1080,
      height: 810,
      sizeBytes: 138000,
    };
    const entry = buildLoggedEntryFromTemplate(
      {
        id: 'template-1',
        name: 'Salmon Rice',
        category: 'dinner',
        foodIconId: 'salmon-fillet',
        foodImage,
        proteinG: 35,
        carbsG: 45,
        fatG: 12,
        kcal: 428,
      },
      1
    );

    expect(entry.foodIconId).toBe('');
    expect(entry.foodImage).toEqual(foodImage);
    expect(entry.templateSnapshot.foodImage).toEqual(foodImage);
  });

  it('treats favorite as template UI metadata when comparing snapshots', () => {
    expect(
      areTemplateSnapshotsEqual(
        {
          name: 'Chicken Bowl',
          category: 'lunch',
          favorite: false,
          proteinG: 35,
          carbsG: 45,
          fatG: 12,
          kcal: 428,
        },
        {
          name: 'Chicken Bowl',
          category: 'lunch',
          favorite: true,
          proteinG: 35,
          carbsG: 45,
          fatG: 12,
          kcal: 428,
        }
      )
    ).toBe(true);
  });

  it('builds an adjustment entry from target totals', () => {
    const entry = buildAdjustmentEntry(
      { kcal: 2100, proteinG: 170, carbsG: 210, fatG: 60 },
      { kcal: 2300, proteinG: 160, carbsG: 160, fatG: 75 }
    );

    expect(isAdjustmentEntry(entry)).toBe(true);
    expect(entry.templateName).toBe('Adjustment');
    expect(entry.kcal).toBe(-200);
    expect(entry.proteinG).toBe(10);
    expect(entry.carbsG).toBe(50);
    expect(entry.fatG).toBe(-15);
    expect(entry.adjustmentMeta?.targetTotals?.kcal).toBe(2100);
  });

  it('computes zero adjustment totals correctly', () => {
    const deltaTotals = computeAdjustmentDeltaTotals(
      { kcal: 2000, proteinG: 150, carbsG: 180, fatG: 65 },
      { kcal: 2000, proteinG: 150, carbsG: 180, fatG: 65 }
    );

    expect(isZeroDayTotals(deltaTotals)).toBe(true);
  });

  it('validates a proper day entry', () => {
    const result = validateDayEntryInput({
      templateName: 'Meal',
      category: 'meal',
      servings: 1,
      proteinG: 30,
      carbsG: 20,
      fatG: 10,
      kcal: 290,
    });

    expect(result.isValid).toBe(true);
  });

  it('validates a proper adjustment entry', () => {
    const result = validateDayEntryInput(
      buildAdjustmentEntry(
        { kcal: 2000, proteinG: 160, carbsG: 190, fatG: 60 },
        { kcal: 2200, proteinG: 150, carbsG: 140, fatG: 75 }
      )
    );

    expect(result.isValid).toBe(true);
  });

  it('rejects an invalid day entry', () => {
    const result = validateDayEntryInput({
      templateName: '',
      category: 'meal',
      servings: 0,
      proteinG: 999999,
      carbsG: 10,
      fatG: 10,
      kcal: 100,
    });

    expect(result.isValid).toBe(false);
    expect(result.errors.servings).toBeTruthy();
    expect(result.errors.proteinG).toBeTruthy();
  });

  it('sanitizes a valid day entry', () => {
    const result = sanitizeDayEntryForWrite({
      templateId: 'template-1',
      templateName: 'Meal',
      category: 'meal',
      servings: 1,
      proteinG: 30,
      carbsG: 20,
      fatG: 10,
      kcal: 290,
    });

    expect(result.templateId).toBe('template-1');
    expect(result.templateName).toBe('Meal');
    expect(result.kcal).toBe(290);
  });

  it('sanitizes a valid adjustment entry', () => {
    const result = sanitizeDayEntryForWrite(
      buildAdjustmentEntry(
        { kcal: 2100, proteinG: 170, carbsG: 210, fatG: 60 },
        { kcal: 2300, proteinG: 160, carbsG: 160, fatG: 75 }
      )
    );

    expect(result.source).toBe('adjustment');
    expect(result.kcal).toBe(-200);
    expect(result.adjustmentMeta?.baseTotals?.kcal).toBe(2300);
  });

  it('throws for an invalid day entry', () => {
    expect(() =>
      sanitizeDayEntryForWrite({
        templateName: '',
        category: 'meal',
        servings: 0,
        proteinG: 10,
        carbsG: 10,
        fatG: 10,
        kcal: 100,
      })
    ).toThrow();
  });
});
