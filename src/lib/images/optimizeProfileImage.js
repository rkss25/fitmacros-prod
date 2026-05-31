const DEFAULT_MAX_SIZE_PX = 720;
const DEFAULT_QUALITY = 0.82;
const DEFAULT_MIME_TYPE = 'image/webp';

export async function optimizeProfileImage(file, options = {}) {
  if (!file || !(file instanceof Blob)) {
    throw new Error('Select a valid profile photo.');
  }

  const maxSize = Number(options.maxSize || DEFAULT_MAX_SIZE_PX);
  const quality = Number(options.quality || DEFAULT_QUALITY);
  const mimeType = options.mimeType || DEFAULT_MIME_TYPE;

  const bitmap = await createImageBitmap(file);
  const ratio = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * ratio));
  const height = Math.max(1, Math.round(bitmap.height * ratio));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext('2d', { alpha: false });
  if (!context) {
    throw new Error('Unable to prepare this profile photo.');
  }

  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close?.();

  const blob = await new Promise((resolve) => {
    canvas.toBlob(resolve, mimeType, quality);
  });

  if (!blob) {
    throw new Error('Unable to optimize this profile photo.');
  }

  return blob;
}
