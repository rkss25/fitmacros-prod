const DEFAULT_BARCODE_CACHE_TTL_DAYS = 60;
const DEFAULT_MAX_IMAGE_BYTES = 260 * 1024;
const DEFAULT_MAX_IMAGE_BASE64_LENGTH = 380000;
const BARCODE_MAPPING_VERSION = 5;
const OFF_SOURCE_LABEL = 'Open Food Facts';
const FOOD_PHOTO_CONFIDENCE_VALUES = new Set(['low', 'medium', 'high']);
const FOOD_PHOTO_ESTIMATE_RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    foods: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          name: { type: 'STRING' },
          estimatedWeightGrams: { type: 'NUMBER' },
          calories: { type: 'NUMBER' },
          protein: { type: 'NUMBER' },
          carbs: { type: 'NUMBER' },
          fat: { type: 'NUMBER' },
        },
        required: ['name', 'estimatedWeightGrams', 'calories', 'protein', 'carbs', 'fat'],
      },
    },
    totals: {
      type: 'OBJECT',
      properties: {
        calories: { type: 'NUMBER' },
        protein: { type: 'NUMBER' },
        carbs: { type: 'NUMBER' },
        fat: { type: 'NUMBER' },
      },
      required: ['calories', 'protein', 'carbs', 'fat'],
    },
    confidence: {
      type: 'STRING',
      enum: ['low', 'medium', 'high'],
    },
    qualityNote: { type: 'STRING' },
  },
  required: ['foods', 'totals', 'confidence', 'qualityNote'],
  propertyOrdering: ['foods', 'totals', 'confidence', 'qualityNote'],
};

function clampNumber(value, min = 0, max = Number.MAX_SAFE_INTEGER) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return 0;
  return Math.min(Math.max(numeric, min), max);
}

function roundMacro(value) {
  const numeric = clampNumber(value, 0, 10000);
  return Math.round(numeric * 10) / 10;
}

function roundCalories(value) {
  return Math.round(clampNumber(value, 0, 100000));
}

function normalizeBarcode(value) {
  const barcode = String(value || '').replace(/[^0-9]/g, '').slice(0, 32);
  if (barcode.length < 6 || barcode.length > 32) return '';
  return barcode;
}

function readFirstText(values = []) {
  return values
    .map((value) => String(value || '').trim())
    .find(Boolean) || '';
}

function readOptionalNutrient(nutriments = {}, keys = []) {
  for (const key of keys) {
    if (!Object.prototype.hasOwnProperty.call(nutriments, key)) continue;
    const rawValue = nutriments[key];
    if (rawValue === null || rawValue === undefined || String(rawValue).trim() === '') continue;
    const value = Number(rawValue);
    if (Number.isFinite(value)) return value;
  }
  return null;
}

function readOptionalEnergyKcal(nutriments = {}, kcalKeys = [], kjKeys = []) {
  const kcal = readOptionalNutrient(nutriments, kcalKeys);
  if (kcal !== null && kcal > 0) return kcal;

  const kj = readOptionalNutrient(nutriments, kjKeys);
  if (kj !== null && kj > 0) return kj / 4.184;

  if (kcal !== null && kcal === 0) return 0;
  return null;
}

function hasAnyNutrient(values = {}) {
  return Object.values(values).some((value) => value !== null && value !== undefined);
}

function scaleNutrients(values = {}, scale = 1) {
  return {
    calories: values.calories === null || values.calories === undefined ? null : values.calories * scale,
    protein: values.protein === null || values.protein === undefined ? null : values.protein * scale,
    carbs: values.carbs === null || values.carbs === undefined ? null : values.carbs * scale,
    fat: values.fat === null || values.fat === undefined ? null : values.fat * scale,
  };
}

function mergeMissingNutrients(primary = {}, fallback = {}) {
  return {
    calories: primary.calories ?? fallback.calories ?? null,
    protein: primary.protein ?? fallback.protein ?? null,
    carbs: primary.carbs ?? fallback.carbs ?? null,
    fat: primary.fat ?? fallback.fat ?? null,
  };
}

function parseServingGrams(...values) {
  const measure = parsePackageMeasure(...values);
  return measure.unitClass === 'mass' ? measure.amount : 0;
}

function parsePackageMeasure(...values) {
  for (const value of values) {
    const parsed = parseMeasureValue(value);
    if (parsed.amount > 0) return parsed;
  }

  return { amount: 0, unit: '', unitClass: '', label: '' };
}

