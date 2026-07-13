const FREE_TEMPLATE_LIMIT = 10;

function normalizeText(value = '', fallback = '') {
  return String(value ?? fallback).trim();
}

function clampTextLength(value, maxLength, fallback = '') {
  return normalizeText(value, fallback).slice(0, maxLength);
}

function roundToTwoDecimals(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.round(parsed * 100) / 100 : 0;
}

function clampNumber(value, min, max, fallback = min) {
  const parsed = Number(value);
  const number = Number.isFinite(parsed) ? parsed : fallback;
  return Math.min(Math.max(number, min), max);
}

function normalizeCreateActionId(value = '') {
  const normalized = String(value || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 96);

  return normalized || `template-${Date.now().toString(36)}`;
}

function buildTemplateCreateDocumentId(clientActionId = '') {
  return `fm_template_${normalizeCreateActionId(clientActionId)}`.slice(0, 140);
}

function normalizeFoodImage(value = null, uid = '') {
  if (!value || typeof value !== 'object') return null;
  const storagePath = clampTextLength(value.storagePath, 500);
  const source = normalizeText(value.source);
  const contentType = normalizeText(value.contentType).toLowerCase();
  const allowedTypes = new Set(['image/webp', 'image/jpeg']);
  const safeUid = normalizeText(uid);

  if (source !== 'uploaded' || !storagePath.startsWith(`meal_images/${safeUid}/`)) {
    return null;
  }

  return {
    source: 'uploaded',
    storagePath,
    contentType: allowedTypes.has(contentType) ? contentType : 'image/webp',
    width: Math.round(clampNumber(value.width, 0, 4096, 0)),
    height: Math.round(clampNumber(value.height, 0, 4096, 0)),
    sizeBytes: Math.round(clampNumber(value.sizeBytes, 0, 256000, 0)),
  };
}

function normalizeIsoDayKey(value = '') {
  const normalized = normalizeText(value);
  return /^\d{4}-\d{2}-\d{2}$/.test(normalized) ? normalized : '';
}

function normalizeRecurringDaysOfWeek(value) {
  if (!Array.isArray(value)) {
    return [0, 1, 2, 3, 4, 5, 6];
  }

  return Array.from(new Set(value.map(Number).filter((day) => Number.isInteger(day) && day >= 0 && day <= 6))).sort((a, b) => a - b);
}

function normalizeRecurringLog(value = {}) {
  const isInfinite = value?.isInfinite !== false;
  const timingMode = value?.timingMode === 'custom_time' ? 'custom_time' : 'category_default';
  const scheduledMinute = Number(value?.scheduledMinuteOfDay);

  return {
    enabled: Boolean(value?.enabled),
    isInfinite,
    startDate: normalizeIsoDayKey(value?.startDate),
    endDate: isInfinite ? '' : normalizeIsoDayKey(value?.endDate),
    daysOfWeek: normalizeRecurringDaysOfWeek(value?.daysOfWeek),
    timingMode,
    scheduledMinuteOfDay: timingMode === 'custom_time' && Number.isInteger(scheduledMinute) && scheduledMinute >= 0 && scheduledMinute <= 1439
      ? scheduledMinute
      : null,
  };
}

function normalizeTemplateMutationInput(input = {}, uid = '') {
  const foodImage = normalizeFoodImage(input.foodImage, uid);

  return {
    name: clampTextLength(input.name, 80),
    category: clampTextLength(input.category || 'uncategorized', 40, 'uncategorized') || 'uncategorized',
    foodIconId: foodImage ? '' : clampTextLength(input.foodIconId, 80),
    foodImage,
    description: clampTextLength(input.description, 2000),
    favorite: Boolean(input.favorite),
    defaultServings: clampNumber(roundToTwoDecimals(input.defaultServings || 1), 0.25, 100, 1),
    proteinG: clampNumber(roundToTwoDecimals(input.proteinG), 0, 5000, 0),
    carbsG: clampNumber(roundToTwoDecimals(input.carbsG), 0, 5000, 0),
    fatG: clampNumber(roundToTwoDecimals(input.fatG), 0, 5000, 0),
    kcal: clampNumber(roundToTwoDecimals(input.kcal), 0, 50000, 0),
    recurringLog: normalizeRecurringLog(input.recurringLog || {}),
    schemaVersion: 1,
    writeScope: 'template_library',
  };
}

function buildTemplateReadModel(id, data = {}, fallbackDates = {}) {
  if (!id || !data) return null;

  return {
    id,
    name: data.name || '',
    category: data.category || 'uncategorized',
    foodIconId: data.foodIconId || '',
    foodImage: data.foodImage || null,
    description: data.description || '',
    favorite: Boolean(data.favorite),
    defaultServings: Number(data.defaultServings || 1),
    proteinG: Number(data.proteinG || 0),
    carbsG: Number(data.carbsG || 0),
    fatG: Number(data.fatG || 0),
    kcal: Number(data.kcal || 0),
    recurringLog: data.recurringLog || normalizeRecurringLog(),
    premiumLocked: Boolean(data.premiumLocked),
    premiumLockReason: data.premiumLockReason || '',
    accessState: data.accessState || 'available',
    templateAccessRank: data.templateAccessRank ?? null,
    createdAt: data.createdAt || fallbackDates.createdAt || null,
    updatedAt: data.updatedAt || fallbackDates.updatedAt || null,
  };
}

module.exports = {
  FREE_TEMPLATE_LIMIT,
  buildTemplateCreateDocumentId,
  buildTemplateReadModel,
  normalizeCreateActionId,
  normalizeTemplateMutationInput,
};
