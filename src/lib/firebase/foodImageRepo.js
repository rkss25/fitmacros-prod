import { deleteObject, getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { sanitizeFoodImageForWrite } from '../../domain/foodImages';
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

  const optimizedUpload = await prepareFoodImageForUpload(optimizedImage);
  const blob = optimizedUpload?.blob;
  if (!blob) {
    throw new Error('Choose a valid food photo.');
  }

  const contentType = blob.type || optimizedUpload?.contentType || 'image/webp';
  const storagePath = getFoodImageStoragePath(uid, options.imageId, contentType);
  const storageRef = ref(storage, storagePath);
  const uploadContext = {
    storagePath,
    contentType,
    sizeBytes: Number(blob.size || optimizedUpload?.sizeBytes || 0),
    purpose: options.purpose || 'meal_image',
    source: options.source || 'meal_composer',
  };

  let uploaded = false;

  try {
    await uploadBytes(storageRef, blob, {
      contentType,
      customMetadata: {
        ownerUid: uid,
        purpose: uploadContext.purpose,
        source: uploadContext.source,
      },
    });
    uploaded = true;

    const downloadUrl = await getDownloadURL(storageRef);
    if (downloadUrl) {
      foodImageUrlCache.set(storagePath, downloadUrl);
    }
  } catch (error) {
    foodImageUrlCache.delete(storagePath);
    if (uploaded) {
      deleteObject(storageRef).catch(() => {});
    }
    throw createFoodImageSaveError('Couldn’t save food photo.', error, uploadContext);
  }

  return {
    source: 'uploaded',
    storagePath,
    contentType,
    width: Number(optimizedUpload?.width || 0),
    height: Number(optimizedUpload?.height || 0),
    sizeBytes: uploadContext.sizeBytes,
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
