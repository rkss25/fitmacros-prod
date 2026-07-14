function toNonNegativeNumber(value) {
  if (value === null || value === undefined || value === '') {
    return '';
  }

  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : '';
}

function toPositiveNumber(value) {
  const number = toNonNegativeNumber(value);
  return number !== '' && number > 0 ? number : '';
}


function toServingString(value) {
  const number = toPositiveNumber(value);
  if (number === '') return '1';
  const rounded = Math.round(Number(number) * 100) / 100;
  return String(rounded).replace(/\.0+$/, '').replace(/(\.\d*[1-9])0+$/, '$1');
}

function getSuggestedServings(result = {}) {
  if (result.type !== 'barcode') return '1';
  return toServingString(result.suggestedServings || result.servings || result.defaultServings);
}

function toMacroString(value) {
  const number = toNonNegativeNumber(value);
  return number === '' ? '' : String(roundToSingleDecimal(number));
}

function toCaloriesString(value) {
  const number = toNonNegativeNumber(value);
  return number === '' ? '' : String(Math.round(number));
}

function roundToSingleDecimal(value) {
  return Math.round(Number(value) * 10) / 10;
}

function normalizeText(value) {
  return String(value || '').trim();
}

function formatTitleText(value, fallback = '') {
  const normalized = normalizeText(value || fallback).replace(/\s+/g, ' ');
  if (!normalized) return normalizeText(fallback);

  return normalized
    .split(' ')
    .map((word) => {
      if (!/[A-Za-z]/.test(word)) return word;
      if (/[A-Z]/.test(word.slice(1)) && /[a-z]/.test(word)) return word;
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(' ');
}

function formatLabelValue(value) {
  return formatTitleText(value);
}

function readFoodCalories(food = {}) {
  return toPositiveNumber(food.calories ?? food.kcal ?? food.energyKcal ?? food.energy_kcal);
}

function readFoodMacro(food = {}, keys = []) {
  for (const key of keys) {
    const value = toNonNegativeNumber(food[key]);
    if (value !== '') return value;
  }

  return '';
}

function normalizeFoodItem(food = {}) {
  const name = normalizeText(food?.name);
  if (!name) return null;

  return {
    ...food,
    name: formatTitleText(name),
    brand: formatTitleText(food.brand),
    servingSize: normalizeText(food.servingSize || food.servingDescription),
    calories: readFoodCalories(food),
    protein: readFoodMacro(food, ['protein', 'proteinG']),
    carbs: readFoodMacro(food, ['carbs', 'carbsG']),
    fat: readFoodMacro(food, ['fat', 'fatG']),
  };
}

function normalizeFoodList(foods = []) {
  return Array.isArray(foods)
    ? foods.map(normalizeFoodItem).filter(Boolean).slice(0, 12)
    : [];
}


const GENERIC_SCANNER_RESULT_NAMES = new Set([
  'scanned meal',
  'scanned food',
  'scanned item',
  'estimated meal',
  'estimated food',
  'mixed meal',
  'mixed food',
  'meal',
  'food',
]);

function isGenericScannerResultName(value = '') {
  const normalized = normalizeText(value).replace(/\s+/g, ' ').toLowerCase();
  return !normalized || GENERIC_SCANNER_RESULT_NAMES.has(normalized);
}

function buildCompositeFoodName(foods = []) {
  const names = normalizeFoodList(foods)
    .map((food) => normalizeText(food.name))
    .filter(Boolean);
  const uniqueNames = [];
  const seen = new Set();

  for (const name of names) {
    const key = name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    uniqueNames.push(name);
  }

  if (!uniqueNames.length) return '';
  if (uniqueNames.length <= 2) return uniqueNames.join(' + ');
  return `${uniqueNames.slice(0, 2).join(' + ')} + ${uniqueNames.length - 2} more`;
}

export function getScannerResultDisplayName(result = {}) {
  const foods = normalizeFoodList(result.foods);
  const explicitName = [result.name, result.productName, result.estimatedFoodName]
    .map((value) => formatTitleText(value))
    .find((value) => value && !isGenericScannerResultName(value));

  if (explicitName) return explicitName;

  const compositeName = buildCompositeFoodName(foods);
  if (compositeName) return compositeName;

  return result.type === 'food_photo' ? 'Scanned Meal' : 'Scanned Food';
}

function sumFoodTotals(foods = []) {
  return foods.reduce((totals, food) => ({
    calories: totals.calories + Number(food.calories || 0),
    protein: totals.protein + Number(food.protein || 0),
    carbs: totals.carbs + Number(food.carbs || 0),
    fat: totals.fat + Number(food.fat || 0),
  }), { calories: 0, protein: 0, carbs: 0, fat: 0 });
}

function readTotalValue(...values) {
  for (const value of values) {
    const number = toNonNegativeNumber(value);
    if (number !== '') return number;
  }

  return undefined;
}

function hasPositiveMacros(totals = {}) {
  return Number(totals.protein || 0) > 0
    || Number(totals.carbs || 0) > 0
    || Number(totals.fat || 0) > 0;
}

function hasImpossibleZeroCalories(totals = {}) {
  return Number(totals.calories || 0) <= 0 && hasPositiveMacros(totals);
}

function readTotals(result = {}) {
  const totals = result.totals || {};
  const foods = normalizeFoodList(result.foods);
  const foodTotals = sumFoodTotals(foods);
  const resolved = {
    calories: readTotalValue(totals.calories, totals.kcal, result.kcal, result.calories, foods.length ? foodTotals.calories : undefined),
    protein: readTotalValue(totals.protein, totals.proteinG, result.proteinG, result.protein, foods.length ? foodTotals.protein : undefined),
    carbs: readTotalValue(totals.carbs, totals.carbsG, result.carbsG, result.carbs, foods.length ? foodTotals.carbs : undefined),
    fat: readTotalValue(totals.fat, totals.fatG, result.fatG, result.fat, foods.length ? foodTotals.fat : undefined),
  };

  if (foods.length && hasImpossibleZeroCalories(resolved) && Number(foodTotals.calories || 0) > 0) {
    return {
      calories: foodTotals.calories,
      protein: resolved.protein ?? foodTotals.protein,
      carbs: resolved.carbs ?? foodTotals.carbs,
      fat: resolved.fat ?? foodTotals.fat,
    };
  }

  return resolved;
}

function formatMacroLine({ calories, protein, carbs, fat } = {}) {
  const caloriesText = `${Math.round(Number(calories || 0))} kcal`;
  const proteinText = `${roundToSingleDecimal(Number(protein || 0))}g protein`;
  const carbsText = `${roundToSingleDecimal(Number(carbs || 0))}g carbs`;
  const fatText = `${roundToSingleDecimal(Number(fat || 0))}g fat`;
  return `${caloriesText} • ${proteinText} • ${carbsText} • ${fatText}`;
}

function buildFoodBreakdownLines(foods = []) {
  return normalizeFoodList(foods).flatMap((food) => {
    const weight = Number(food.estimatedWeightGrams || 0);
    const serving = normalizeText(food.servingSize);
    const details = weight > 0
      ? `about ${roundToSingleDecimal(weight)}g`
      : serving || 'serving estimate';
    const brand = normalizeText(food.brand);
    const title = brand ? `${formatTitleText(food.name)} (${brand})` : formatTitleText(food.name);

    return [
      `${title} — ${details}`,
      formatMacroLine({
        calories: food.calories,
        protein: food.protein,
        carbs: food.carbs,
        fat: food.fat,
      }),
    ];
  });
}

function buildBarcodeDescription(result = {}) {
  const lines = [];
  const barcode = normalizeText(result.barcode);
  const source = normalizeText(result.dataSource || result.source || 'Open Food Facts');
  const foods = normalizeFoodList(result.foods);
  const confidence = normalizeText(result.confidence);
  const qualityNote = normalizeText(result.qualityNote);
  const nutritionBasis = normalizeText(result.nutritionBasisLabel || result.nutritionBasis);

  if (barcode) lines.push(`Scanned barcode: ${barcode}`);
  if (source) lines.push(`Source: ${source}`);
  if (normalizeText(result.packageQuantity)) lines.push(`Package quantity: ${normalizeText(result.packageQuantity)}`);
  if (foods.length) {
    lines.push('', ...buildFoodBreakdownLines(foods));
  } else {
    const brand = normalizeText(result.brand);
    const serving = normalizeText(result.servingSize || result.servingDescription);
    if (brand) lines.push(`Brand: ${brand}`);
    if (serving) lines.push(`Serving: ${serving}`);
  }
  if (nutritionBasis) lines.push('', `Nutrition basis: ${nutritionBasis}`);
  if (confidence) lines.push('', `Confidence: ${formatLabelValue(confidence)}`);
  if (qualityNote) lines.push('', `Note: ${qualityNote}`);

  return lines.join('\n');
}

function buildPhotoDescription(result = {}) {
  const lines = ['Estimated from food photo.'];
  const foods = normalizeFoodList(result.foods);
  const totals = readTotals(result);
  const confidence = normalizeText(result.confidence);
  const note = normalizeText(result.qualityNote || result.confidenceNote);

  if (foods.length) {
    lines.push('', ...buildFoodBreakdownLines(foods));
  }

  if (toPositiveNumber(totals.calories)) {
    lines.push('', 'Total estimate', formatMacroLine(totals));
  }

  if (confidence) lines.push('', `Confidence: ${formatLabelValue(confidence)}`);
  if (note) lines.push('', `Note: ${note}`);
  lines.push('', 'Image-based nutrition estimates may be inaccurate. Review before logging.');

  return lines.join('\n');
}


export function getMealComposerTitleFromScannerResult(result = {}) {
  return result.type === 'food_photo' ? 'Meal Scanner' : 'Barcode Scanner';
}

export function buildMealFormFromScannerResult(result = {}, target = 'quick_log') {
  const totals = readTotals(result);
  const foods = normalizeFoodList(result.foods);
  const base = {
    category: 'breakfast',
    name: getScannerResultDisplayName({ ...result, foods }),
    foodIconId: '',
    foodImage: result.foodImage || null,
    pendingFoodImage: result.pendingFoodImage || null,
    description: result.type === 'food_photo'
      ? buildPhotoDescription(result)
      : buildBarcodeDescription(result),
    proteinG: toMacroString(totals.protein),
    carbsG: toMacroString(totals.carbs),
    fatG: toMacroString(totals.fat),
    kcal: toCaloriesString(totals.calories),
  };

  if (target === 'template') {
    return {
      ...base,
      defaultServings: getSuggestedServings(result),
    };
  }

  return {
    ...base,
    servings: getSuggestedServings(result),
    saveAsTemplate: false,
  };
}
