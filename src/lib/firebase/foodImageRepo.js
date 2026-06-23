import { deleteObject, getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { prepareFoodImageForUpload } from '../images/imageUtility';
import { storage } from './client';

const FOOD_IMAGE_PATH_PREFIX = 'meal_images/';
const foodImageUrlCache = new Map();

export function getFoodImageStoragePath(uid, imageId = '', contentType = 'image/webp') {
  const safeUid = String(uid || '').trim();
  const safeImageId = normalizeImageId(imageId) || createFoodImageId();
  const extension = contentType === 'image/jpeg' ? 'jpg' : 'webp';
  return `${FOOD_IMAGE_PATH_PREFIX}${safeUid}/${safeImageId}.${extension}`;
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

export async function uploadFoodImage(uid, optimizedImage, options = {}) {
  if (!uid) {
    throw new Error('Sign in before adding a food photo.');
  }

  const optimizedUpload = await prepareFoodImageForUpload(optimizedImage);
  const blob = optimizedUpload?.blob;
  if (!blob) {
    throw new Error('Choose a valid food photo.');
  }

  const contentType = blob.type || optimizedUpload?.contentType || 'image/webp';
  const storagePath = getFoodImageStoragePath(uid, options.imageId, contentType);
  const storageRef = ref(storage, storagePath);

  try {
    await uploadBytes(storageRef, blob, {
      contentType,
      customMetadata: {
        ownerUid: uid,
        purpose: options.purpose || 'meal_image',
        source: options.source || 'meal_composer',
      },
    });
  } catch {
    throw new Error('Couldn’t save food photo.');
  }

  foodImageUrlCache.delete(storagePath);

  return {
    source: 'uploaded',
    storagePath,
    contentType,
    width: Number(optimizedUpload?.width || 0),
    height: Number(optimizedUpload?.height || 0),
    sizeBytes: Number(blob.size || optimizedUpload?.sizeBytes || 0),
  };
}

export async function getFoodImageDownloadUrl(foodImage = null) {
  const storagePath = typeof foodImage === 'string'
    ? String(foodImage || '').trim()
    : String(foodImage?.storagePath || '').trim();
  const directUrl = typeof foodImage === 'object' ? String(foodImage?.url || foodImage?.previewUrl || '').trim() : '';

  if (directUrl) {
    return directUrl;
  }

  if (!isFoodImageStoragePath(storagePath)) {
    return '';
  }

  if (foodImageUrlCache.has(storagePath)) {
    return foodImageUrlCache.get(storagePath);
  }

  const downloadUrl = await getDownloadURL(ref(storage, storagePath));
  foodImageUrlCache.set(storagePath, downloadUrl);
  return downloadUrl;
}

export async function deleteFoodImage(foodImage = null) {
  const storagePath = typeof foodImage === 'string'
    ? String(foodImage || '').trim()
    : String(foodImage?.storagePath || '').trim();

  if (!isFoodImageStoragePath(storagePath)) {
    return false;
  }

  try {
    await deleteObject(ref(storage, storagePath));
    foodImageUrlCache.delete(storagePath);
    return true;
  } catch (error) {
    if (error?.code === 'storage/object-not-found') {
      foodImageUrlCache.delete(storagePath);
      return true;
    }
    throw error;
  }
}

function normalizeImageId(value = '') {
  return String(value || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
}