function parseMeasureValue(value) {
  if (value === null || value === undefined || value === '') {
    return { amount: 0, unit: '', unitClass: '', label: '' };
  }

  if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
    const amount = roundMacro(value);
    return { amount, unit: 'g', unitClass: 'mass', label: `${amount}g` };
  }

  const text = String(value).toLowerCase().replace(/,/g, '.').replace(/×/g, 'x');
  const multiPackMatch = text.match(/(\d+(?:\.\d+)?)\s*x\s*(\d+(?:\.\d+)?)\s*(fl\s*oz|kg|kilogram|kilograms|g|gram|grams|ml|milliliter|milliliters|cl|centiliter|centiliters|l|liter|liters|oz|ounce|ounces)\b/);
  if (multiPackMatch) {
    return convertMeasure(Number(multiPackMatch[1]) * Number(multiPackMatch[2]), multiPackMatch[3]);
  }

  const measureMatch = text.match(/(\d+(?:\.\d+)?)\s*(fl\s*oz|kg|kilogram|kilograms|g|gram|grams|ml|milliliter|milliliters|cl|centiliter|centiliters|l|liter|liters|oz|ounce|ounces)\b/);
  if (measureMatch) {
    return convertMeasure(Number(measureMatch[1]), measureMatch[2]);
  }

  return { amount: 0, unit: '', unitClass: '', label: '' };
}

function convertMeasure(amount, rawUnit = '') {
  const numeric = Number(amount);
  if (!Number.isFinite(numeric) || numeric <= 0) {
    return { amount: 0, unit: '', unitClass: '', label: '' };
  }

  const unit = String(rawUnit || '').replace(/\s+/g, '').toLowerCase();
  if (['kg', 'kilogram', 'kilograms'].includes(unit)) {
    const grams = roundMacro(numeric * 1000);
    return { amount: grams, unit: 'g', unitClass: 'mass', label: `${grams}g` };
  }
  if (['g', 'gram', 'grams'].includes(unit)) {
    const grams = roundMacro(numeric);
    return { amount: grams, unit: 'g', unitClass: 'mass', label: `${grams}g` };
  }
  if (['oz', 'ounce', 'ounces'].includes(unit)) {
    const grams = roundMacro(numeric * 28.3495);
    return { amount: grams, unit: 'g', unitClass: 'mass', label: `${grams}g` };
  }
  if (['l', 'liter', 'liters'].includes(unit)) {
    const milliliters = roundMacro(numeric * 1000);
    return { amount: milliliters, unit: 'ml', unitClass: 'volume', label: `${milliliters}ml` };
  }
  if (['cl', 'centiliter', 'centiliters'].includes(unit)) {
    const milliliters = roundMacro(numeric * 10);
    return { amount: milliliters, unit: 'ml', unitClass: 'volume', label: `${milliliters}ml` };
  }
  if (['ml', 'milliliter', 'milliliters'].includes(unit)) {
    const milliliters = roundMacro(numeric);
    return { amount: milliliters, unit: 'ml', unitClass: 'volume', label: `${milliliters}ml` };
  }
  if (unit === 'floz') {
    const milliliters = roundMacro(numeric * 29.5735);
    return { amount: milliliters, unit: 'ml', unitClass: 'volume', label: `${milliliters}ml` };
  }

  return { amount: 0, unit: '', unitClass: '', label: '' };
}

function formatMeasureLabel(measure = {}) {
  if (!measure.amount || !measure.unit) return '';
  return `${roundMacro(measure.amount)}${measure.unit}`;
}

function buildMeasurePayload(measure = {}) {
  if (!measure.amount || !measure.unitClass) return null;
  return {
    amount: roundMacro(measure.amount),
    unit: measure.unit,
    unitClass: measure.unitClass,
    label: formatMeasureLabel(measure),
  };
}

function calculateSuggestedServings({ packageMeasure, servingMeasure, nutritionBasis }) {
  const packageAmount = Number(packageMeasure?.amount || 0);
  const servingAmount = Number(servingMeasure?.amount || 0);
  const sameUnitClass = packageMeasure?.unitClass && servingMeasure?.unitClass && packageMeasure.unitClass === servingMeasure.unitClass;
  let servings = 1;

  if (sameUnitClass && packageAmount > 0 && servingAmount > 0) {
    servings = packageAmount / servingAmount;
  } else if (packageAmount > 0 && ['per_100g', 'per_100ml'].includes(nutritionBasis)) {
    servings = packageAmount / 100;
  }

  if (!Number.isFinite(servings) || servings <= 0) return 1;
  return roundMacro(Math.min(Math.max(servings, 0.1), 99));
}

