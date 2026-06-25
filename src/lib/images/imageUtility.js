import { calculateCameraGuideCrop } from './cameraGuideFrames';

const DEFAULT_TARGET_BYTES = 140 * 1024;
const DEFAULT_HARD_MAX_BYTES = 240 * 1024;
const DEFAULT_MAX_DIMENSION = 1080;
const DEFAULT_MIN_DIMENSION = 480;
const DEFAULT_QUALITY_STEPS = [0.86, 0.82, 0.78, 0.74, 0.7, 0.66, 0.62, 0.58, 0.54, 0.5, 0.46, 0.42];
const SQUARE_CROP_ASPECT_RATIO = 1;
const FOOD_HERO_CROP_ASPECT_RATIO = 16 / 10;
const WEBP_MIME_TYPE = 'image/webp';
const JPEG_MIME_TYPE = 'image/jpeg';
const BLANK_FRAME_SAMPLE_SIZE = 32;
const MAX_VIDEO_CAPTURE_ATTEMPTS = 3;


const FOOD_IMAGE_DISPLAY_FRAME_BY_VARIANT = {
  thumbnail: {
    aspectRatio: '1 / 1',
    objectPosition: '50% 50%',
  },
  composerPreview: {
    aspectRatio: '1 / 1',
    objectPosition: '50% 50%',
  },
  hero: {
    aspectRatio: '16 / 10',
    objectPosition: '50% 50%',
  },
};

export function getFoodImageDisplayFrame(variant = 'thumbnail') {
  const key = String(variant || '').trim();
  return FOOD_IMAGE_DISPLAY_FRAME_BY_VARIANT[key] || FOOD_IMAGE_DISPLAY_FRAME_BY_VARIANT.thumbnail;
}

export const optimizedImageDefaults = {
  targetBytes: DEFAULT_TARGET_BYTES,
  hardMaxBytes: DEFAULT_HARD_MAX_BYTES,
  maxDimension: DEFAULT_MAX_DIMENSION,
  minDimension: DEFAULT_MIN_DIMENSION,
  preferredMimeType: WEBP_MIME_TYPE,
  fallbackMimeType: JPEG_MIME_TYPE,
};

export const FOOD_IMAGE_OPTIMIZATION = {
  ...optimizedImageDefaults,
  targetBytes: 42 * 1024,
  hardMaxBytes: 88 * 1024,
  maxDimension: 560,
  minDimension: 320,
  cropAspectRatio: FOOD_HERO_CROP_ASPECT_RATIO,
};

export const FOOD_IMAGE_THUMBNAIL_OPTIMIZATION = {
  ...optimizedImageDefaults,
  targetBytes: 12 * 1024,
  hardMaxBytes: 28 * 1024,
  maxDimension: 160,
  minDimension: 128,
  cropAspectRatio: SQUARE_CROP_ASPECT_RATIO,
};

export const FOOD_SCAN_IMAGE_OPTIMIZATION = {
  ...optimizedImageDefaults,
  targetBytes: 140 * 1024,
  hardMaxBytes: 240 * 1024,
  maxDimension: 1080,
  minDimension: 480,
};

