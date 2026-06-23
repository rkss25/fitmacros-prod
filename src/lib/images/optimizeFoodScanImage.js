import { optimizeImageForWeb, optimizedImageDefaults } from './optimizeImageForWeb';

export const FOOD_SCAN_IMAGE_OPTIMIZATION = {
  ...optimizedImageDefaults,
  targetBytes: 140 * 1024,
  hardMaxBytes: 250 * 1024,
  maxDimension: 1080,
  minDimension: 640,
};

const BLANK_FRAME_SAMPLE_SIZE = 32;
const MAX_VIDEO_CAPTURE_ATTEMPTS = 3;

export function optimizeFoodScanImage(file) {
  return optimizeImageForWeb(file, {
    ...FOOD_SCAN_IMAGE_OPTIMIZATION,
    invalidMessage: 'Capture a valid food photo.',
    decodeMessage: 'Unable to read this food photo.',
    optimizeMessage: 'Unable to optimize this food photo.',
  });
}

export async function captureFoodScanImageFileFromVideo(videoElement) {
  if (!videoElement?.videoWidth || !videoElement?.videoHeight) {
    throw new Error('capture_video_unavailable');
  }

  for (let attempt = 0; attempt < MAX_VIDEO_CAPTURE_ATTEMPTS; attempt += 1) {
    await waitForVideoFrame(videoElement, attempt);
    const result = await captureCanvasPhoto(videoElement);
    if (!result.blank) {
      return result.imageFile;
    }
  }

  throw new Error('capture_blank_frame');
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

async function captureCanvasPhoto(videoElement) {
  const crop = calculateCenteredSourceCrop({
    sourceWidth: videoElement.videoWidth,
    sourceHeight: videoElement.videoHeight,
  });
  const canvas = document.createElement('canvas');
  canvas.width = crop.outputWidth;
  canvas.height = crop.outputHeight;

  const context = canvas.getContext('2d', { alpha: false });
  if (!context) {
    throw new Error('capture_context_unavailable');
  }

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

  const blank = isCanvasLikelyBlank(canvas);
  const blob = await canvasToBlob(canvas, 'image/jpeg', 0.88);
  if (!blob) {
    throw new Error('capture_blob_unavailable');
  }

  return {
    blank,
    imageFile: new File([blob], `meal-scan-${Date.now()}.jpg`, {
      type: blob.type || 'image/jpeg',
    }),
  };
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

function canvasToBlob(canvas, mimeType, quality) {
  return new Promise((resolve) => {
    canvas.toBlob(resolve, mimeType, quality);
  });
}
