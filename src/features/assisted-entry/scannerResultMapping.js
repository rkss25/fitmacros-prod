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

function roundCalories(value) {
  return Math.round(Number(value));
}

function normalizeText(value) {
  return String(value || '').trim();
}

function calculateCaloriesFromMacros({ protein, carbs, fat } = {}) {
  const proteinValue = toNonNegativeNumber(protein);
  const carbsValue = toNonNegativeNumber(carbs);
  const fatValue = toNonNegativeNumber(fat);
  const hasMacroValues = proteinValue !== '' || carbsValue !== '' || fatValue !== '';
  if (!hasMacroValues) return '';

  const calories = Number(proteinValue || 0) * 4 + Number(carbsValue || 0) * 4 + Number(fatValue || 0) * 9;
  return calories > 0 ? roundCalories(calories) : '';
}

function completeNutritionValues(values = {}) {
  const calories = toNonNegativeNumber(values.calories ?? values.kcal);
  const protein = values.protein ?? values.proteinG;
  const carbs = values.carbs ?? values.carbsG;
  const fat = values.fat ?? values.fatG;
  const macroCalories = calculateCaloriesFromMacros({ protein, carbs, fat });
  const needsCalorieFallback = (calories === '' || calories === 0) && macroCalories !== '';

  return {
    calories: needsCalorieFallback ? macroCalories : calories,
    protein,
    carbs,
    fat,
    caloriesEstimatedFromMacros: Boolean(needsCalorieFallback),
  };
}

function normalizeFoodList(foods = []) {
  return Array.isArray(foods) ? foods.filter((food) => normalizeText(food?.name)).slice(0, 12) : [];
}

function sumFoodTotals(foods = []) {
  return normalizeFoodList(foods).reduce((totals, food) => {
    const nutrition = completeNutritionValues(food);
    return {
      calories: totals.calories + Number(nutrition.calories || 0),
      protein: totals.protein + Number(toNonNegativeNumber(nutrition.protein) || 0),
      carbs: totals.carbs + Number(toNonNegativeNumber(nutrition.carbs) || 0),
      fat: totals.fat + Number(toNonNegativeNumber(nutrition.fat) || 0),
      caloriesEstimatedFromMacros: totals.caloriesEstimatedFromMacros || nutrition.caloriesEstimatedFromMacros,
    };
  }, { calories: 0, protein: 0, carbs: 0, fat: 0, caloriesEstimatedFromMacros: false });
}

function readTotals(result = {}) {
  const totals = result.totals || {};
  const fallbackTotals = sumFoodTotals(result.foods);
  const rawTotals = {
    calories: totals.calories ?? totals.kcal ?? result.kcal ?? result.calories ?? fallbackTotals.calories,
    protein: totals.protein ?? totals.proteinG ?? result.proteinG ?? result.protein ?? fallbackTotals.protein,
    carbs: totals.carbs ?? totals.carbsG ?? result.carbsG ?? result.carbs ?? fallbackTotals.carbs,
    fat: totals.fat ?? totals.fatG ?? result.fatG ?? result.fat ?? fallbackTotals.fat,
  };
  const completedTotals = completeNutritionValues(rawTotals);

  return {
    calories: completedTotals.calories,
    protein: completedTotals.protein,
    carbs: completedTotals.carbs,
    fat: completedTotals.fat,
    caloriesEstimatedFromMacros: Boolean(
      result.caloriesEstimatedFromMacros ||
      completedTotals.caloriesEstimatedFromMacros ||
      fallbackTotals.caloriesEstimatedFromMacros
    ),
  };
}

function formatMacroLine(values = {}) {
  const nutrition = completeNutritionValues(values);
  const caloriesText = `${Math.round(Number(nutrition.calories || 0))} kcal`;
  const proteinText = `${roundToSingleDecimal(Number(nutrition.protein || 0))}g protein`;
  const carbsText = `${roundToSingleDecimal(Number(nutrition.carbs || 0))}g carbs`;
  const fatText = `${roundToSingleDecimal(Number(nutrition.fat || 0))}g fat`;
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
  const totals = readTotals(result);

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
  if (totals.caloriesEstimatedFromMacros && !/estimated from macros/i.test(qualityNote)) {
    lines.push('Calories were estimated from macros because source calories were missing or zero.');
  }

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
  if (totals.caloriesEstimatedFromMacros && !/estimated from macros/i.test(note)) {
    lines.push('Calories were estimated from macros because source calories were missing or zero.');
  }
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
