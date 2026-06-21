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

function normalizeFoodList(foods = []) {
  return Array.isArray(foods) ? foods.filter((food) => normalizeText(food?.name)).slice(0, 12) : [];
}

function sumFoodTotals(foods = []) {
  return foods.reduce((totals, food) => ({
    calories: totals.calories + Number(food.calories || food.kcal || 0),
    protein: totals.protein + Number(food.protein || food.proteinG || 0),
    carbs: totals.carbs + Number(food.carbs || food.carbsG || 0),
    fat: totals.fat + Number(food.fat || food.fatG || 0),
  }), { calories: 0, protein: 0, carbs: 0, fat: 0 });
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
    calories: totals.calories ?? totals.kcal ?? result.kcal ?? result.calories ?? (foods.length ? foodTotals.calories : undefined),
    protein: totals.protein ?? totals.proteinG ?? result.proteinG ?? result.protein ?? (foods.length ? foodTotals.protein : undefined),
    carbs: totals.carbs ?? totals.carbsG ?? result.carbsG ?? result.carbs ?? (foods.length ? foodTotals.carbs : undefined),
    fat: totals.fat ?? totals.fatG ?? result.fatG ?? result.fat ?? (foods.length ? foodTotals.fat : undefined),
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
    const title = brand ? `${food.name} (${brand})` : food.name;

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
  if (foods.length) {
    lines.push('', ...buildFoodBreakdownLines(foods));
  } else {
    const brand = normalizeText(result.brand);
    const serving = normalizeText(result.servingSize || result.servingDescription);
    if (brand) lines.push(`Brand: ${brand}`);
    if (serving) lines.push(`Serving: ${serving}`);
  }
  if (nutritionBasis) lines.push('', `Nutrition basis: ${nutritionBasis}`);
  if (confidence) lines.push('', `Confidence: ${confidence}`);
  if (qualityNote) lines.push(`Note: ${qualityNote}`);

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

  if (confidence) lines.push('', `Confidence: ${confidence}`);
  if (note) lines.push(`Note: ${note}`);
  lines.push('Image-based nutrition estimates may be inaccurate.');

  return lines.join('\n');
}

export function buildMealFormFromScannerResult(result = {}, target = 'quick_log') {
  const totals = readTotals(result);
  const foods = normalizeFoodList(result.foods);
  const firstFoodName = foods[0]?.name || '';
  const base = {
    category: 'breakfast',
    name: normalizeText(result.name || result.productName || result.estimatedFoodName || (foods.length > 1 ? 'Scanned meal' : firstFoodName) || 'Scanned food'),
    foodIconId: '',
    foodImage: null,
    pendingFoodImage: null,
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
      defaultServings: '1',
    };
  }

  return {
    ...base,
    servings: '1',
    saveAsTemplate: false,
  };
}
