const test = require('node:test');
const assert = require('node:assert/strict');
const {
  BARCODE_MAPPING_VERSION,
  FOOD_PHOTO_ESTIMATE_RESPONSE_SCHEMA,
  isBarcodeNutritionResultUsable,
  isFoodPhotoEstimateUsable,
  normalizeBarcode,
  normalizeFoodBreakdown,
  normalizeOpenFoodFactsProduct,
  parseJsonFromText,
  parsePackageMeasure,
  parseServingGrams,
  sanitizeCachedBarcodeProduct,
  validateFoodPhotoRequest,
  normalizeFoodPhotoEstimate,
  buildFoodPhotoPrompt,
  buildGeminiFoodPhotoRequest,
  extractGeminiProviderError,
  shouldRetryGeminiFoodPhotoWithoutSchema,
} = require('./foodScannerHelpers');


test('buildFoodPhotoPrompt handles packaged foods without claiming exact label data', () => {
  const prompt = buildFoodPhotoPrompt();

  assert.match(prompt, /packaged, canned, bottled, or branded foods/i);
  assert.match(prompt, /nutrition label/i);
  assert.match(prompt, /do not invent exact label nutrition/i);
  assert.match(prompt, /package scale/i);
  assert.match(prompt, /rice, pasta, noodles/i);
  assert.match(prompt, /sauces, oil-heavy dishes/i);
  assert.match(prompt, /drinks, coffee, milk/i);
  assert.match(prompt, /Totals must equal the visible components/i);
});

test('normalizeBarcode strips non-digits and rejects short values', () => {
  assert.equal(normalizeBarcode(' 0123-4567 890 '), '01234567890');
  assert.equal(normalizeBarcode('123'), '');
});

test('parseServingGrams reads grams and ounces from serving text', () => {
  assert.equal(parseServingGrams('1 bar (60 g)'), 60);
  assert.equal(parseServingGrams('2 oz'), 56.7);
  assert.equal(parseServingGrams(45), 45);
  assert.equal(parseServingGrams('1 pack'), 0);
});