const PROFILE_IMAGE_MAX_DIMENSION = 900;
const PROFILE_IMAGE_TARGET_BYTES = 120 * 1024;
const PROFILE_IMAGE_HARD_MAX_BYTES = 240 * 1024;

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
    ? options.qualitySteps.map((quality) => clampNumber(quality, 0.36, 0.92))
    : DEFAULT_QUALITY_STEPS;
  const cropAspectRatio = normalizePositiveNumber(options.cropAspectRatio, 0);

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

  const outputMimeType = await resolveBestOutputMimeType(
    canvas,
    options.preferredMimeType || WEBP_MIME_TYPE,
    options.fallbackMimeType || JPEG_MIME_TYPE,
  );
  const sourceCrop = cropAspectRatio > 0
    ? calculateCenteredAspectCrop({
      sourceWidth: source.width,
      sourceHeight: source.height,
      aspectRatio: cropAspectRatio,
    })
    : {
      sourceX: 0,
      sourceY: 0,
      sourceWidth: source.width,
      sourceHeight: source.height,
      outputWidth: source.width,
      outputHeight: source.height,
    };
  const dimensionsToTry = buildDimensionSteps({
    sourceWidth: sourceCrop.outputWidth,
    sourceHeight: sourceCrop.outputHeight,
    maxDimension,
    minDimension,
  });

  let bestResult = null;

  for (const dimensions of dimensionsToTry) {
    canvas.width = dimensions.width;
    canvas.height = dimensions.height;
    context.clearRect(0, 0, dimensions.width, dimensions.height);
    context.drawImage(
      source.image,
      sourceCrop.sourceX,
      sourceCrop.sourceY,
      sourceCrop.sourceWidth,
      sourceCrop.sourceHeight,
      0,
      0,
      dimensions.width,
      dimensions.height,
    );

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

export async function optimizeFoodImage(file) {
  return optimizeImageForWeb(file, {
    ...FOOD_IMAGE_OPTIMIZATION,
    invalidMessage: 'Choose a valid food photo.',
    decodeMessage: 'Unable to read this food photo.',
    optimizeMessage: 'Unable to optimize this food photo.',
  });
}

export async function optimizeFoodImageThumbnail(file) {
  return optimizeImageForWeb(file, {
    ...FOOD_IMAGE_THUMBNAIL_OPTIMIZATION,
    invalidMessage: 'Choose a valid food photo.',
    decodeMessage: 'Unable to read this food photo.',
    optimizeMessage: 'Unable to optimize this food photo thumbnail.',
  });
}

export async function prepareFoodImageForUpload(imageInput) {
  if (isOptimizedFoodImageReady(imageInput)) {
    return imageInput;
  }

  const sourceBlob = imageInput?.blob || imageInput;
  return optimizeFoodImage(sourceBlob);
}

export async function prepareFoodImageVariantsForUpload(imageInput) {
  const sourceBlob = imageInput?.originalBlob || imageInput?.sourceBlob || imageInput?.blob || imageInput;
  const display = isOptimizedFoodImageReady(imageInput)
    ? imageInput
    : await optimizeFoodImage(sourceBlob);
  const thumbnailSource = sourceBlob || display?.blob;
  const thumbnail = await optimizeFoodImageThumbnail(thumbnailSource);

  return {
    display,
    thumbnail,
  };
}

export function optimizeFoodScanImage(file) {
  return optimizeImageForWeb(file, {
    ...FOOD_SCAN_IMAGE_OPTIMIZATION,
    invalidMessage: 'Capture a valid food photo.',
    decodeMessage: 'Unable to read this food photo.',
    optimizeMessage: 'Unable to optimize this food photo.',
  });
}

export async function optimizeProfileImage(file, options = {}) {
  const optimized = await optimizeImageForWeb(file, {
    maxDimension: Number(options.maxDimension || options.maxSize || PROFILE_IMAGE_MAX_DIMENSION),
    targetBytes: Number(options.targetBytes || PROFILE_IMAGE_TARGET_BYTES),
    hardMaxBytes: Number(options.hardMaxBytes || PROFILE_IMAGE_HARD_MAX_BYTES),
    invalidMessage: 'Select a valid profile photo.',
    decodeMessage: 'Unable to read this profile photo.',
    optimizeMessage: 'Unable to optimize this profile photo.',
  });

  return optimized.blob;
}

export async function optimizeProfileImageForWeb(file, options = {}) {
  return optimizeProfileImage(file, options);
}

export async function captureFoodImageFileFromVideo(videoElement) {
  return captureImageFileFromVideo(videoElement, {
    filenamePrefix: 'meal-image',
    unavailableMessage: 'Camera is not ready yet.',
    blankFrameMessage: 'Camera captured a blank image. Refresh camera and try again.',
    autoRotateLandscapeToPortrait: true,
    guideVariant: 'meal',
  });
}

export async function captureFoodScanImageFileFromVideo(videoElement) {
  return captureImageFileFromVideo(videoElement, {
    filenamePrefix: 'meal-scan',
    unavailableMessage: 'capture_video_unavailable',
    blankFrameMessage: 'capture_blank_frame',
    autoRotateLandscapeToPortrait: true,
    guideVariant: 'meal',
  });
}

export async function captureImageFileFromVideo(videoElement, options = {}) {
  const unavailableMessage = options.unavailableMessage || 'Camera is not ready yet.';
  if (!videoElement?.videoWidth || !videoElement?.videoHeight) {
    throw new Error(unavailableMessage);
  }

  const attempts = normalizePositiveInteger(options.attempts, MAX_VIDEO_CAPTURE_ATTEMPTS);
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    await waitForVideoFrame(videoElement, attempt);
    const result = await captureCanvasPhoto(videoElement, options);
    if (!result.blank) {
      return result.imageFile;
    }
  }

  throw new Error(options.blankFrameMessage || 'Camera captured a blank image. Refresh camera and try again.');
}

