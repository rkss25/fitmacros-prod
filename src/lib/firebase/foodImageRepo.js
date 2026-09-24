import { sanitizeFoodImageForWrite } from '../../domain/foodImages';
import { prepareFoodImageVariantsForUpload } from '../images/imageUtility';
import { appRuntimeConfig, auth } from './client';
import { logWarn } from '../observability/logger';

const FOOD_IMAGE_PATH_PREFIX = 'meal_images/';
const FOOD_IMAGE_REQUEST_TIMEOUT_MS = 15000;
const FOOD_IMAGE_DISPLAY_FAILURE_TTL_MS = 5 * 60 * 1000;
const foodImageUrlCache = new Map();
const failedFoodImageUrlCache = new Map();
const pendingFoodImageUrlRequests = new Map();

function getFunctionsHttpUrl(functionName) {
  const { firebase } = appRuntimeConfig;
  const region = firebase.functionsRegion || 'us-central1';
  const projectId = firebase.config.projectId;

  if (firebase.useEmulators) {
    return `http://${firebase.emulatorHost}:${firebase.functionsEmulatorPort}/${projectId}/${region}/${functionName}`;
  }

  return `https://${region}-${projectId}.cloudfunctions.net/${functionName}`;
}

export function getFoodImageStoragePath(uid, imageId = '', contentType = 'image/webp') {
  const safeUid = String(uid || '').trim();
  const safeImageId = normalizeImageId(imageId) || createFoodImageId();
  const extension = contentType === 'image/jpeg' ? 'jpg' : 'webp';
  return `${FOOD_IMAGE_PATH_PREFIX}${safeUid}/${safeImageId}.${extension}`;
}

export function getFoodImageThumbnailStoragePath(storagePath = '') {
  const normalizedPath = String(storagePath || '').trim();
  if (!isFoodImageStoragePath(normalizedPath) || /-thumb[.](webp|jpg|jpeg)$/i.test(normalizedPath)) {
    return normalizedPath;
  }

  return normalizedPath.replace(/[.](webp|jpg|jpeg)$/i, (extension) => `-thumb${extension.toLowerCase()}`);
}

function getFoodImageStoragePathForDisplay(foodImage = null, variant = 'display') {
  const storagePath = typeof foodImage === 'string'
    ? String(foodImage || '').trim()
    : String(foodImage?.storagePath || '').trim();

  if (variant === 'thumbnail') {
    return getFoodImageThumbnailStoragePath(storagePath);
  }

  return storagePath;
}

export function isFoodImageStoragePath(value = '') {
  return String(value || '').startsWith(FOOD_IMAGE_PATH_PREFIX);
}