test('parsePackageMeasure reads package mass, volume, and multipack quantities', () => {
  assert.deepEqual(parsePackageMeasure('200 g'), { amount: 200, unit: 'g', unitClass: 'mass', label: '200g' });
  assert.deepEqual(parsePackageMeasure('330 ml'), { amount: 330, unit: 'ml', unitClass: 'volume', label: '330ml' });
  assert.deepEqual(parsePackageMeasure('2 x 100g'), { amount: 200, unit: 'g', unitClass: 'mass', label: '200g' });
  assert.deepEqual(parsePackageMeasure('1 L'), { amount: 1000, unit: 'ml', unitClass: 'volume', label: '1000ml' });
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
  assert.equal(result.confidence, 'high');
  assert.equal(result.dataQuality, 'complete');
  assert.equal(result.nutritionBasis, 'serving');
  assert.equal(result.mappingVersion, BARCODE_MAPPING_VERSION);
  assert.equal(result.suggestedServings, 1);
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

test('normalizeOpenFoodFactsProduct scales per-100g nutrition when serving grams are parseable', () => {
  const result = normalizeOpenFoodFactsProduct({
    status: 1,
    product: {
      product_name: 'Protein Bar',
      brands: 'Test Brand',
      serving_size: '1 bar (60 g)',
      nutriments: {
        'energy-kcal_100g': 400,
        proteins_100g: 30,
        carbohydrates_100g: 40,
        fat_100g: 10,
      },
    },
  }, '12345678');

  assert.equal(result.kcal, 240);
  assert.equal(result.proteinG, 18);
  assert.equal(result.carbsG, 24);
  assert.equal(result.fatG, 6);
  assert.equal(result.servingSize, '1 bar (60 g)');
  assert.equal(result.servingGrams, 60);
  assert.equal(result.nutritionBasis, 'scaled_per_100g');
  assert.equal(result.suggestedServings, 1);
  assert.equal(result.confidence, 'medium');
  assert.equal(result.dataQuality, 'review');
  assert.equal(result.reviewNeeded, true);
  assert.match(result.qualityNote, /scaled/i);
});

test('normalizeOpenFoodFactsProduct labels per-100g nutrition when serving grams cannot be parsed', () => {
  const result = normalizeOpenFoodFactsProduct({
    status: 1,
    product: {
      product_name: 'Cereal',
      serving_size: '1 bowl',
      nutriments: {
        'energy-kcal_100g': 380,
        proteins_100g: 8,
        carbohydrates_100g: 70,
        fat_100g: 4,
      },
    },
  }, '87654321');

  assert.equal(result.kcal, 380);
  assert.equal(result.proteinG, 8);
  assert.equal(result.carbsG, 70);
  assert.equal(result.fatG, 4);
  assert.equal(result.servingSize, 'per 100g');
  assert.equal(result.nutritionBasis, 'per_100g');
  assert.equal(result.reviewNeeded, true);
  assert.match(result.qualityNote, /per 100g/i);
});


test('normalizeOpenFoodFactsProduct ignores blank kcal fields and falls back to kJ energy', () => {
  const result = normalizeOpenFoodFactsProduct({
    status: 1,
    product: {
      product_name: 'Protein Meal',
      brands: 'Test Brand',
      serving_size: '100 g',
      nutriments: {
        'energy-kcal_serving': '',
        'energy-kj_serving': 794.96,
        proteins_serving: 19,
        carbohydrates_serving: 9,
        fat_serving: 8,
      },
    },
  }, '12345678');

  assert.equal(result.kcal, 190);
  assert.equal(result.proteinG, 19);
  assert.equal(result.carbsG, 9);
  assert.equal(result.fatG, 8);
  assert.equal(result.confidence, 'high');
  assert.equal(result.dataQuality, 'complete');
});

test('normalizeOpenFoodFactsProduct ignores zero kcal when positive kJ energy exists', () => {
  const result = normalizeOpenFoodFactsProduct({
    status: 1,
    product: {
      product_name: 'Ritz Cheese Flavour',
      brands: 'Ritz',
      serving_size: 'portion 60 g',
      nutriments: {
        'energy-kcal_serving': 0,
        'energy-kj_serving': 820.3,
        proteins_serving: 2.8,
        carbohydrates_serving: 26,
        fat_serving: 9,
      },
    },
  }, '6297000000000');

  assert.equal(result.kcal, 196);
  assert.equal(result.proteinG, 2.8);
  assert.equal(result.carbsG, 26);
  assert.equal(result.fatG, 9);
  assert.equal(result.confidence, 'high');
  assert.equal(result.dataQuality, 'complete');
});

test('normalizeOpenFoodFactsProduct converts generic per-100g energy from kJ when kcal is missing', () => {
  const result = normalizeOpenFoodFactsProduct({
    status: 1,
    product: {
      product_name: 'Snack Bowl',
      serving_size: '40 g',
      nutriments: {
        energy_100g: 1046,
        proteins_100g: 10,
        carbohydrates_100g: 30,
        fat_100g: 5,
      },
    },
  }, '87654321');

  assert.equal(result.kcal, 100);
  assert.equal(result.proteinG, 4);
  assert.equal(result.carbsG, 12);
  assert.equal(result.fatG, 2);
  assert.equal(result.nutritionBasis, 'scaled_per_100g');
});


test('normalizeOpenFoodFactsProduct suggests package servings for 200g package with 100g serving', () => {
  const result = normalizeOpenFoodFactsProduct({
    status: 1,
    product: {
      product_name: 'Century Tuna Caldereta',
      brands: 'Century',
      quantity: '200 g',
      serving_size: '100 g',
      nutriments: {
        'energy-kcal_100g': 90,
        proteins_100g: 8,
        carbohydrates_100g: 10,
        fat_100g: 2.5,
      },
    },
  }, '4800000000000');

  assert.equal(result.kcal, 90);
  assert.equal(result.servingSize, '100 g');
  assert.equal(result.packageQuantity, '200 g');
  assert.equal(result.packageQuantityGrams, 200);
  assert.equal(result.suggestedServings, 2);
  assert.deepEqual(result.packageMeasure, { amount: 200, unit: 'g', unitClass: 'mass', label: '200g' });
});

test('normalizeOpenFoodFactsProduct suggests volume servings for 330ml drink with 100ml basis', () => {
  const result = normalizeOpenFoodFactsProduct({
    status: 1,
    product: {
      product_name: 'Regular Soda',
      quantity: '330 ml',
      serving_size: '100 ml',
      nutriments: {
        'energy-kcal_100g': 42,
        proteins_100g: 0,
        carbohydrates_100g: 10.6,
        fat_100g: 0,
      },
    },
  }, '4800000000001');

  assert.equal(result.kcal, 42);
  assert.equal(result.servingSize, '100 ml');
  assert.equal(result.servingMilliliters, 100);
  assert.equal(result.packageQuantityMilliliters, 330);
  assert.equal(result.suggestedServings, 3.3);
  assert.equal(result.nutritionBasisLabel, 'per 100ml values scaled to 100ml');
});

test('sanitizeCachedBarcodeProduct ignores stale mapping versions', () => {
  assert.equal(sanitizeCachedBarcodeProduct({ barcode: '12345678', mappingVersion: 1 }), null);
});
test('isBarcodeNutritionResultUsable rejects impossible zero-calorie barcode nutrition', () => {
  assert.equal(isBarcodeNutritionResultUsable({
    nutritionBasis: 'serving',
    foods: [{ name: 'Ritz Cheese Flavour', calories: 0, protein: 2.8, carbs: 26, fat: 9 }],
    totals: { calories: 0, protein: 2.8, carbs: 26, fat: 9 },
  }), false);
});

test('sanitizeCachedBarcodeProduct rejects impossible zero-calorie cached nutrition', () => {
  assert.equal(sanitizeCachedBarcodeProduct({
    barcode: '12345678',
    mappingVersion: BARCODE_MAPPING_VERSION,
    nutritionBasis: 'serving',
    name: 'Ritz Cheese Flavour',
    foods: [{ name: 'Ritz Cheese Flavour', calories: 0, protein: 2.8, carbs: 26, fat: 9 }],
    totals: { calories: 0, protein: 2.8, carbs: 26, fat: 9 },
  }), null);
});


test('sanitizeCachedBarcodeProduct keeps current mapping versions', () => {
  const result = sanitizeCachedBarcodeProduct({
    barcode: '12345678',
    mappingVersion: BARCODE_MAPPING_VERSION,
    name: 'Protein Bar',
    nutritionBasis: 'serving',
    foods: [{ name: 'Protein Bar', calories: 220, protein: 20, carbs: 24, fat: 7 }],
    totals: { calories: 220, protein: 20, carbs: 24, fat: 7 },
  });

  assert.equal(result.name, 'Protein Bar');
  assert.equal(result.cached, true);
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

test('buildGeminiFoodPhotoRequest includes structured response schema and inline image payload', () => {
  const request = buildGeminiFoodPhotoRequest({
    imageBase64: 'abc123',
    contentType: 'image/webp',
  });

  assert.equal(request.generationConfig.responseMimeType, 'application/json');
  assert.equal(request.generationConfig.responseSchema, FOOD_PHOTO_ESTIMATE_RESPONSE_SCHEMA);
  assert.equal(request.generationConfig.responseSchema.properties.foods.type, 'ARRAY');
  assert.deepEqual(request.generationConfig.responseSchema.properties.confidence.enum, ['low', 'medium', 'high']);
  assert.deepEqual(request.generationConfig.responseSchema.required, ['foods', 'totals', 'confidence', 'qualityNote']);
  assert.equal(request.contents[0].parts[1].inline_data.mime_type, 'image/webp');
  assert.equal(request.contents[0].parts[1].inline_data.data, 'abc123');
});

test('buildGeminiFoodPhotoRequest can omit structured schema for provider fallback', () => {
  const request = buildGeminiFoodPhotoRequest({
    imageBase64: 'abc123',
    contentType: 'image/jpeg',
  }, { structuredOutput: false });

  assert.equal(request.generationConfig.responseMimeType, 'application/json');
  assert.equal(Object.prototype.hasOwnProperty.call(request.generationConfig, 'responseSchema'), false);
  assert.equal(request.contents[0].parts[1].inline_data.mime_type, 'image/jpeg');
});

test('extractGeminiProviderError returns sanitized provider diagnostics', () => {
  const result = extractGeminiProviderError({
    error: {
      code: 503,
      status: 'UNAVAILABLE',
      message: 'Provider failed with API key AIzaSyFakeFakeFakeFakeFakeFakeFake and long data ' + 'a'.repeat(400),
    },
  });

  assert.equal(result.providerStatus, 'UNAVAILABLE');
  assert.equal(result.providerCode, '503');
  assert.match(result.providerMessage, /\[redacted-api-key\]/);
  assert.match(result.providerMessage, /\[redacted-long-token\]/);
  assert.ok(result.providerMessage.length <= 240);
});

test('shouldRetryGeminiFoodPhotoWithoutSchema retries schema-like provider failures only', () => {
  assert.equal(shouldRetryGeminiFoodPhotoWithoutSchema({ status: 400, providerStatus: 'INVALID_ARGUMENT' }), true);
  assert.equal(shouldRetryGeminiFoodPhotoWithoutSchema({ status: 503, providerStatus: 'UNAVAILABLE' }), true);
  assert.equal(shouldRetryGeminiFoodPhotoWithoutSchema({ status: 429 }), false);
  assert.equal(shouldRetryGeminiFoodPhotoWithoutSchema({ status: 403 }), false);
});

test('normalizeFoodPhotoEstimate returns null for empty unusable estimates', () => {
  const result = normalizeFoodPhotoEstimate({
    foods: [],
    totals: {
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
    },
    confidence: 'low',
    qualityNote: 'No clear food was visible.',
  });

  assert.equal(result, null);
});

test('normalizeFoodPhotoEstimate normalizes invalid confidence and marks review needed', () => {
  const result = normalizeFoodPhotoEstimate({
    foods: [
      {
        name: 'Rice bowl',
        estimatedWeightGrams: 350,
        calories: 620,
        protein: 28,
        carbs: 82,
        fat: 18,
      },
    ],
    totals: {
      calories: 620,
      protein: 28,
      carbs: 82,
      fat: 18,
    },
    confidence: 'probably',
    qualityNote: 'Portion size is estimated.',
  });

  assert.equal(result.confidence, 'low');
  assert.equal(result.reviewNeeded, true);
  assert.equal(result.kcal, 620);
});

test('isFoodPhotoEstimateUsable accepts totals fallback and rejects nutrition-free shapes', () => {
  assert.equal(isFoodPhotoEstimateUsable({
    foods: [],
    totals: { calories: 450, protein: 25, carbs: 42, fat: 12 },
  }), true);
  assert.equal(isFoodPhotoEstimateUsable({
    foods: [{ name: 'Unknown', calories: 0, protein: 0, carbs: 0, fat: 0 }],
    totals: { calories: 0, protein: 0, carbs: 0, fat: 0 },
  }), false);
});

