const DEFAULT_BARCODE_CACHE_TTL_DAYS = 60;
const DEFAULT_MAX_IMAGE_BYTES = 260 * 1024;
const DEFAULT_MAX_IMAGE_BASE64_LENGTH = 380000;
const OFF_SOURCE_LABEL = 'Open Food Facts';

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

function readNutrient(nutriments = {}, keys = []) {
  for (const key of keys) {
    const value = Number(nutriments[key]);
    if (Number.isFinite(value)) return value;
  }
  return 0;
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

function normalizeFoodBreakdown(inputFoods = []) {
  if (!Array.isArray(inputFoods)) return [];
  return inputFoods
    .map((item) => normalizeFoodBreakdownItem(item))
    .filter(Boolean)
    .slice(0, 12);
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
  const servingSize = readFirstText([
    product.serving_size,
    product.quantity,
  ]);

  const servingCalories = readNutrient(nutriments, ['energy-kcal_serving', 'energy-kcal_prepared_serving']);
  const per100Calories = readNutrient(nutriments, ['energy-kcal_100g', 'energy-kcal_prepared_100g']);
  const servingProtein = readNutrient(nutriments, ['proteins_serving', 'proteins_prepared_serving']);
  const servingCarbs = readNutrient(nutriments, ['carbohydrates_serving', 'carbohydrates_prepared_serving']);
  const servingFat = readNutrient(nutriments, ['fat_serving', 'fat_prepared_serving']);
  const per100Protein = readNutrient(nutriments, ['proteins_100g', 'proteins_prepared_100g']);
  const per100Carbs = readNutrient(nutriments, ['carbohydrates_100g', 'carbohydrates_prepared_100g']);
  const per100Fat = readNutrient(nutriments, ['fat_100g', 'fat_prepared_100g']);

  const servingLabel = servingSize || (per100Calories || per100Protein || per100Carbs || per100Fat ? '100 g' : '');
  const food = normalizeFoodBreakdownItem({
    name: productName || 'Scanned product',
    brand,
    servingSize: servingLabel,
    calories: servingCalories || per100Calories,
    protein: servingProtein || per100Protein,
    carbs: servingCarbs || per100Carbs,
    fat: servingFat || per100Fat,
  });
  const foods = food ? [food] : [];
  const totals = normalizeTotals({}, foods);
  const result = {
    type: 'barcode',
    barcode: normalizeBarcode(barcode || product.code || payload.code),
    productName: productName || 'Scanned product',
    name: productName || 'Scanned product',
    brand,
    servingSize: servingLabel,
    foods,
    totals,
    kcal: totals.calories,
    proteinG: totals.protein,
    carbsG: totals.carbs,
    fatG: totals.fat,
    dataSource: OFF_SOURCE_LABEL,
    source: 'open_food_facts',
    confidence: 'high',
    dataQuality: 'complete',
  };

  const missing = [];
  if (!result.productName) missing.push('name');
  if (!result.kcal) missing.push('calories');
  if (!result.proteinG && !result.carbsG && !result.fatG) missing.push('macros');
  if (missing.length) {
    result.dataQuality = 'incomplete';
    result.qualityNote = `Missing ${missing.join(', ')}. Please review before logging.`;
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
    foods,
    totals,
    kcal: totals.calories,
    proteinG: totals.protein,
    carbsG: totals.carbs,
    fatG: totals.fat,
    confidence: String(data.confidence || 'high').slice(0, 40),
    dataSource: String(data.dataSource || OFF_SOURCE_LABEL).slice(0, 80),
    source: String(data.source || 'open_food_facts').slice(0, 80),
    dataQuality: String(data.dataQuality || 'complete').slice(0, 40),
    qualityNote: String(data.qualityNote || '').slice(0, 240),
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
    'Estimate nutrition from this food photo for a calorie tracking app.',
    'Return JSON only in this schema: {"foods":[{"name":"string","estimatedWeightGrams":number,"calories":number,"protein":number,"carbs":number,"fat":number}],"totals":{"calories":number,"protein":number,"carbs":number,"fat":number},"confidence":"low|medium|high","qualityNote":"short string"}.',
    'Break the meal into visible food components when possible. Use realistic edible-portion estimates. Do not claim exactness.',
    'If unclear, still provide a conservative editable estimate and explain uncertainty in qualityNote.',
  ].join(' ');
}

function buildGeminiFoodPhotoRequest({ imageBase64, contentType }) {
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
    generationConfig: {
      temperature: 0.2,
      topP: 0.8,
      maxOutputTokens: 512,
      responseMimeType: 'application/json',
    },
  };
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
  const firstFoodName = normalizedFoods[0]?.name || '';
  const name = flatFoodName || (normalizedFoods.length > 1 ? 'Scanned meal' : firstFoodName);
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
    confidence: String(input.confidence || '').trim().toLowerCase().slice(0, 80),
    qualityNote: String(input.qualityNote || input.note || '').trim().slice(0, 240),
    estimateDisclaimer: 'Image-based nutrition estimates may be inaccurate. Review and edit before logging.',
    dataSource: 'Gemini food photo estimate',
    source: 'gemini_food_photo',
  };
}

module.exports = {
  DEFAULT_BARCODE_CACHE_TTL_DAYS,
  DEFAULT_MAX_IMAGE_BASE64_LENGTH,
  DEFAULT_MAX_IMAGE_BYTES,
  buildFoodPhotoPrompt,
  buildGeminiFoodPhotoRequest,
  extractGeminiText,
  getBarcodeCacheExpiresAt,
  normalizeBarcode,
  normalizeFoodBreakdown,
  normalizeFoodPhotoEstimate,
  normalizeOpenFoodFactsProduct,
  parseJsonFromText,
  sanitizeCachedBarcodeProduct,
  validateFoodPhotoRequest,
};
