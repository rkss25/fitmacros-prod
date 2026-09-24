import { sanitizeFoodImageForWrite } from '../../domain/foodImages';
import { postNativeAuthenticatedFunction } from './nativeHttp.native';

const FOOD_IMAGE_PATH_PREFIX = 'meal_images/';

function normalizeImageId(value: unknown) {
  return String(value || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 96);
}

function createFoodImageId() {
  return `food-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function isFoodImageStoragePath(value: unknown) {
  return String(value || '').startsWith(FOOD_IMAGE_PATH_PREFIX);
}

export function getFoodImageStoragePath(uid: string, imageId = '', contentType = 'image/jpeg') {
  const safeUid = String(uid || '').trim();
  const safeImageId = normalizeImageId(imageId) || createFoodImageId();
  const extension = contentType === 'image/webp' ? 'webp' : 'jpg';
  return `${FOOD_IMAGE_PATH_PREFIX}${safeUid}/${safeImageId}.${extension}`;
}

export function getFoodImageThumbnailStoragePath(storagePath = '') {
  const normalizedPath = String(storagePath || '').trim();
  if (!isFoodImageStoragePath(normalizedPath) || /-thumb[.](webp|jpg|jpeg)$/i.test(normalizedPath)) {
    return normalizedPath;
  }
  return normalizedPath.replace(/[.](webp|jpg|jpeg)$/i, (extension) => `-thumb${extension.toLowerCase()}`);
}

function getFoodImageStoragePathForDisplay(
  foodImage: Record<string, unknown> | string | null | undefined,
  variant = 'display',
) {
  const storagePath = typeof foodImage === 'string'
    ? String(foodImage || '').trim()
    : String(foodImage?.storagePath || '').trim();
  return variant === 'thumbnail' ? getFoodImageThumbnailStoragePath(storagePath) : storagePath;
}

export async function uploadFoodImage(
  uid: string,
  pendingFoodImage: Record<string, unknown>,
  options: Record<string, unknown> = {},
) {
  if (!uid) throw new Error('Sign in before adding a food photo.');
  const imageBase64 = String(pendingFoodImage?.imageBase64 || '').replace(/\s/g, '');
  const contentType = String(pendingFoodImage?.contentType || 'image/jpeg');
  const width = Number(pendingFoodImage?.width || 0);
  const height = Number(pendingFoodImage?.height || 0);
  const sizeBytes = Number(pendingFoodImage?.sizeBytes || 0);
  if (!imageBase64 || !width || !height || !sizeBytes) throw new Error('Choose a valid food photo.');

  const thumbnailBase64 = String(pendingFoodImage?.thumbnailBase64 || '').replace(/\s/g, '');
  const imageId = normalizeImageId(options?.imageId) || createFoodImageId();
  const response = await postNativeAuthenticatedFunction('uploadMealImage', {
    base64: imageBase64,
    contentType,
    width,
    height,
    sizeBytes,
    imageId,
    purpose: String(options?.purpose || 'meal_image'),
    source: String(options?.source || 'native_meal_scanner'),
    thumbnailBase64,
    thumbnailContentType: String(pendingFoodImage?.thumbnailContentType || contentType),
    thumbnailWidth: Number(pendingFoodImage?.thumbnailWidth || 0),
    thumbnailHeight: Number(pendingFoodImage?.thumbnailHeight || 0),
    thumbnailSizeBytes: Number(pendingFoodImage?.thumbnailSizeBytes || 0),
  });
  const persisted = sanitizeFoodImageForWrite(response?.foodImage || null);
  if (!persisted?.storagePath) throw new Error('Couldn’t save food photo.');
  return persisted;
}

export async function resolveFoodImageForSave({
  uid,
  foodImage = null,
  pendingFoodImage = null,
  uploadOptions = {},
}: {
  uid: string;
  foodImage?: Record<string, unknown> | null;
  pendingFoodImage?: Record<string, unknown> | null;
  uploadOptions?: Record<string, unknown>;
}) {
  if (pendingFoodImage?.imageBase64) {
    return {
      foodImage: await uploadFoodImage(uid, pendingFoodImage, uploadOptions),
      uploaded: true,
    };
  }

  const persistedFoodImage = sanitizeFoodImageForWrite(foodImage);
  if (persistedFoodImage) return { foodImage: persistedFoodImage, uploaded: false };

  if (foodImage && (foodImage?.source === 'pending_upload' || foodImage?.previewUrl)) {
    throw new Error('Couldn’t save food photo. Please scan the meal again.');
  }

  return { foodImage: null, uploaded: false };
}

async function getFoodImageDataUrl(storagePath: string) {
  if (!isFoodImageStoragePath(storagePath)) return '';
  try {
    const response = await postNativeAuthenticatedFunction('getMealImageDataUrl', { storagePath });
    return String(response?.dataUrl || '').trim();
  } catch {
    return '';
  }
}

export async function getFoodImageDownloadUrl(
  foodImage: Record<string, unknown> | string | null = null,
  options: Record<string, unknown> = {},
) {
  const variant = String(options?.variant || 'display');
  const previewUrl = typeof foodImage === 'object' && foodImage
    ? String(foodImage?.previewUrl || foodImage?.url || '').trim()
    : '';
  if (previewUrl) return previewUrl;

  const storagePath = getFoodImageStoragePathForDisplay(foodImage, variant);
  if (!isFoodImageStoragePath(storagePath)) return '';
  const resolved = await getFoodImageDataUrl(storagePath);
  if (resolved || variant !== 'thumbnail') return resolved;

  const fallbackPath = getFoodImageStoragePathForDisplay(foodImage, 'display');
  return fallbackPath && fallbackPath !== storagePath ? getFoodImageDataUrl(fallbackPath) : '';
}

export async function deleteFoodImage(foodImage: Record<string, unknown> | string | null = null) {
  const storagePath = typeof foodImage === 'string'
    ? String(foodImage || '').trim()
    : String(foodImage?.storagePath || '').trim();
  if (!isFoodImageStoragePath(storagePath)) return false;
  try {
    await postNativeAuthenticatedFunction('deleteMealImage', { storagePath });
    return true;
  } catch {
    return false;
  }
}

export { getPersistedFoodImagePath, recordHasPersistedFoodImage, createFoodImagePersistenceError, createFoodImageSaveError } from './foodImagePersistence';
export function hasFoodImageUploadBlob(value: Record<string, unknown> | null = null) { return Boolean(value?.imageBase64); }