function normalizeFoodBreakdownItem(item = {}) {
  const name = readFirstText([item.name, item.foodName, item.productName]);
  if (!name) return null;

  const estimatedWeightGrams = roundMacro(
    item.estimatedWeightGrams ?? item.weightGrams ?? item.grams ?? item.estimated_weight_grams
  );
  const calories = roundCalories(item.calories ?? item.kcal);
  const protein = roundMacro(item.protein ?? item.proteinG ?? item.protein_g);
  const carbs = roundMacro(item.carbs ?? item.carbsG ?? item.carbohydrates ?? item.carbohydratesG ?? item.carbohydrates_g);
  const fat = roundMacro(item.fat ?? item.fatG ?? item.fat_g);

  return {
    name: name.slice(0, 120),
    ...(item.brand ? { brand: String(item.brand).trim().slice(0, 120) } : null),
    ...(item.servingSize ? { servingSize: String(item.servingSize).trim().slice(0, 120) } : null),
    estimatedWeightGrams,
    calories,
    protein,
    carbs,
    fat,
  };
}

function sumFoodBreakdown(foods = []) {
  return foods.reduce((totals, food) => ({
    calories: totals.calories + roundCalories(food.calories),
    protein: totals.protein + roundMacro(food.protein),
    carbs: totals.carbs + roundMacro(food.carbs),
    fat: totals.fat + roundMacro(food.fat),
  }), { calories: 0, protein: 0, carbs: 0, fat: 0 });
}

function normalizeTotals(inputTotals = {}, fallbackFoods = []) {
  const fallbackTotals = sumFoodBreakdown(fallbackFoods);
  return {
    calories: roundCalories(inputTotals.calories ?? inputTotals.kcal ?? fallbackTotals.calories),
    protein: roundMacro(inputTotals.protein ?? inputTotals.proteinG ?? fallbackTotals.protein),
    carbs: roundMacro(inputTotals.carbs ?? inputTotals.carbsG ?? fallbackTotals.carbs),
    fat: roundMacro(inputTotals.fat ?? inputTotals.fatG ?? fallbackTotals.fat),
  };
}

function hasPositiveMacros(values = {}) {
  return roundMacro(values.protein ?? values.proteinG ?? 0) > 0
    || roundMacro(values.carbs ?? values.carbsG ?? 0) > 0
    || roundMacro(values.fat ?? values.fatG ?? 0) > 0;
}

function hasImpossibleZeroCalories(values = {}) {
  return roundCalories(values.calories ?? values.kcal ?? 0) <= 0 && hasPositiveMacros(values);
}

function normalizeFoodPhotoConfidence(value = '') {
  const confidence = String(value || '').trim().toLowerCase();
  return FOOD_PHOTO_CONFIDENCE_VALUES.has(confidence) ? confidence : 'low';
}

function hasUsableFoodPhotoNutrition(values = {}) {
  return roundCalories(values.calories ?? values.kcal ?? 0) > 0 || hasPositiveMacros(values);
}

function isFoodPhotoEstimateUsable(data = {}) {
  const foods = Array.isArray(data.foods) ? data.foods : [];
  const totals = data.totals || {
    calories: data.kcal,
    protein: data.proteinG,
    carbs: data.carbsG,
    fat: data.fatG,
  };

  if (!foods.length && !hasUsableFoodPhotoNutrition(totals)) return false;
  if (foods.length && foods.every((food) => !hasUsableFoodPhotoNutrition(food))) return hasUsableFoodPhotoNutrition(totals);
  return hasUsableFoodPhotoNutrition(totals) || foods.some((food) => hasUsableFoodPhotoNutrition(food));
}

function isBarcodeNutritionResultUsable(data = {}) {
  const foods = normalizeFoodBreakdown(Array.isArray(data.foods) ? data.foods : []);
  const totals = normalizeTotals(data.totals || {
    calories: data.kcal,
    protein: data.proteinG,
    carbs: data.carbsG,
    fat: data.fatG,
  }, foods);

  if (hasImpossibleZeroCalories(totals)) return false;

  const nutritionBasis = String(data.nutritionBasis || '').trim();
  if (!nutritionBasis || nutritionBasis === 'unknown') return false;

  const hasUsableNutrition = roundCalories(totals.calories) > 0 || hasPositiveMacros(totals);
  return hasUsableNutrition || data.dataQuality === 'complete';
}

