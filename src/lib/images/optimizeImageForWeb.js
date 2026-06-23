const DEFAULT_TARGET_BYTES = 140 * 1024;
const DEFAULT_HARD_MAX_BYTES = 250 * 1024;
const DEFAULT_MAX_DIMENSION = 1080;
const DEFAULT_MIN_DIMENSION = 480;
const DEFAULT_QUALITY_STEPS = [0.86, 0.82, 0.78, 0.74, 0.7, 0.66, 0.62, 0.58, 0.54, 0.5];
const WEBP_MIME_TYPE = 'image/webp';
const JPEG_MIME_TYPE = 'image/jpeg';

export const optimizedImageDefaults = {
  targetBytes: DEFAULT_TARGET_BYTES,
  hardMaxBytes: DEFAULT_HARD_MAX_BYTES,
  maxDimension: DEFAULT_MAX_DIMENSION,
  minDimension: DEFAULT_MIN_DIMENSION,
  preferredMimeType: WEBP_MIME_TYPE,
  fallbackMimeType: JPEG_MIME_TYPE,
};

export function isSupportedImageFile(file) {
  return Boolean(file && file instanceof Blob && String(file.type || '').startsWith('image/'));
}

export async function optimizeImageForWeb(file, options = {}) {
  if (!isSupportedImageFile(file)) {
    throw new Error(options.invalidMessage || 'Choose a valid image.');
  }

  const targetBytes = normalizePositiveInteger(options.targetBytes, DEFAULT_TARGET_BYTES);
  const hardMaxBytes = normalizePositiveInteger(options.hardMaxBytes, DEFAULT_HARD_MAX_BYTES);
  const maxDimension = normalizePositiveInteger(options.maxDimension, DEFAULT_MAX_DIMENSION);
  const minDimension = normalizePositiveInteger(options.minDimension, DEFAULT_MIN_DIMENSION);
  const qualitySteps = Array.isArray(options.qualitySteps) && options.qualitySteps.length
    ? options.qualitySteps.map((quality) => clampNumber(quality, 0.45, 0.92))
    : DEFAULT_QUALITY_STEPS;

  let source;
  try {
    source = await decodeImageSource(file);
  } catch {
    throw new Error(options.decodeMessage || 'Unable to read this image.');
  }

  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d', { alpha: false });

  if (!context) {
    closeDecodedSource(source);
    throw new Error(options.optimizeMessage || 'Unable to optimize this image.');
  }

  const outputMimeType = await resolveBestOutputMimeType(canvas, options.preferredMimeType || WEBP_MIME_TYPE, options.fallbackMimeType || JPEG_MIME_TYPE);
  const dimensionsToTry = buildDimensionSteps({
    sourceWidth: source.width,
    sourceHeight: source.height,
    maxDimension,
    minDimension,
  });

  let bestResult = null;

  for (const dimensions of dimensionsToTry) {
    canvas.width = dimensions.width;
    canvas.height = dimensions.height;
    context.clearRect(0, 0, dimensions.width, dimensions.height);
    context.drawImage(source.image, 0, 0, dimensions.width, dimensions.height);

    for (const quality of qualitySteps) {
      const blob = await canvasToBlob(canvas, outputMimeType, quality);
      if (!blob) continue;

      const result = {
        blob,
        width: dimensions.width,
        height: dimensions.height,
        contentType: blob.type || outputMimeType,
        sizeBytes: blob.size,
      };

      if (!bestResult || result.sizeBytes < bestResult.sizeBytes) {
        bestResult = result;
      }

      if (result.sizeBytes <= targetBytes) {
        closeDecodedSource(source);
        return result;
      }

      if (result.sizeBytes <= hardMaxBytes && quality <= 0.74) {
        closeDecodedSource(source);
        return result;
      }
    }
  }

  closeDecodedSource(source);

  if (bestResult && bestResult.sizeBytes <= hardMaxBytes) {
    return bestResult;
  }

  throw new Error(options.optimizeMessage || 'Unable to optimize this image.');
}

export async function blobToObjectUrl(blob) {
  if (!blob) return '';
  return URL.createObjectURL(blob);
}

function normalizePositiveInteger(value, fallback) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? Math.round(number) : fallback;
}

function clampNumber(value, min, max) {
  const number = Number(value);
  if (!Number.isFinite(number)) return min;
  return Math.min(max, Math.max(min, number));
}

async function decodeImageSource(file) {
  if (typeof createImageBitmap === 'function') {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
    return {
      image: bitmap,
      width: bitmap.width,
      height: bitmap.height,
      close: () => bitmap.close?.(),
    };
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const image = await loadImageElement(objectUrl);
    return {
      image,
      width: image.naturalWidth || image.width,
      height: image.naturalHeight || image.height,
      close: () => URL.revokeObjectURL(objectUrl),
    };
  } catch (error) {
    URL.revokeObjectURL(objectUrl);
    throw error;
  }
}

function closeDecodedSource(source) {
  source?.close?.();
}

function loadImageElement(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.decoding = 'async';
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('image_decode_failed'));
    image.src = src;
  });
}

async function resolveBestOutputMimeType(canvas, preferredMimeType, fallbackMimeType) {
  const preferred = preferredMimeType || WEBP_MIME_TYPE;
  const fallback = fallbackMimeType || JPEG_MIME_TYPE;

  if (preferred === fallback) {
    return preferred;
  }

  const previousWidth = canvas.width;
  const previousHeight = canvas.height;
  canvas.width = 1;
  canvas.height = 1;
  const blob = await canvasToBlob(canvas, preferred, 0.8);
  canvas.width = previousWidth;
  canvas.height = previousHeight;

  return blob?.type === preferred ? preferred : fallback;
}

function canvasToBlob(canvas, mimeType, quality) {
  return new Promise((resolve) => {
    canvas.toBlob(resolve, mimeType, quality);
  });
}

function buildDimensionSteps({ sourceWidth, sourceHeight, maxDimension, minDimension }) {
  const sourceMax = Math.max(sourceWidth, sourceHeight);
  const firstMaxDimension = Math.min(maxDimension, sourceMax);
  const steps = [];
  let currentMax = Math.max(minDimension, firstMaxDimension);

  while (currentMax >= minDimension) {
    const scale = sourceMax > 0 ? Math.min(1, currentMax / sourceMax) : 1;
    const width = Math.max(1, Math.round(sourceWidth * scale));
    const height = Math.max(1, Math.round(sourceHeight * scale));

    if (!steps.some((step) => step.width === width && step.height === height)) {
      steps.push({ width, height });
    }

    currentMax = Math.floor(currentMax * 0.85);
  }

  if (!steps.length) {
    steps.push({ width: Math.max(1, sourceWidth), height: Math.max(1, sourceHeight) });
  }

  return steps;
}