export function calculateCenteredSourceCrop({ sourceWidth, sourceHeight }) {
  const width = Math.max(1, Math.round(Number(sourceWidth || 0)));
  const height = Math.max(1, Math.round(Number(sourceHeight || 0)));

  return {
    sourceX: 0,
    sourceY: 0,
    sourceWidth: width,
    sourceHeight: height,
    outputWidth: width,
    outputHeight: height,
  };
}

export function getAutoPortraitCanvasDimensions({ sourceWidth, sourceHeight, autoRotateLandscapeToPortrait = false }) {
  const width = Math.max(1, Math.round(Number(sourceWidth || 0)));
  const height = Math.max(1, Math.round(Number(sourceHeight || 0)));
  const shouldRotate = Boolean(autoRotateLandscapeToPortrait && width > height);

  return {
    width: shouldRotate ? height : width,
    height: shouldRotate ? width : height,
    rotateClockwise: shouldRotate,
  };
}

export function calculateCenteredAspectCrop({ sourceWidth, sourceHeight, aspectRatio = SQUARE_CROP_ASPECT_RATIO }) {
  const width = Math.max(1, Math.round(Number(sourceWidth || 0)));
  const height = Math.max(1, Math.round(Number(sourceHeight || 0)));
  const ratio = normalizePositiveNumber(aspectRatio, SQUARE_CROP_ASPECT_RATIO);
  const sourceRatio = width / height;

  if (Math.abs(sourceRatio - ratio) < 0.001) {
    return {
      sourceX: 0,
      sourceY: 0,
      sourceWidth: width,
      sourceHeight: height,
      outputWidth: width,
      outputHeight: height,
    };
  }

  if (sourceRatio > ratio) {
    const cropWidth = Math.max(1, Math.round(height * ratio));
    const sourceX = Math.max(0, Math.round((width - cropWidth) / 2));
    return {
      sourceX,
      sourceY: 0,
      sourceWidth: cropWidth,
      sourceHeight: height,
      outputWidth: cropWidth,
      outputHeight: height,
    };
  }

  const cropHeight = Math.max(1, Math.round(width / ratio));
  const sourceY = Math.max(0, Math.round((height - cropHeight) / 2));
  return {
    sourceX: 0,
    sourceY,
    sourceWidth: width,
    sourceHeight: cropHeight,
    outputWidth: width,
    outputHeight: cropHeight,
  };
}

export function isCanvasLikelyBlank(canvas) {
  const width = Math.max(1, Math.min(BLANK_FRAME_SAMPLE_SIZE, canvas.width || 1));
  const height = Math.max(1, Math.min(BLANK_FRAME_SAMPLE_SIZE, canvas.height || 1));
  const sampleCanvas = document.createElement('canvas');
  sampleCanvas.width = width;
  sampleCanvas.height = height;
  const context = sampleCanvas.getContext('2d', { willReadFrequently: true });
  if (!context) return false;

  context.drawImage(canvas, 0, 0, width, height);

  let pixels;
  try {
    pixels = context.getImageData(0, 0, width, height).data;
  } catch {
    return false;
  }

  let darkPixels = 0;
  let transparentPixels = 0;
  const pixelCount = width * height;

  for (let index = 0; index < pixels.length; index += 4) {
    const red = pixels[index];
    const green = pixels[index + 1];
    const blue = pixels[index + 2];
    const alpha = pixels[index + 3];
    const luminance = (red * 0.2126) + (green * 0.7152) + (blue * 0.0722);

    if (alpha <= 2) transparentPixels += 1;
    if (luminance <= 4) darkPixels += 1;
  }

  return (darkPixels + transparentPixels) / pixelCount >= 0.985;
}