function normalizeFoodBreakdown(inputFoods = []) {
  if (!Array.isArray(inputFoods)) return [];
  return inputFoods
    .map((item) => normalizeFoodBreakdownItem(item))
    .filter(Boolean)
    .slice(0, 12);
}

function buildOpenFoodFactsNutritionBasis({ servingSize, servingMeasure, packageMeasure, servingNutrients, per100Nutrients }) {
  const hasServingNutrition = hasAnyNutrient(servingNutrients);
  const hasPer100Nutrition = hasAnyNutrient(per100Nutrients);
  const servingAmount = Number(servingMeasure?.amount || 0);
  const servingUnit = servingMeasure?.unit || (packageMeasure?.unitClass === 'volume' ? 'ml' : 'g');
  const per100Label = servingUnit === 'ml' || packageMeasure?.unitClass === 'volume' ? 'per 100ml' : 'per 100g';
  const missing = [];

  if (hasServingNutrition) {
    const scaledPer100 = servingAmount && hasPer100Nutrition
      ? scaleNutrients(per100Nutrients, servingAmount / 100)
      : {};
    const nutrients = mergeMissingNutrients(servingNutrients, scaledPer100);
    if (nutrients.calories === null) missing.push('calories');
    if (nutrients.protein === null && nutrients.carbs === null && nutrients.fat === null) missing.push('macros');

    return {
      nutrients,
      servingLabel: servingSize || (servingAmount ? `${roundMacro(servingAmount)}${servingUnit} serving` : 'serving'),
      nutritionBasis: 'serving',
      nutritionBasisLabel: 'serving',
      confidence: missing.length ? 'medium' : 'high',
      dataQuality: missing.length ? 'incomplete' : 'complete',
      reviewNeeded: Boolean(missing.length),
      qualityNote: missing.length ? `Missing ${missing.join(', ')}. Please review before logging.` : '',
    };
  }

  if (hasPer100Nutrition && servingAmount > 0) {
    const nutrients = scaleNutrients(per100Nutrients, servingAmount / 100);
    if (nutrients.calories === null) missing.push('calories');
    if (nutrients.protein === null && nutrients.carbs === null && nutrients.fat === null) missing.push('macros');

    return {
      nutrients,
      servingLabel: servingSize || `${roundMacro(servingAmount)}${servingUnit} serving`,
      nutritionBasis: 'scaled_per_100g',
      nutritionBasisLabel: `${per100Label} values scaled to ${roundMacro(servingAmount)}${servingUnit}`,
      confidence: 'medium',
      dataQuality: missing.length ? 'incomplete' : 'review',
      reviewNeeded: true,
      qualityNote: missing.length
        ? `Scaled from ${per100Label} data but missing ${missing.join(', ')}. Please review serving size before logging.`
        : `Open Food Facts only provided ${per100Label} nutrition, so fitmacros scaled it to the parsed serving size. Please review before logging.`,
    };
  }

  if (hasPer100Nutrition) {
    const nutrients = per100Nutrients;
    if (nutrients.calories === null) missing.push('calories');
    if (nutrients.protein === null && nutrients.carbs === null && nutrients.fat === null) missing.push('macros');

    return {
      nutrients,
      servingLabel: per100Label,
      nutritionBasis: servingUnit === 'ml' ? 'per_100ml' : 'per_100g',
      nutritionBasisLabel: per100Label,
      confidence: 'medium',
      dataQuality: missing.length ? 'incomplete' : 'review',
      reviewNeeded: true,
      qualityNote: missing.length
        ? `Open Food Facts provided ${per100Label} data but missing ${missing.join(', ')}. Please review before logging.`
        : `Serving size could not be parsed, so values are shown ${per100Label}. Please review serving size before logging.`,
    };
  }

  return {
    nutrients: { calories: null, protein: null, carbs: null, fat: null },
    servingLabel: servingSize || '',
    nutritionBasis: 'unknown',
    nutritionBasisLabel: 'unknown',
    confidence: 'low',
    dataQuality: 'incomplete',
    reviewNeeded: true,
    qualityNote: 'Open Food Facts is missing usable nutrition data. Please enter or review values before logging.',
  };
}

