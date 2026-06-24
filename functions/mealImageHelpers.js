const crypto = require('crypto');

const FOOD_IMAGE_PREFIX = 'meal_images/';
const ALLOWED_FOOD_IMAGE_CONTENT_TYPES = new Set(['image/webp', 'image/jpeg']);
const DEFAULT_MAX_FOOD_IMAGE_BYTES = 300 * 1024;
const DEFAULT_MAX_MEAL_IMAGE_DATA_URL_BYTES = 512 * 1024;

function clampInteger(rawValue, fallbackValue, minimum, maximum) {
  const parsedValue = Number.parseInt(String(rawValue || ''), 10);

  if (!Number.isFinite(parsedValue)) {
    return fallbackValue;
  }

  return Math.min(Math.max(parsedValue, minimum), maximum);
}

function normalizeImageId(value = '') {
  const normalized = String(value || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);

  return normalized || crypto.randomUUID();
}

function getFoodImageExtension(contentType = '') {
  return contentType === 'image/jpeg' ? 'jpg' : 'webp';
}

function getFoodImageStoragePath(uid, imageId = '', contentType = 'image/webp') {
  const safeUid = String(uid || '').trim();
  const safeImageId = normalizeImageId(imageId);
  return `${FOOD_IMAGE_PREFIX}${safeUid}/${safeImageId}.${getFoodImageExtension(contentType)}`;
}

function isFoodImageStoragePathForUid(storagePath = '', uid = '') {
  const path = String(storagePath || '').trim();
  const safeUid = String(uid || '').trim();
  return Boolean(path && safeUid && path.startsWith(`${FOOD_IMAGE_PREFIX}${safeUid}/`));
}

function normalizeFoodImageContentType(value = '') {
  const contentType = String(value || '').trim().toLowerCase();
  return ALLOWED_FOOD_IMAGE_CONTENT_TYPES.has(contentType) ? contentType : '';
}

function decodeBase64Image(base64 = '') {
  const raw = String(base64 || '').trim();
  const commaIndex = raw.indexOf(',');
  const payload = commaIndex >= 0 ? raw.slice(commaIndex + 1) : raw;

  if (!payload || !/^[a-zA-Z0-9+/=\r\n]+$/.test(payload)) {
    return null;
  }

  try {
    return Buffer.from(payload, 'base64');
  } catch {
    return null;
  }
}

function validateUploadMealImagePayload(body = {}, uid = '', options = {}) {
  const maxBytes = clampInteger(options.maxBytes, DEFAULT_MAX_FOOD_IMAGE_BYTES, 16 * 1024, 1024 * 1024);
  const contentType = normalizeFoodImageContentType(body.contentType);

  if (!uid) {
    return { ok: false, status: 401, code: 'meal_image_auth_required', error: 'Sign in before adding a food photo.' };
  }

  if (!contentType) {
    return { ok: false, status: 400, code: 'meal_image_content_type_invalid', error: 'Choose a supported food photo.' };
  }

  const buffer = decodeBase64Image(body.base64 || body.dataUrl || '');
  if (!buffer || !buffer.length) {
    return { ok: false, status: 400, code: 'meal_image_payload_invalid', error: 'Choose a valid food photo.' };
  }

  if (buffer.length > maxBytes) {
    return { ok: false, status: 413, code: 'meal_image_too_large', error: 'Food photo is too large. Try another photo.' };
  }

  const width = Number(body.width || 0);
  const height = Number(body.height || 0);
  if (!Number.isFinite(width) || width <= 0 || !Number.isFinite(height) || height <= 0 || width > 4096 || height > 4096) {
    return { ok: false, status: 400, code: 'meal_image_dimensions_invalid', error: 'Choose a valid food photo.' };
  }

  const imageId = normalizeImageId(body.imageId || '');
  const storagePath = getFoodImageStoragePath(uid, imageId, contentType);

  return {
    ok: true,
    buffer,
    contentType,
    width: Math.round(width),
    height: Math.round(height),
    sizeBytes: buffer.length,
    storagePath,
    metadata: {
      source: 'uploaded',
      storagePath,
      contentType,
      width: Math.round(width),
      height: Math.round(height),
      sizeBytes: buffer.length,
    },
    customMetadata: {
      ownerUid: uid,
      purpose: String(body.purpose || 'meal_image').slice(0, 80),
      source: String(body.source || 'meal_composer').slice(0, 80),
    },
  };
}

function validateReadMealImagePayload(body = {}, uid = '', options = {}) {
  const maxBytes = clampInteger(options.maxBytes, DEFAULT_MAX_MEAL_IMAGE_DATA_URL_BYTES, 16 * 1024, 1024 * 1024);
  const storagePath = String(body.storagePath || '').trim();

  if (!uid) {
    return { ok: false, status: 401, code: 'meal_image_auth_required', error: 'Sign in to view this food photo.' };
  }

  if (!isFoodImageStoragePathForUid(storagePath, uid)) {
    return { ok: false, status: 403, code: 'meal_image_path_denied', error: 'This food photo is unavailable.' };
  }

  return { ok: true, storagePath, maxBytes };
}

function buildMealImageDataUrl(buffer, contentType = 'image/jpeg') {
  return `data:${normalizeFoodImageContentType(contentType) || 'image/jpeg'};base64,${Buffer.from(buffer).toString('base64')}`;
}

module.exports = {
  FOOD_IMAGE_PREFIX,
  DEFAULT_MAX_FOOD_IMAGE_BYTES,
  DEFAULT_MAX_MEAL_IMAGE_DATA_URL_BYTES,
  buildMealImageDataUrl,
  getFoodImageStoragePath,
  isFoodImageStoragePathForUid,
  normalizeFoodImageContentType,
  validateReadMealImagePayload,
  validateUploadMealImagePayload,
};
