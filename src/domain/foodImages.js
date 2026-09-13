const FOOD_IMAGE_MAX_STORAGE_PATH_LENGTH = 500;
const FOOD_IMAGE_MAX_CONTENT_TYPE_LENGTH = 32;
const FOOD_IMAGE_MAX_SIZE_BYTES = 250 * 1024;
const FOOD_IMAGE_MAX_DIMENSION = 4096;
const FOOD_IMAGE_MIN_DIMENSION = 1;

const ALLOWED_FOOD_IMAGE_CONTENT_TYPES = new Set(['image/webp', 'image/jpeg']);

function normalizeText(value, fallback = '') {
  return String(value ?? fallback).trim();
}

function normalizePositiveInteger(value, fallback = 0) {
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0) {
    return fallback;
  }
  return Math.round(number);
}

function clampInteger(value, min, max, fallback = 0) {
  const number = normalizePositiveInteger(value, fallback);
  return Math.min(max, Math.max(min, number));
}

export function isPersistedFoodImage(value = null) {
  return Boolean(
    value &&
      typeof value === 'object' &&
      normalizeText(value.source) === 'uploaded' &&
      normalizeText(value.storagePath)
  );
}

/** @param {unknown} value */
export function normalizeFoodImage(value = null) {
  if (!value || typeof value !== 'object') {
    return null;
  }

  const source = normalizeText(value.source);
  const storagePath = normalizeText(value.storagePath).slice(0, FOOD_IMAGE_MAX_STORAGE_PATH_LENGTH);
  const contentType = normalizeText(value.contentType).slice(0, FOOD_IMAGE_MAX_CONTENT_TYPE_LENGTH);

  if (source !== 'uploaded' || !storagePath || !storagePath.startsWith('meal_images/')) {
    return null;
  }

  const safeContentType = ALLOWED_FOOD_IMAGE_CONTENT_TYPES.has(contentType)
    ? contentType
    : 'image/webp';
  const sizeBytes = clampInteger(value.sizeBytes, 0, FOOD_IMAGE_MAX_SIZE_BYTES, 0);
  const width = clampInteger(value.width, FOOD_IMAGE_MIN_DIMENSION, FOOD_IMAGE_MAX_DIMENSION, 0);
  const height = clampInteger(value.height, FOOD_IMAGE_MIN_DIMENSION, FOOD_IMAGE_MAX_DIMENSION, 0);

  return {
    source: 'uploaded',
    storagePath,
    contentType: safeContentType,
    width,
    height,
    sizeBytes,
  };
}

/** @param {unknown} value */
export function sanitizeFoodImageForWrite(value = null) {
  return normalizeFoodImage(value);
}

export function normalizePendingFoodImage(value = null) {
  if (!value || typeof value !== 'object') {
    return null;
  }

  const previewUrl = normalizeText(value.previewUrl || value.url);
  const contentType = normalizeText(value.contentType);

  if (!previewUrl || !contentType.startsWith('image/')) {
    return null;
  }

  return {
    source: 'pending_upload',
    previewUrl,
    contentType,
    width: normalizePositiveInteger(value.width, 0),
    height: normalizePositiveInteger(value.height, 0),
    sizeBytes: normalizePositiveInteger(value.sizeBytes, 0),
  };
}

export function resolveFoodImageForDisplay(value = null) {
  return normalizePendingFoodImage(value) || normalizeFoodImage(value);
}