function normalizeOpenFoodFactsProduct(payload = {}, barcode = '') {
  if (payload.status === 0 || !payload.product) {
    return null;
  }

  const product = payload.product || {};
  const nutriments = product.nutriments || {};
  const productName = readFirstText([
    product.product_name,
    product.product_name_en,
    product.generic_name,
    product.generic_name_en,
  ]);

  const brand = readFirstText([
    product.brands,
    Array.isArray(product.brands_tags) ? product.brands_tags.join(', ') : '',
  ]);
  const packageQuantity = readFirstText([
    product.quantity,
    product.product_quantity && product.product_quantity_unit ? `${product.product_quantity} ${product.product_quantity_unit}` : '',
  ]);
  const servingSize = readFirstText([
    product.serving_size,
    product.serving_quantity && product.serving_quantity_unit ? `${product.serving_quantity} ${product.serving_quantity_unit}` : '',
    packageQuantity,
  ]);
  const packageMeasure = parsePackageMeasure(packageQuantity);
  const servingMeasure = parsePackageMeasure(servingSize, product.serving_quantity);
  const servingGrams = servingMeasure.unitClass === 'mass' ? servingMeasure.amount : 0;
  const servingMilliliters = servingMeasure.unitClass === 'volume' ? servingMeasure.amount : 0;
  const servingNutrients = {
    calories: readOptionalEnergyKcal(nutriments, ['energy-kcal_serving', 'energy-kcal_prepared_serving'], ['energy-kj_serving', 'energy-kj_prepared_serving', 'energy_serving']),
    protein: readOptionalNutrient(nutriments, ['proteins_serving', 'proteins_prepared_serving']),
    carbs: readOptionalNutrient(nutriments, ['carbohydrates_serving', 'carbohydrates_prepared_serving']),
    fat: readOptionalNutrient(nutriments, ['fat_serving', 'fat_prepared_serving']),
  };
  const per100Nutrients = {
    calories: readOptionalEnergyKcal(nutriments, ['energy-kcal_100g', 'energy-kcal_prepared_100g'], ['energy-kj_100g', 'energy-kj_prepared_100g', 'energy_100g']),
    protein: readOptionalNutrient(nutriments, ['proteins_100g', 'proteins_prepared_100g']),
    carbs: readOptionalNutrient(nutriments, ['carbohydrates_100g', 'carbohydrates_prepared_100g']),
    fat: readOptionalNutrient(nutriments, ['fat_100g', 'fat_prepared_100g']),
  };
  const basis = buildOpenFoodFactsNutritionBasis({
    servingSize,
    servingMeasure,
    packageMeasure,
    servingNutrients,
    per100Nutrients,
  });

  const food = normalizeFoodBreakdownItem({
    name: productName || 'Scanned product',
    brand,
    servingSize: basis.servingLabel,
    calories: basis.nutrients.calories ?? 0,
    protein: basis.nutrients.protein ?? 0,
    carbs: basis.nutrients.carbs ?? 0,
    fat: basis.nutrients.fat ?? 0,
  });
  const foods = food ? [food] : [];
  const totals = normalizeTotals({}, foods);
  const suggestedServings = calculateSuggestedServings({
    packageMeasure,
    servingMeasure,
    nutritionBasis: basis.nutritionBasis,
  });
  const result = {
    type: 'barcode',
    barcode: normalizeBarcode(barcode || product.code || payload.code),
    productName: productName || 'Scanned product',
    name: productName || 'Scanned product',
    brand,
    servingSize: basis.servingLabel,
    servingGrams,
    servingMilliliters,
    servingMeasure: buildMeasurePayload(servingMeasure),
    packageQuantity,
    packageMeasure: buildMeasurePayload(packageMeasure),
    packageQuantityGrams: packageMeasure.unitClass === 'mass' ? packageMeasure.amount : 0,
    packageQuantityMilliliters: packageMeasure.unitClass === 'volume' ? packageMeasure.amount : 0,
    suggestedServings,
    nutritionBasis: basis.nutritionBasis,
    nutritionBasisLabel: basis.nutritionBasisLabel,
    reviewNeeded: basis.reviewNeeded,
    foods,
    totals,
    kcal: totals.calories,
    proteinG: totals.protein,
    carbsG: totals.carbs,
    fatG: totals.fat,
    dataSource: OFF_SOURCE_LABEL,
    source: 'open_food_facts',
    confidence: basis.confidence,
    dataQuality: basis.dataQuality,
    qualityNote: basis.qualityNote,
    mappingVersion: BARCODE_MAPPING_VERSION,
  };

  const missing = [];
  if (!result.productName) missing.push('name');
  if (!hasAnyNutrient(servingNutrients) && !hasAnyNutrient(per100Nutrients)) missing.push('nutrition');
  if (!result.kcal) missing.push('calories');
  if (!hasAnyNutrient({ protein: basis.nutrients.protein, carbs: basis.nutrients.carbs, fat: basis.nutrients.fat })) missing.push('macros');
  if (missing.length) {
    result.dataQuality = 'incomplete';
    result.reviewNeeded = true;
    result.confidence = 'low';
    result.qualityNote = result.qualityNote || `Missing ${missing.join(', ')}. Please review before logging.`;
  }

  return result;
}

