const test = require('node:test');
const assert = require('node:assert/strict');
const {
  normalizeBarcode,
  normalizeFoodBreakdown,
  normalizeOpenFoodFactsProduct,
  parseJsonFromText,
  validateFoodPhotoRequest,
  normalizeFoodPhotoEstimate,
} = require('./foodScannerHelpers');

test('normalizeBarcode strips non-digits and rejects short values', () => {
  assert.equal(normalizeBarcode(' 0123-4567 890 '), '01234567890');
  assert.equal(normalizeBarcode('123'), '');
});

test('normalizeFoodBreakdown sanitizes component foods', () => {
  const result = normalizeFoodBreakdown([
    {
      name: ' Chicken Breast ',
      estimatedWeightGrams: '150.04',
      calories: '250.4',
      protein: '46.24',
      carbs: '0',
      fat: '5.12',
    },
    { name: '' },
  ]);

  assert.deepEqual(result, [
    {
      name: 'Chicken Breast',
      estimatedWeightGrams: 150,
      calories: 250,
      protein: 46.2,
      carbs: 0,
      fat: 5.1,
    },
  ]);
});

test('normalizeOpenFoodFactsProduct maps serving nutrition and structured breakdown', () => {
  const result = normalizeOpenFoodFactsProduct({
    status: 1,
    product: {
      product_name: 'Protein Bar',
      brands: 'Test Brand',
      serving_size: '1 bar (60 g)',
      nutriments: {
        'energy-kcal_serving': 220,
        proteins_serving: 20,
        carbohydrates_serving: 24,
        fat_serving: 7,
      },
    },
  }, '12345678');

  assert.equal(result.name, 'Protein Bar');
  assert.equal(result.brand, 'Test Brand');
  assert.equal(result.kcal, 220);
  assert.equal(result.proteinG, 20);
  assert.equal(result.carbsG, 24);
  assert.equal(result.fatG, 7);
  assert.deepEqual(result.totals, {
    calories: 220,
    protein: 20,
    carbs: 24,
    fat: 7,
  });
  assert.deepEqual(result.foods, [
    {
      name: 'Protein Bar',
      brand: 'Test Brand',
      servingSize: '1 bar (60 g)',
      estimatedWeightGrams: 0,
      calories: 220,
      protein: 20,
      carbs: 24,
      fat: 7,
    },
  ]);
});

test('validateFoodPhotoRequest rejects oversized image payloads', () => {
  const result = validateFoodPhotoRequest({
    imageBase64: 'a'.repeat(20),
    contentType: 'image/webp',
    sizeBytes: 500000,
    width: 1000,
    height: 800,
  }, { maxBytes: 1000 });
  assert.equal(result.ok, false);
  assert.match(result.error, /too large/i);
});

test('parseJsonFromText handles fenced JSON', () => {
  assert.deepEqual(parseJsonFromText('```json\n{"foodName":"Rice","calories":200}\n```'), {
    foodName: 'Rice',
    calories: 200,
  });
});

test('normalizeFoodPhotoEstimate creates componentized editable estimate shape', () => {
  const result = normalizeFoodPhotoEstimate({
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
    confidence: 'medium',
    qualityNote: 'Plate size is estimated.',
  });

  assert.equal(result.type, 'food_photo');
  assert.equal(result.name, 'Scanned meal');
  assert.equal(result.kcal, 510);
  assert.equal(result.proteinG, 51);
  assert.equal(result.confidence, 'medium');
  assert.equal(result.foods.length, 2);
  assert.deepEqual(result.totals, {
    calories: 510,
    protein: 51,
    carbs: 57,
    fat: 6,
  });
  assert.match(result.estimateDisclaimer, /inaccurate/i);
});

test('normalizeFoodPhotoEstimate keeps fallback support for flat provider responses', () => {
  const result = normalizeFoodPhotoEstimate({
    foodName: 'Chicken bowl',
    portion: '1 bowl',
    calories: 520,
    proteinG: 42.25,
    carbsG: 58.2,
    fatG: 12.4,
    qualityNote: 'Plate size is estimated.',
  });

  assert.equal(result.type, 'food_photo');
  assert.equal(result.name, 'Chicken bowl');
  assert.equal(result.proteinG, 42.3);
  assert.equal(result.foods[0].name, 'Chicken bowl');
  assert.deepEqual(result.totals, {
    calories: 520,
    protein: 42.3,
    carbs: 58.2,
    fat: 12.4,
  });
});
