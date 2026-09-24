import { sanitizeFoodImageForWrite } from '../../domain/foodImages';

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