function getBarcodeCacheExpiresAt(admin, now = new Date()) {
  const ttlDays = Number(process.env.BARCODE_CACHE_TTL_DAYS || DEFAULT_BARCODE_CACHE_TTL_DAYS);
  return admin.firestore.Timestamp.fromDate(
    new Date(now.getTime() + Math.max(1, ttlDays) * 24 * 60 * 60 * 1000)
  );
}

function sanitizeCachedBarcodeProduct(data = {}) {
  if (Number(data.mappingVersion || 0) !== BARCODE_MAPPING_VERSION) return null;
  if (!isBarcodeNutritionResultUsable(data)) return null;

  const barcode = normalizeBarcode(data.barcode);
  if (!barcode) return null;
  const foods = normalizeFoodBreakdown(data.foods);
  const totals = normalizeTotals(data.totals || {
    calories: data.kcal,
    protein: data.proteinG,
    carbs: data.carbsG,
    fat: data.fatG,
  }, foods);
  return {
    type: 'barcode',
    barcode,
    productName: String(data.productName || data.name || 'Scanned product').slice(0, 160),
    name: String(data.name || data.productName || 'Scanned product').slice(0, 160),
    brand: String(data.brand || '').slice(0, 160),
    servingSize: String(data.servingSize || '').slice(0, 120),
    servingGrams: roundMacro(data.servingGrams || 0),
    nutritionBasis: String(data.nutritionBasis || '').slice(0, 80),
    nutritionBasisLabel: String(data.nutritionBasisLabel || '').slice(0, 120),
    reviewNeeded: Boolean(data.reviewNeeded),
    foods,
    totals,
    kcal: totals.calories,
    proteinG: totals.protein,
    carbsG: totals.carbs,
    fatG: totals.fat,
    confidence: String(data.confidence || 'medium').slice(0, 40),
    dataSource: String(data.dataSource || OFF_SOURCE_LABEL).slice(0, 80),
    source: String(data.source || 'open_food_facts').slice(0, 80),
    dataQuality: String(data.dataQuality || 'review').slice(0, 40),
    qualityNote: String(data.qualityNote || '').slice(0, 240),
    mappingVersion: BARCODE_MAPPING_VERSION,
    cached: true,
  };
}

function validateFoodPhotoRequest(body = {}, options = {}) {
  const maxBytes = Number(options.maxBytes || process.env.FOOD_SCAN_MAX_IMAGE_BYTES || DEFAULT_MAX_IMAGE_BYTES);
  const maxBase64Length = Number(options.maxBase64Length || process.env.FOOD_SCAN_MAX_IMAGE_BASE64_LENGTH || DEFAULT_MAX_IMAGE_BASE64_LENGTH);
  const imageBase64 = String(body.imageBase64 || '').trim();
  const contentType = String(body.contentType || '').toLowerCase().trim();
  const sizeBytes = Number(body.sizeBytes || 0);
  const width = Number(body.width || 0);
  const height = Number(body.height || 0);

  if (!imageBase64) {
    return { ok: false, error: 'No food photo was received.' };
  }
  if (!/^[-A-Za-z0-9+/=\s]+$/.test(imageBase64)) {
    return { ok: false, error: 'Food photo payload is invalid.' };
  }
  if (imageBase64.length > maxBase64Length) {
    return { ok: false, error: 'Food photo is too large.' };
  }
  if (!['image/webp', 'image/jpeg', 'image/jpg'].includes(contentType)) {
    return { ok: false, error: 'Use a compressed WebP or JPEG food photo.' };
  }
  if (!Number.isFinite(sizeBytes) || sizeBytes <= 0 || sizeBytes > maxBytes) {
    return { ok: false, error: 'Food photo is too large.' };
  }
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0 || width > 4096 || height > 4096) {
    return { ok: false, error: 'Food photo dimensions are invalid.' };
  }

  return {
    ok: true,
    imageBase64: imageBase64.replace(/\s/g, ''),
    contentType: contentType === 'image/jpg' ? 'image/jpeg' : contentType,
    sizeBytes,
    width,
    height,
  };
}

