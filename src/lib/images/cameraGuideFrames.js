const CAMERA_GUIDE_FRAME_BY_VARIANT = Object.freeze({
  meal: {
    cropAspectRatio: 16 / 10,
    widthFraction: 0.9,
    centerX: 0.5,
    centerY: 0.5,
    cssWidth: 'min(90%, 440px)',
    cssAspectRatio: '16 / 10',
    cssTop: '50%',
    cssCornerSize: '48px',
  },
  image: {
    cropAspectRatio: 16 / 10,
    widthFraction: 0.9,
    centerX: 0.5,
    centerY: 0.5,
    cssWidth: 'min(90%, 440px)',
    cssAspectRatio: '16 / 10',
    cssTop: '50%',
    cssCornerSize: '48px',
  },
  barcode: {
    cropAspectRatio: 3.3,
    widthFraction: 0.84,
    centerX: 0.5,
    centerY: 0.47,
    cssWidth: 'min(84%, 430px)',
    cssAspectRatio: '3.3 / 1',
    cssTop: '47%',
    cssCornerSize: '34px',
  },
  profile: {
    cropAspectRatio: 1,
    widthFraction: 0.76,
    centerX: 0.5,
    centerY: 0.48,
    cssWidth: 'min(76%, 320px)',
    cssAspectRatio: '1 / 1',
    cssTop: '48%',
    cssCornerSize: '0px',
  },
  medium: {
    cropAspectRatio: 1,
    widthFraction: 0.68,
    centerX: 0.5,
    centerY: 0.5,
    cssWidth: 'min(68%, 280px)',
    cssAspectRatio: '1 / 1',
    cssTop: '50%',
    cssCornerSize: '36px',
  },
});

export function normalizeCameraGuideVariant(value) {
  if (Object.prototype.hasOwnProperty.call(CAMERA_GUIDE_FRAME_BY_VARIANT, value)) {
    return value;
  }

  return 'medium';
}

export function getCameraGuideFrame(value = 'medium') {
  return CAMERA_GUIDE_FRAME_BY_VARIANT[normalizeCameraGuideVariant(value)];
}

export function calculateCameraGuideCrop({
  sourceWidth,
  sourceHeight,
  guideVariant = 'medium',
} = {}) {
  const width = Math.max(1, Math.round(Number(sourceWidth || 0)));
  const height = Math.max(1, Math.round(Number(sourceHeight || 0)));
  const guideFrame = getCameraGuideFrame(guideVariant);
  const cropAspectRatio = normalizePositiveNumber(guideFrame.cropAspectRatio, 1);
  const sourceRatio = width / height;
  let cropWidth;
  let cropHeight;

  if (sourceRatio > cropAspectRatio) {
    cropHeight = height;
    cropWidth = Math.max(1, Math.round(cropHeight * cropAspectRatio));
  } else {
    cropWidth = width;
    cropHeight = Math.max(1, Math.round(cropWidth / cropAspectRatio));
  }

  const centerX = clamp01(guideFrame.centerX);
  const centerY = clamp01(guideFrame.centerY);
  const sourceX = clampInteger(Math.round((width * centerX) - (cropWidth / 2)), 0, Math.max(0, width - cropWidth));
  const sourceY = clampInteger(Math.round((height * centerY) - (cropHeight / 2)), 0, Math.max(0, height - cropHeight));

  return {
    sourceX,
    sourceY,
    sourceWidth: cropWidth,
    sourceHeight: cropHeight,
    outputWidth: cropWidth,
    outputHeight: cropHeight,
  };
}

function clamp01(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return 0.5;
  return Math.min(1, Math.max(0, number));
}

function clampInteger(value, min, max) {
  const number = Number(value);
  if (!Number.isFinite(number)) return min;
  return Math.min(max, Math.max(min, Math.round(number)));
}

function normalizePositiveNumber(value, fallback) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : fallback;
}