export async function blobToObjectUrl(blob) {
  if (!blob) return '';
  return URL.createObjectURL(blob);
}

function isOptimizedFoodImageReady(value) {
  if (!value?.blob || !(value.blob instanceof Blob)) {
    return false;
  }

  const contentType = value.blob.type || value.contentType || '';
  const sizeBytes = Number(value.blob.size || value.sizeBytes || 0);
  const width = Number(value.width || 0);
  const height = Number(value.height || 0);

  return (
    ['image/webp', 'image/jpeg'].includes(contentType) &&
    sizeBytes > 0 &&
    sizeBytes <= FOOD_IMAGE_OPTIMIZATION.hardMaxBytes &&
    width > 0 &&
    height > 0
  );
}

async function captureCanvasPhoto(videoElement, options = {}) {
  const crop = options.guideVariant
    ? calculateCameraGuideCrop({
      sourceWidth: videoElement.videoWidth,
      sourceHeight: videoElement.videoHeight,
      guideVariant: options.guideVariant,
    })
    : calculateCenteredSourceCrop({
      sourceWidth: videoElement.videoWidth,
      sourceHeight: videoElement.videoHeight,
    });
  const canvasDimensions = getAutoPortraitCanvasDimensions({
    sourceWidth: crop.outputWidth,
    sourceHeight: crop.outputHeight,
    autoRotateLandscapeToPortrait: options.autoRotateLandscapeToPortrait,
  });
  const canvas = document.createElement('canvas');
  canvas.width = canvasDimensions.width;
  canvas.height = canvasDimensions.height;

  const context = canvas.getContext('2d', { alpha: false });
  if (!context) {
    throw new Error(options.contextMessage || 'Unable to capture this photo.');
  }

  if (canvasDimensions.rotateClockwise) {
    context.save();
    context.translate(canvas.width / 2, canvas.height / 2);
    context.rotate(Math.PI / 2);
    context.drawImage(
      videoElement,
      crop.sourceX,
      crop.sourceY,
      crop.sourceWidth,
      crop.sourceHeight,
      -crop.outputWidth / 2,
      -crop.outputHeight / 2,
      crop.outputWidth,
      crop.outputHeight,
    );
    context.restore();
  } else {
    context.drawImage(
      videoElement,
      crop.sourceX,
      crop.sourceY,
      crop.sourceWidth,
      crop.sourceHeight,
      0,
      0,
      crop.outputWidth,
      crop.outputHeight,
    );
  }

  const blank = isCanvasLikelyBlank(canvas);
  const blob = await canvasToBlob(canvas, options.mimeType || JPEG_MIME_TYPE, options.quality || 0.88);
  if (!blob) {
    throw new Error(options.blobMessage || 'Unable to capture this photo.');
  }

  const filenamePrefix = options.filenamePrefix || 'camera-photo';
  const extension = blob.type === WEBP_MIME_TYPE ? 'webp' : 'jpg';

  return {
    blank,
    imageFile: new File([blob], `${filenamePrefix}-${Date.now()}.${extension}`, {
      type: blob.type || options.mimeType || JPEG_MIME_TYPE,
    }),
  };
}

function normalizePositiveInteger(value, fallback) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? Math.round(number) : fallback;
}

function normalizePositiveNumber(value, fallback) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : fallback;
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

function waitForVideoFrame(videoElement, attempt = 0) {
  if (typeof videoElement.requestVideoFrameCallback === 'function') {
    return new Promise((resolve) => {
      videoElement.requestVideoFrameCallback(() => resolve());
    });
  }

  return new Promise((resolve) => {
    window.setTimeout(() => {
      requestAnimationFrame(() => resolve());
    }, attempt * 90);
  });
}