function buildFoodPhotoPrompt() {
  return [
    'Estimate nutrition from this food photo for a calorie tracking app. Return JSON only; no markdown or prose.',
    'Schema: {"foods":[{"name":"string","estimatedWeightGrams":number,"calories":number,"protein":number,"carbs":number,"fat":number}],"totals":{"calories":number,"protein":number,"carbs":number,"fat":number},"confidence":"low|medium|high","qualityNote":"short string"}.',
    'First identify every visible edible component, then estimate edible portion grams for each component, then calculate calories and macros from those portion estimates. Totals must equal the visible components. Do not claim exactness.',
    'Use visual scale cues when available: plate/bowl size, package/can size, utensil size, hand/object context, food depth, and how much of the item appears eaten or hidden. Estimate only the visible edible portion.',
    'For rice, pasta, noodles, potatoes, bread, and other starches: estimate cooked edible grams separately from meat, sauce, and vegetables. Do not merge starch with the protein item unless they are visibly inseparable.',
    'For meat, fish, eggs, tofu, and protein items: estimate cooked edible grams and account for bones, shells, packaging, or non-edible parts if visible.',
    'For sauces, oil-heavy dishes, fried food, creamy dressings, gravies, and spreads: include a separate component or explicit added calories when visible, and avoid underestimating fat.',
    'For drinks, coffee, milk, soda, juice, shakes, and soups: estimate volume or portion from the container/cup/bowl and include liquid calories when visible. Use low confidence if the drink type or sweetener is unclear.',
    'For packaged, canned, bottled, or branded foods: identify the visible product and brand when readable. If a nutrition label is visible, use visible label values and mention label use in qualityNote. If only front packaging is visible, do not invent exact label nutrition; estimate from product type, visible portion, and package scale.',
    'For mixed scenes with packaged and unpackaged foods, return packaged and unpackaged foods as separate foods[] components. Do not look up products by name or assume exact barcode data unless the label values are visible.',
    'Set confidence high only when the food identity and portion are both clear or a readable label is visible. Use medium for recognizable foods with uncertain portion size. Use low when food identity, hidden portions, sauce/oil content, drink sweetness, or package label data are unclear.',
    'qualityNote should briefly explain the main uncertainty or data source, such as visible label used, package front only, portion depth unclear, sauce/oil estimated, or drink sweetness unclear.',
  ].join(' ');
}

function buildGeminiFoodPhotoRequest({ imageBase64, contentType }, options = {}) {
  const structuredOutput = options.structuredOutput !== false;
  const generationConfig = {
    temperature: 0.2,
    topP: 0.8,
    maxOutputTokens: 512,
    responseMimeType: 'application/json',
  };

  if (structuredOutput) {
    generationConfig.responseSchema = FOOD_PHOTO_ESTIMATE_RESPONSE_SCHEMA;
  }

  return {
    contents: [
      {
        role: 'user',
        parts: [
          { text: buildFoodPhotoPrompt() },
          { inline_data: { mime_type: contentType, data: imageBase64 } },
        ],
      },
    ],
    generationConfig,
  };
}

