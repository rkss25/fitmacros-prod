import { describe, expect, it } from 'vitest';

import {
  buildMealFormFromScannerResult,
  getMealComposerTitleFromScannerResult,
} from './scannerResultMapping';

describe('scannerResultMapping', () => {
  it('maps barcode product results into the quick log form shape with a readable breakdown', () => {
    const form = buildMealFormFromScannerResult({
      type: 'barcode',
      name: 'Protein Bar',
      brand: 'Test Brand',
      servingSize: '1 bar',
      barcode: '1234567890123',
      dataSource: 'Open Food Facts',
      confidence: 'high',
      nutritionBasisLabel: 'serving',
      foods: [
        {
          name: 'Protein Bar',
          brand: 'Test Brand',
          servingSize: '1 bar',
          calories: 220,
          protein: 20,
          carbs: 24,
          fat: 7,
        },
      ],
      totals: {
        calories: 220,
        protein: 20,
        carbs: 24,
        fat: 7,
      },
    }, 'quick_log');

    expect(form).toMatchObject({
      category: 'breakfast',
      name: 'Protein Bar',
      servings: '1',
      saveAsTemplate: false,
      kcal: '220',
      proteinG: '20',
      carbsG: '24',
      fatG: '7',
    });
    expect(form.description).toContain('Scanned barcode: 1234567890123');
    expect(form.description).toContain('Source: Open Food Facts');
    expect(form.description).toContain('Protein Bar (Test Brand) — 1 bar');
    expect(form.description).toContain('220 kcal • 20g protein • 24g carbs • 7g fat');
    expect(form.description).toContain('Nutrition basis: serving');
    expect(form.description).toContain('Confidence: High');
  });

  it('maps food photo estimates into the template form shape with component breakdown copy', () => {
    const form = buildMealFormFromScannerResult({
      type: 'food_photo',
      estimatedFoodName: 'Scanned meal',
      qualityNote: 'Plate size is estimated.',
      confidence: 'medium',
      foods: [
        {
          name: 'Chicken Breast',
          estimatedWeightGrams: 150,
          calories: 250,
          protein: 46,
          carbs: 0,
          fat: 5,
        },
        {
          name: 'White Rice',
          estimatedWeightGrams: 200,
          calories: 260,
          protein: 5,
          carbs: 57,
          fat: 1,
        },
      ],
      totals: {
        calories: 510,
        protein: 51,
        carbs: 57,
        fat: 6,
      },
    }, 'template');

    expect(form).toMatchObject({
      name: 'Scanned Meal',
      defaultServings: '1',
      kcal: '510',
      proteinG: '51',
      carbsG: '57',
      fatG: '6',
    });
    expect(form.description).toContain('Estimated from food photo');
    expect(form.description).toContain('Chicken Breast — about 150g');
    expect(form.description).toContain('250 kcal • 46g protein • 0g carbs • 5g fat');
    expect(form.description).toContain('White Rice — about 200g');
    expect(form.description).toContain('Total estimate');
    expect(form.description).toContain('510 kcal • 51g protein • 57g carbs • 6g fat');
    expect(form.description).toContain('Confidence: Medium');
    expect(form.description).toContain('Confidence: Medium\n\nNote: Plate size is estimated.');
    expect(form.description).toContain('Image-based nutrition estimates may be inaccurate. Review before logging.');
  });

  it('keeps valid zero macro values editable instead of blank', () => {
    const form = buildMealFormFromScannerResult({
      type: 'food_photo',
      estimatedFoodName: 'Chicken Breast',
      foods: [
        {
          name: 'Chicken Breast',
          estimatedWeightGrams: 150,
          calories: 250,
          protein: 46,
          carbs: 0,
          fat: 5,
        },
      ],
      totals: {
        calories: 250,
        protein: 46,
        carbs: 0,
        fat: 5,
      },
    }, 'quick_log');

    expect(form.carbsG).toBe('0');
    expect(form.proteinG).toBe('46');
    expect(form.fatG).toBe('5');
    expect(form.kcal).toBe('250');
  });
  it('uses food breakdown calories when result totals contain impossible zero calories', () => {
    const form = buildMealFormFromScannerResult({
      type: 'barcode',
      name: 'Caldereta',
      barcode: '1234567890123',
      dataSource: 'Open Food Facts',
      confidence: 'medium',
      nutritionBasisLabel: 'per 100g',
      foods: [
        {
          name: 'Caldereta',
          servingSize: 'per 100g',
          calories: 90,
          protein: 8,
          carbs: 10,
          fat: 2.5,
        },
      ],
      totals: {
        calories: 0,
        protein: 8,
        carbs: 10,
        fat: 2.5,
      },
    }, 'quick_log');

    expect(form.kcal).toBe('90');
    expect(form.proteinG).toBe('8');
    expect(form.carbsG).toBe('10');
    expect(form.fatG).toBe('2.5');
    expect(form.description).toContain('90 kcal • 8g protein • 10g carbs • 2.5g fat');
  });

  it('uses the same scanned food kcal for description and editable template fields', () => {
    const form = buildMealFormFromScannerResult({
      type: 'barcode',
      name: 'Caldereta',
      barcode: '1234567890123',
      dataSource: 'Open Food Facts',
      foods: [
        {
          name: 'Caldereta',
          servingSize: 'per 100g',
          kcal: 90,
          proteinG: 8,
          carbsG: 10,
          fatG: 2.5,
        },
      ],
      totals: {
        calories: 0,
        protein: 8,
        carbs: 10,
        fat: 2.5,
      },
    }, 'template');

    expect(form.kcal).toBe('90');
    expect(form.defaultServings).toBe('1');
    expect(form.description).toContain('90 kcal • 8g protein • 10g carbs • 2.5g fat');
  });


  it('returns source-aware composer titles for scanner-opened meal composers', () => {
    expect(getMealComposerTitleFromScannerResult({ type: 'barcode' })).toBe('Barcode Scanner');
    expect(getMealComposerTitleFromScannerResult({ type: 'food_photo' })).toBe('Meal Scanner');
  });

});
