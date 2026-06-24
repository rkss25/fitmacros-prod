const assert = require('node:assert/strict');
const test = require('node:test');

const {
  buildMealImageDataUrl,
  isFoodImageStoragePathForUid,
  validateReadMealImagePayload,
  validateUploadMealImagePayload,
} = require('./mealImageHelpers');

test('validateUploadMealImagePayload accepts optimized user food images', () => {
  const base64 = Buffer.from('optimized-image').toString('base64');
  const result = validateUploadMealImagePayload({
    base64,
    contentType: 'image/webp',
    width: 640,
    height: 480,
    imageId: 'photo-1',
    purpose: 'meal_image',
    source: 'quick_add',
  }, 'user-1');

  assert.equal(result.ok, true);
  assert.equal(result.storagePath, 'meal_images/user-1/photo-1.webp');
  assert.deepEqual(result.metadata, {
    source: 'uploaded',
    storagePath: 'meal_images/user-1/photo-1.webp',
    contentType: 'image/webp',
    width: 640,
    height: 480,
    sizeBytes: Buffer.from('optimized-image').length,
  });
});

test('validateUploadMealImagePayload rejects unsupported content types and oversize payloads', () => {
  const invalidType = validateUploadMealImagePayload({
    base64: Buffer.from('raw').toString('base64'),
    contentType: 'image/png',
    width: 640,
    height: 480,
  }, 'user-1');

  assert.equal(invalidType.ok, false);
  assert.equal(invalidType.code, 'meal_image_content_type_invalid');

  const oversize = validateUploadMealImagePayload({
    base64: Buffer.alloc(20 * 1024).toString('base64'),
    contentType: 'image/jpeg',
    width: 640,
    height: 480,
  }, 'user-1', { maxBytes: 16 * 1024 });

  assert.equal(oversize.ok, false);
  assert.equal(oversize.code, 'meal_image_too_large');
});

test('validateReadMealImagePayload enforces owner path isolation', () => {
  assert.equal(isFoodImageStoragePathForUid('meal_images/user-1/photo.webp', 'user-1'), true);
  assert.equal(isFoodImageStoragePathForUid('meal_images/user-2/photo.webp', 'user-1'), false);

  const denied = validateReadMealImagePayload({ storagePath: 'meal_images/user-2/photo.webp' }, 'user-1');
  assert.equal(denied.ok, false);
  assert.equal(denied.code, 'meal_image_path_denied');
});

test('buildMealImageDataUrl creates browser-displayable image data URLs', () => {
  const dataUrl = buildMealImageDataUrl(Buffer.from('abc'), 'image/jpeg');
  assert.equal(dataUrl, `data:image/jpeg;base64,${Buffer.from('abc').toString('base64')}`);
});