function sanitizeProviderErrorText(value = '', maxLength = 240) {
  return String(value || '')
    .replace(/AIza[0-9A-Za-z_-]{20,}/g, '[redacted-api-key]')
    .replace(/data:image\/[a-zA-Z0-9.+-]+;base64,[A-Za-z0-9+/=]+/g, '[redacted-image-data]')
    .replace(/[A-Za-z0-9+/=]{320,}/g, '[redacted-long-token]')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

function extractGeminiProviderError(payload = {}, text = '') {
  const providerError = payload?.error || {};
  const providerDetails = Array.isArray(providerError.details) ? providerError.details : [];
  const detailReason = providerDetails
    .map((detail) => detail?.reason || detail?.metadata?.reason || detail?.['@type'] || '')
    .find(Boolean) || '';

  return {
    providerStatus: sanitizeProviderErrorText(providerError.status || ''),
    providerCode: sanitizeProviderErrorText(providerError.code || detailReason || ''),
    providerMessage: sanitizeProviderErrorText(providerError.message || text || ''),
  };
}

function shouldRetryGeminiFoodPhotoWithoutSchema(error = {}) {
  const status = Number(error?.status || 0);
  const providerStatus = String(error?.providerStatus || '').trim().toUpperCase();

  if (status === 429 || status === 401 || status === 403) return false;
  if ([400, 500, 502, 503].includes(status)) return true;
  return ['INVALID_ARGUMENT', 'INTERNAL', 'UNAVAILABLE'].includes(providerStatus);
}

function extractGeminiText(payload = {}) {
  const parts = payload?.candidates?.[0]?.content?.parts || [];
  return parts.map((part) => part?.text || '').join('\n').trim();
}

function parseJsonFromText(text = '') {
  const trimmed = String(text || '').trim();
  if (!trimmed) return null;
  const withoutFence = trimmed
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/```$/i, '')
    .trim();
  try {
    return JSON.parse(withoutFence);
  } catch {
    const start = withoutFence.indexOf('{');
    const end = withoutFence.lastIndexOf('}');
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(withoutFence.slice(start, end + 1));
      } catch {
        return null;
      }
    }
  }
  return null;
}

function normalizeFoodPhotoEstimate(input = {}) {
  const foods = normalizeFoodBreakdown(input.foods);
  const flatFoodName = readFirstText([input.foodName, input.name, input.estimatedFoodName]);
  const fallbackFood = !foods.length && flatFoodName
    ? normalizeFoodBreakdownItem({
        name: flatFoodName,
        estimatedWeightGrams: input.estimatedWeightGrams,
        calories: input.calories || input.kcal,
        protein: input.proteinG || input.protein || input.protein_g,
        carbs: input.carbsG || input.carbs || input.carbohydratesG || input.carbohydrates_g,
        fat: input.fatG || input.fat || input.fat_g,
      })
    : null;
  const normalizedFoods = foods.length ? foods : (fallbackFood ? [fallbackFood] : []);
  const totals = normalizeTotals(input.totals || {
    calories: input.calories || input.kcal,
    protein: input.proteinG || input.protein || input.protein_g,
    carbs: input.carbsG || input.carbs || input.carbohydratesG || input.carbohydrates_g,
    fat: input.fatG || input.fat || input.fat_g,
  }, normalizedFoods);

  const foodPhotoShape = {
    foods: normalizedFoods,
    totals,
    kcal: totals.calories,
    proteinG: totals.protein,
    carbsG: totals.carbs,
    fatG: totals.fat,
  };

  if (!isFoodPhotoEstimateUsable(foodPhotoShape)) {
    return null;
  }

  const firstFoodName = normalizedFoods[0]?.name || '';
  const name = flatFoodName || (normalizedFoods.length > 1 ? 'Scanned meal' : firstFoodName);
  const confidence = normalizeFoodPhotoConfidence(input.confidence);
  const qualityNote = String(input.qualityNote || input.note || '').trim().slice(0, 240);
  return {
    type: 'food_photo',
    estimatedFoodName: name || 'Scanned meal',
    name: name || 'Scanned meal',
    foods: normalizedFoods,
    totals,
    portion: String(input.portion || input.servingDescription || '').trim().slice(0, 160),
    kcal: totals.calories,
    proteinG: totals.protein,
    carbsG: totals.carbs,
    fatG: totals.fat,
    confidence,
    qualityNote,
    reviewNeeded: confidence !== 'high' || Boolean(qualityNote),
    estimateDisclaimer: 'Image-based nutrition estimates may be inaccurate. Review and edit before logging.',
    dataSource: 'Gemini food photo estimate',
    source: 'gemini_food_photo',
  };
}

module.exports = {
  BARCODE_MAPPING_VERSION,
  FOOD_PHOTO_ESTIMATE_RESPONSE_SCHEMA,
  DEFAULT_BARCODE_CACHE_TTL_DAYS,
  DEFAULT_MAX_IMAGE_BASE64_LENGTH,
  DEFAULT_MAX_IMAGE_BYTES,
  buildFoodPhotoPrompt,
  buildGeminiFoodPhotoRequest,
  extractGeminiProviderError,
  extractGeminiText,
  getBarcodeCacheExpiresAt,
  isBarcodeNutritionResultUsable,
  isFoodPhotoEstimateUsable,
  normalizeBarcode,
  normalizeFoodBreakdown,
  normalizeFoodPhotoEstimate,
  normalizeOpenFoodFactsProduct,
  parseJsonFromText,
  parsePackageMeasure,
  parseServingGrams,
  sanitizeCachedBarcodeProduct,
  shouldRetryGeminiFoodPhotoWithoutSchema,
  validateFoodPhotoRequest,
};