export function createFoodImageId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }

  return `food-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function hasFoodImageUploadBlob(pendingFoodImage = null) {
  const blob = pendingFoodImage?.blob;
  if (!blob) {
    return false;
  }

  if (typeof Blob === 'undefined') {
    return typeof blob === 'object';
  }

  return blob instanceof Blob;
}

export function hasPendingFoodImagePreview(foodImage = null) {
  return Boolean(
    foodImage &&
      typeof foodImage === 'object' &&
      (foodImage.source === 'pending_upload' || foodImage.previewUrl || foodImage.url)
  );
}

export function createFoodImageSaveError(message = 'Couldn’t save food photo.', cause = null, context = {}) {
  const error = new Error(message);
  error.code = cause?.code || context.code || 'food_image_save_failed';
  error.reasonCode = error.code;
  error.cause = cause || undefined;
  error.context = {
    storagePath: context.storagePath || '',
    contentType: context.contentType || '',
    sizeBytes: Number(context.sizeBytes || 0),
    source: context.source || '',
    purpose: context.purpose || '',
  };
  return error;
}

export async function resolveFoodImageForSave({
  uid,
  foodImage = null,
  pendingFoodImage = null,
  uploadOptions = {},
} = {}) {
  if (hasFoodImageUploadBlob(pendingFoodImage)) {
    return {
      foodImage: await uploadFoodImage(uid, pendingFoodImage, uploadOptions),
      uploaded: true,
    };
  }

  const persistedFoodImage = sanitizeFoodImageForWrite(foodImage);
  if (persistedFoodImage) {
    return {
      foodImage: persistedFoodImage,
      uploaded: false,
    };
  }

  if (hasPendingFoodImagePreview(foodImage)) {
    throw createFoodImageSaveError('Couldn’t save food photo. Please choose the photo again.', null, {
      code: 'food_image_pending_blob_missing',
      source: uploadOptions.source,
      purpose: uploadOptions.purpose,
    });
  }

  return {
    foodImage: null,
    uploaded: false,
  };
}

export function getPersistedFoodImagePath(foodImage = null) {
  const persisted = sanitizeFoodImageForWrite(foodImage);
  return String(persisted?.storagePath || '').trim();
}

export function recordHasPersistedFoodImage(record = null, expectedFoodImage = null) {
  const expectedPath = getPersistedFoodImagePath(expectedFoodImage);
  if (!expectedPath) {
    return true;
  }

  const directPath = getPersistedFoodImagePath(record?.foodImage || null);
  const snapshotPath = getPersistedFoodImagePath(record?.templateSnapshot?.foodImage || null);
  return directPath === expectedPath || snapshotPath === expectedPath;
}

export function createFoodImagePersistenceError() {
  return createFoodImageSaveError('Couldn’t save food photo. Please try adding the photo again.', null, {
    code: 'food_image_persistence_missing',
    source: 'meal_save_result',
    purpose: 'meal_image',
  });
}

export async function uploadFoodImage(uid, optimizedImage, options = {}) {
  if (!uid) {
    throw new Error('Sign in before adding a food photo.');
  }

  const uploadVariants = await prepareFoodImageVariantsForUpload(optimizedImage);
  const optimizedUpload = uploadVariants?.display;
  const thumbnailUpload = uploadVariants?.thumbnail;
  const blob = optimizedUpload?.blob;
  const thumbnailBlob = thumbnailUpload?.blob;
  if (!blob) {
    throw new Error('Choose a valid food photo.');
  }

  const contentType = blob.type || optimizedUpload?.contentType || 'image/webp';
  const thumbnailContentType = thumbnailBlob?.type || thumbnailUpload?.contentType || contentType;
  const uploadContext = {
    storagePath: getFoodImageStoragePath(uid, options.imageId, contentType),
    contentType,
    sizeBytes: Number(blob.size || optimizedUpload?.sizeBytes || 0),
    purpose: options.purpose || 'meal_image',
    source: options.source || 'meal_composer',
  };

  try {
    const base64 = await blobToBase64(blob);
    const thumbnailBase64 = thumbnailBlob ? await blobToBase64(thumbnailBlob) : '';
    const response = await postMealImageFunction('uploadMealImage', {
      base64,
      contentType,
      width: Number(optimizedUpload?.width || 0),
      height: Number(optimizedUpload?.height || 0),
      sizeBytes: uploadContext.sizeBytes,
      imageId: extractImageIdFromStoragePath(uploadContext.storagePath),
      purpose: uploadContext.purpose,
      source: uploadContext.source,
      thumbnailBase64,
      thumbnailContentType,
      thumbnailWidth: Number(thumbnailUpload?.width || 0),
      thumbnailHeight: Number(thumbnailUpload?.height || 0),
      thumbnailSizeBytes: Number(thumbnailBlob?.size || thumbnailUpload?.sizeBytes || 0),
    });

    const persisted = sanitizeFoodImageForWrite(response?.foodImage || null);
    if (!persisted?.storagePath) {
      throw createFoodImageSaveError('Couldn’t save food photo.', null, {
        ...uploadContext,
        code: 'food_image_upload_response_invalid',
      });
    }

    if (response?.dataUrl) {
      foodImageUrlCache.set(persisted.storagePath, response.dataUrl);
      failedFoodImageUrlCache.delete(persisted.storagePath);
    }

    const thumbnailPath = getFoodImageThumbnailStoragePath(persisted.storagePath);
    if (response?.thumbnailDataUrl && thumbnailPath) {
      foodImageUrlCache.set(thumbnailPath, response.thumbnailDataUrl);
      failedFoodImageUrlCache.delete(thumbnailPath);
    }

    return persisted;
  } catch (error) {
    const message = error?.code === 'meal_image_storage_unavailable' || error?.code === 'food_image_request_timeout'
      ? 'Couldn’t reach food photo storage. Check your connection and try again.'
      : 'Couldn’t save food photo.';
    throw createFoodImageSaveError(message, error, uploadContext);
  }
}

export async function getFoodImageDownloadUrl(foodImage = null, options = {}) {
  const variant = typeof options === 'string' ? options : String(options?.variant || 'display');
  const directUrl = typeof foodImage === 'object' ? String(foodImage?.url || foodImage?.previewUrl || '').trim() : '';

  if (directUrl) {
    return directUrl;
  }

  const storagePath = getFoodImageStoragePathForDisplay(foodImage, variant);
  if (!isFoodImageStoragePath(storagePath)) {
    return '';
  }

  const resolvedUrl = await getFoodImageDataUrlForStoragePath(storagePath);
  if (resolvedUrl || variant !== 'thumbnail') {
    return resolvedUrl;
  }

  const fallbackStoragePath = getFoodImageStoragePathForDisplay(foodImage, 'display');
  if (!fallbackStoragePath || fallbackStoragePath === storagePath) {
    return '';
  }

  return getFoodImageDataUrlForStoragePath(fallbackStoragePath);
}

async function getFoodImageDataUrlForStoragePath(storagePath = '') {
  if (!isFoodImageStoragePath(storagePath)) {
    return '';
  }

  if (foodImageUrlCache.has(storagePath)) {
    return foodImageUrlCache.get(storagePath);
  }

  const failedUntil = Number(failedFoodImageUrlCache.get(storagePath) || 0);
  if (failedUntil && failedUntil > Date.now()) {
    return '';
  }
  failedFoodImageUrlCache.delete(storagePath);

  if (pendingFoodImageUrlRequests.has(storagePath)) {
    return pendingFoodImageUrlRequests.get(storagePath);
  }

  const request = postMealImageFunction('getMealImageDataUrl', { storagePath }, { timeoutMs: FOOD_IMAGE_REQUEST_TIMEOUT_MS })
    .then((response) => {
      const dataUrl = String(response?.dataUrl || '').trim();
      if (!dataUrl) {
        throw createFoodImageSaveError('Food photo is unavailable right now.', null, {
          code: 'food_image_data_url_missing',
          storagePath,
        });
      }
      foodImageUrlCache.set(storagePath, dataUrl);
      failedFoodImageUrlCache.delete(storagePath);
      return dataUrl;
    })
    .catch((error) => {
      failedFoodImageUrlCache.set(storagePath, Date.now() + FOOD_IMAGE_DISPLAY_FAILURE_TTL_MS);
      if (appRuntimeConfig?.firebase?.logLevel === 'debug') {
        logWarn('Food image unavailable.', {
          storagePath,
          code: error?.code || '',
          message: error?.message || '',
        });
      }
      return '';
    })
    .finally(() => {
      pendingFoodImageUrlRequests.delete(storagePath);
    });

  pendingFoodImageUrlRequests.set(storagePath, request);
  return request;
}

export async function deleteFoodImage(foodImage = null) {
  const storagePath = typeof foodImage === 'string'
    ? String(foodImage || '').trim()
    : String(foodImage?.storagePath || '').trim();

  if (!isFoodImageStoragePath(storagePath)) {
    return false;
  }

  try {
    await postMealImageFunction('deleteMealImage', { storagePath }, { timeoutMs: FOOD_IMAGE_REQUEST_TIMEOUT_MS });
    const thumbnailPath = getFoodImageThumbnailStoragePath(storagePath);
    foodImageUrlCache.delete(storagePath);
    failedFoodImageUrlCache.delete(storagePath);
    foodImageUrlCache.delete(thumbnailPath);
    failedFoodImageUrlCache.delete(thumbnailPath);
    return true;
  } catch {
    return false;
  }
}

async function postMealImageFunction(functionName, body = {}, options = {}) {
  const user = auth.currentUser;

  if (!user || typeof user.getIdToken !== 'function') {
    const error = new Error('Sign in before adding a food photo.');
    error.code = 'meal_image_auth_required';
    throw error;
  }

  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timeoutMs = Number(options.timeoutMs || FOOD_IMAGE_REQUEST_TIMEOUT_MS);
  const timeoutId = controller
    ? window.setTimeout(() => controller.abort(), timeoutMs)
    : null;

  try {
    const response = await fetch(getFunctionsHttpUrl(functionName), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${await user.getIdToken()}`,
      },
      body: JSON.stringify(body || {}),
      signal: controller?.signal,
    });
    const payload = await response.json().catch(() => ({}));

    if (!response.ok || payload?.ok === false) {
      const error = new Error(String(payload?.error || 'Couldn’t save food photo.'));
      error.code = String(payload?.code || 'meal_image_request_failed');
      error.status = response.status;
      throw error;
    }

    return payload;
  } catch (error) {
    if (error?.name === 'AbortError') {
      const timeoutError = new Error('Couldn’t reach food photo storage. Check your connection and try again.');
      timeoutError.code = 'food_image_request_timeout';
      throw timeoutError;
    }
    throw error;
  } finally {
    if (timeoutId) {
      window.clearTimeout(timeoutId);
    }
  }
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const value = String(reader.result || '');
      const commaIndex = value.indexOf(',');
      resolve(commaIndex >= 0 ? value.slice(commaIndex + 1) : value);
    };
    reader.onerror = () => reject(new Error('Unable to prepare this photo.'));
    reader.readAsDataURL(blob);
  });
}

function extractImageIdFromStoragePath(storagePath = '') {
  const filename = String(storagePath || '').split('/').pop() || '';
  return filename.replace(/\.(webp|jpg|jpeg)$/i, '');
}

function normalizeImageId(value = '') {
  return String(value || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
}

export const foodImageRepoInternals = {
  blobToBase64,
  failedFoodImageUrlCache,
  foodImageUrlCache,
  getFunctionsHttpUrl,
  postMealImageFunction,
};
