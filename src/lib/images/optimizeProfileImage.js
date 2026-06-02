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
  const focusX = clampPercent(options.focusX ?? 50);
  const focusY = clampPercent(options.focusY ?? 50);

  const bitmap = await createImageBitmap(file);
  const sourceSize = Math.min(bitmap.width, bitmap.height);
  const sourceX = resolveFocusedCropStart(bitmap.width, sourceSize, focusX);
  const sourceY = resolveFocusedCropStart(bitmap.height, sourceSize, focusY);
  const size = Math.max(1, Math.round(Math.min(maxSize, sourceSize)));

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;

  const context = canvas.getContext('2d', { alpha: false });
  if (!context) {
    throw new Error('Unable to prepare this profile photo.');
  }

  context.drawImage(
    bitmap,
    sourceX,
    sourceY,
    sourceSize,
    sourceSize,
    0,
    0,
    size,
    size
  );
  bitmap.close?.();

  const blob = await new Promise((resolve) => {
    canvas.toBlob(resolve, mimeType, quality);
  });

  if (!blob) {
    throw new Error('Unable to optimize this profile photo.');
  }

  return blob;
}

function clampPercent(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return 50;
  return Math.min(100, Math.max(0, number));
}

function resolveFocusedCropStart(sourceLength, cropLength, focusPercent) {
  const spare = Math.max(0, sourceLength - cropLength);
  return Math.round(spare * (focusPercent / 100));
}
