import { optimizeImageForWeb, optimizedImageDefaults } from './optimizeImageForWeb';

export const FOOD_SCAN_IMAGE_OPTIMIZATION = {
  ...optimizedImageDefaults,
  targetBytes: 140 * 1024,
  hardMaxBytes: 250 * 1024,
  maxDimension: 1080,
  minDimension: 640,
};

export function optimizeFoodScanImage(file) {
  return optimizeImageForWeb(file, {
    ...FOOD_SCAN_IMAGE_OPTIMIZATION,
    invalidMessage: 'Capture a valid food photo.',
    decodeMessage: 'Unable to read this food photo.',
    optimizeMessage: 'Unable to optimize this food photo.',
  });
}

export async function captureFoodScanImageFileFromVideo(videoElement, options = {}) {
  if (!videoElement?.videoWidth || !videoElement?.videoHeight) {
    throw new Error('capture_video_unavailable');
  }

  const zoomScale = normalizeCaptureZoomScale(options.zoomScale);
  const stream = options.stream || videoElement.srcObject || null;

  if (zoomScale === 1) {
    const nativePhoto = await captureNativeTrackPhoto(stream);
    if (nativePhoto) {
      return nativePhoto;
    }
  }

  await waitForVideoFrame(videoElement);

  const crop = calculateCenteredSourceCrop({
    sourceWidth: videoElement.videoWidth,
    sourceHeight: videoElement.videoHeight,
    zoomScale,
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

  const blob = await canvasToBlob(canvas, 'image/jpeg', 0.88);
  if (!blob) {
    throw new Error('capture_blob_unavailable');
  }

  return new File([blob], `meal-scan-${Date.now()}.jpg`, {
    type: blob.type || 'image/jpeg',
  });
}

export function calculateCenteredSourceCrop({ sourceWidth, sourceHeight, zoomScale = 1 }) {
  const width = Math.max(1, Math.round(Number(sourceWidth || 0)));
  const height = Math.max(1, Math.round(Number(sourceHeight || 0)));
  const scale = normalizeCaptureZoomScale(zoomScale);
  const sourceWidthForZoom = Math.max(1, Math.round(width / scale));
  const sourceHeightForZoom = Math.max(1, Math.round(height / scale));

  return {
    sourceX: Math.max(0, Math.round((width - sourceWidthForZoom) / 2)),
    sourceY: Math.max(0, Math.round((height - sourceHeightForZoom) / 2)),
    sourceWidth: Math.min(width, sourceWidthForZoom),
    sourceHeight: Math.min(height, sourceHeightForZoom),
    outputWidth: width,
    outputHeight: height,
  };
}

async function captureNativeTrackPhoto(stream) {
  const track = stream?.getVideoTracks?.()?.[0] || null;

  if (!track || typeof ImageCapture !== 'function') {
    return null;
  }

  try {
    const imageCapture = new ImageCapture(track);
    const blob = await imageCapture.takePhoto();
    if (!blob) return null;

    return new File([blob], `meal-scan-${Date.now()}.jpg`, {
      type: blob.type || 'image/jpeg',
    });
  } catch {
    return null;
  }
}

function normalizeCaptureZoomScale(value) {
  const scale = Number(value);
  if (!Number.isFinite(scale)) return 1;
  return Math.min(4, Math.max(1, scale));
}

function waitForVideoFrame(videoElement) {
  if (typeof videoElement.requestVideoFrameCallback === 'function') {
    return new Promise((resolve) => {
      videoElement.requestVideoFrameCallback(() => resolve());
    });
  }

  return new Promise((resolve) => {
    requestAnimationFrame(() => resolve());
  });
}

function canvasToBlob(canvas, mimeType, quality) {
  return new Promise((resolve) => {
    canvas.toBlob(resolve, mimeType, quality);
  });
}
