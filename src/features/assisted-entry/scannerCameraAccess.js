const MOBILE_CAMERA_WIDTH = 1280;
const MOBILE_CAMERA_HEIGHT = 720;
const DESKTOP_CAMERA_WIDTH = 1280;
const DESKTOP_CAMERA_HEIGHT = 720;
const STREAM_START_RETRY_COUNT = 3;
const STREAM_START_RETRY_DELAY_MS = 180;

export async function startScannerCameraDecode({ reader, videoElement, onDecode }) {
  if (!reader || typeof reader.decodeFromStream !== 'function') {
    throw createCameraError('unsupported', 'Camera scanner is not available in this browser. Enter barcode below.');
  }

  if (!videoElement) {
    throw createCameraError('preview-missing', 'Camera preview unavailable. Enter barcode below.');
  }

  if (!navigator?.mediaDevices?.getUserMedia) {
    throw createCameraError('unsupported', 'Camera access is not supported. Enter barcode below.');
  }

  const scannerDevice = getScannerDeviceClass();
  const permissionState = await getCameraPermissionState();
  const attempts = buildCameraAttempts(scannerDevice);
  let lastError = null;

  for (const attempt of attempts) {
    let stream = null;

    try {
      stream = await navigator.mediaDevices.getUserMedia(attempt.constraints);
      validateCameraStream(stream, attempt);

      const controls = await reader.decodeFromStream(stream, videoElement, (result) => {
        onDecode?.(result);
      });

      return {
        controls,
        stream,
        scannerDevice,
        attemptName: attempt.name,
      };
    } catch (error) {
      stopMediaStream(stream);
      lastError = error;
    }
  }

  const details = getScannerCameraErrorDetails(lastError, scannerDevice, permissionState);
  throw createCameraError(details.code, details.message, lastError, details);
}

export function getScannerCameraErrorMessage(error) {
  return error?.cameraDetails?.message || error?.message || 'Camera unavailable. Enter barcode below.';
}

function buildCameraAttempts(scannerDevice) {
  if (scannerDevice === 'mobile') {
    return [
      {
        name: 'mobile-environment-exact',
        requireRearCamera: true,
        constraints: {
          audio: false,
          video: {
            facingMode: { exact: 'environment' },
            width: { ideal: MOBILE_CAMERA_WIDTH },
            height: { ideal: MOBILE_CAMERA_HEIGHT },
          },
        },
      },
      {
        name: 'mobile-environment-validated',
        requireRearCamera: true,
        constraints: {
          audio: false,
          video: {
            facingMode: 'environment',
            width: { ideal: MOBILE_CAMERA_WIDTH },
            height: { ideal: MOBILE_CAMERA_HEIGHT },
          },
        },
      },
    ];
  }

  return [
    {
      name: 'desktop-any-camera',
      requireRearCamera: false,
      constraints: {
        audio: false,
        video: true,
      },
    },
    {
      name: 'desktop-default-camera',
      requireRearCamera: false,
      constraints: {
        audio: false,
        video: {
          width: { ideal: DESKTOP_CAMERA_WIDTH },
          height: { ideal: DESKTOP_CAMERA_HEIGHT },
        },
      },
    },
  ];
}



export async function startScannerCameraStream({ videoElement, maxRetries = STREAM_START_RETRY_COUNT } = {}) {
  if (!videoElement) {
    throw createCameraError('preview-missing', 'Camera preview unavailable.');
  }

  if (!navigator?.mediaDevices?.getUserMedia) {
    throw createCameraError('unsupported', 'Camera access is not supported.');
  }

  const scannerDevice = getScannerDeviceClass();
  const permissionState = await getCameraPermissionState();
  const attempts = buildCameraAttempts(scannerDevice);
  const retryCount = Math.max(1, Math.round(Number(maxRetries || STREAM_START_RETRY_COUNT)));
  let lastError = null;

  for (let retryIndex = 0; retryIndex < retryCount; retryIndex += 1) {
    for (const attempt of attempts) {
      let stream = null;

      try {
        stream = await navigator.mediaDevices.getUserMedia(attempt.constraints);
        validateCameraStream(stream, attempt);
        videoElement.srcObject = stream;
        await videoElement.play?.();

        return {
          stream,
          scannerDevice,
          attemptName: attempt.name,
          retryIndex,
          stop: () => {
            stopMediaStream(stream);
            if (videoElement.srcObject === stream) {
              videoElement.srcObject = null;
            }
          },
        };
      } catch (error) {
        if (videoElement.srcObject === stream) {
          videoElement.srcObject = null;
        }
        stopMediaStream(stream);
        lastError = error;
      }
    }

    if (retryIndex < retryCount - 1) {
      await waitForCameraRetry(retryIndex);
    }
  }

  const details = getScannerCameraErrorDetails(lastError, scannerDevice, permissionState);
  throw createCameraError(details.code, details.message, lastError, details);
}

export function getScannerCameraZoomCapabilities(stream) {
  const track = getPrimaryVideoTrack(stream);
  const capabilities = track?.getCapabilities?.() || {};
  const settings = track?.getSettings?.() || {};
  const zoom = capabilities.zoom;

  if (!zoom || typeof zoom !== 'object') {
    return {
      supported: false,
      min: 1,
      max: 4,
      step: 0.1,
      current: 1,
    };
  }

  const min = normalizeZoomNumber(zoom.min, 1);
  const max = Math.max(min, normalizeZoomNumber(zoom.max, min));
  const step = normalizeZoomNumber(zoom.step, 0.1);
  const current = clampZoomValue(normalizeZoomNumber(settings.zoom, min), min, max);

  return {
    supported: true,
    min,
    max,
    step,
    current,
  };
}


export function getScannerCameraFocusCapabilities(stream) {
  const track = getPrimaryVideoTrack(stream);
  const capabilities = track?.getCapabilities?.() || {};
  const focusModes = Array.isArray(capabilities.focusMode) ? capabilities.focusMode : [];
  const supportsFocusMode = focusModes.includes('single-shot') || focusModes.includes('continuous');
  const supportsPointsOfInterest = Boolean(capabilities.pointsOfInterest || capabilities.pointsOfInterest === true);

  return {
    supported: Boolean(track?.applyConstraints && (supportsFocusMode || supportsPointsOfInterest)),
    focusModes,
    supportsPointsOfInterest,
  };
}

export async function applyScannerCameraFocusPoint(stream, point = {}) {
  const track = getPrimaryVideoTrack(stream);
  if (!track?.applyConstraints) {
    return false;
  }

  const capabilities = getScannerCameraFocusCapabilities(stream);
  if (!capabilities.supported) {
    return false;
  }

  const x = clampUnitInterval(point.x, 0.5);
  const y = clampUnitInterval(point.y, 0.5);
  const preferredFocusMode = capabilities.focusModes.includes('single-shot')
    ? 'single-shot'
    : capabilities.focusModes.includes('continuous')
      ? 'continuous'
      : '';
  const focusPoint = { x, y };
  const advanced = [];

  if (preferredFocusMode && capabilities.supportsPointsOfInterest) {
    advanced.push({ focusMode: preferredFocusMode, pointsOfInterest: [focusPoint] });
  }

  if (capabilities.supportsPointsOfInterest) {
    advanced.push({ pointsOfInterest: [focusPoint] });
  }

  if (preferredFocusMode) {
    advanced.push({ focusMode: preferredFocusMode });
  }

  for (const constraint of advanced) {
    try {
      await track.applyConstraints({ advanced: [constraint] });
      return true;
    } catch {
      // Try the next supported focus shape. Browser camera focus support is inconsistent.
    }
  }

  return false;
}

export async function applyScannerCameraZoom(stream, value) {
  const track = getPrimaryVideoTrack(stream);
  if (!track?.applyConstraints) {
    return false;
  }

  const capabilities = getScannerCameraZoomCapabilities(stream);
  if (!capabilities.supported) {
    return false;
  }

  const zoom = clampZoomValue(value, capabilities.min, capabilities.max);

  try {
    await track.applyConstraints({ advanced: [{ zoom }] });
    return true;
  } catch {
    return false;
  }
}

function getPrimaryVideoTrack(stream) {
  return stream?.getVideoTracks?.()?.[0] || null;
}

function normalizeZoomNumber(value, fallback) {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

function clampZoomValue(value, min, max) {
  const number = normalizeZoomNumber(value, min);
  return Math.min(max, Math.max(min, number));
}

function clampUnitInterval(value, fallback) {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(1, Math.max(0, number));
}



function waitForCameraRetry(retryIndex = 0) {
  if (typeof window === 'undefined') {
    return Promise.resolve();
  }

  const delayMs = STREAM_START_RETRY_DELAY_MS * (retryIndex + 1);
  return new Promise((resolve) => {
    window.setTimeout(resolve, delayMs);
  });
}

export async function getCameraPermissionState() {
  if (!navigator?.permissions?.query) {
    return 'unsupported';
  }

  try {
    const permission = await navigator.permissions.query({ name: 'camera' });
    return permission?.state || 'unknown';
  } catch {
    return 'unsupported';
  }
}

function validateCameraStream(stream, attempt) {
  if (!attempt.requireRearCamera) {
    return;
  }

  if (isClearlyFrontFacingStream(stream)) {
    throw createCameraError('front-camera-rejected', 'Rear camera unavailable. Enter barcode below.');
  }
}

function isClearlyFrontFacingStream(stream) {
  const tracks = stream?.getVideoTracks?.() || [];

  return tracks.some((track) => {
    const settings = track.getSettings?.() || {};
    const facingMode = String(settings.facingMode || '').toLowerCase();

    if (facingMode === 'user' || facingMode === 'left' || facingMode === 'right') {
      return true;
    }

    const label = String(track.label || '').toLowerCase();
    return /front|user|selfie|facetime/.test(label) && !/back|rear|environment/.test(label);
  });
}

function stopMediaStream(stream) {
  stream?.getTracks?.().forEach((track) => {
    track.stop?.();
  });
}

export function getScannerDeviceClass() {
  if (typeof navigator === 'undefined') {
    return 'desktop';
  }

  const userAgent = navigator.userAgent || '';
  const platform = navigator.platform || '';
  const maxTouchPoints = Number(navigator.maxTouchPoints || 0);
  const isIosPhoneOrTablet = /iPhone|iPad|iPod/i.test(userAgent)
    || (platform === 'MacIntel' && maxTouchPoints > 1);
  const isAndroidPhoneOrTablet = /Android/i.test(userAgent);

  if (isIosPhoneOrTablet || isAndroidPhoneOrTablet) {
    return 'mobile';
  }

  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
    const compactViewport = Math.min(window.innerWidth || 0, window.innerHeight || 0) <= 900;

    if (coarsePointer && maxTouchPoints > 1 && compactViewport) {
      return 'mobile';
    }
  }

  return 'desktop';
}

function getScannerCameraErrorDetails(error, scannerDevice, permissionState = 'unknown') {
  const errorName = error?.name || error?.code || '';

  if (error?.cameraDetails) {
    return error.cameraDetails;
  }

  if (errorName === 'front-camera-rejected') {
    return {
      code: 'front-camera-rejected',
      message: 'Rear camera unavailable. Enter barcode below.',
    };
  }

  if (errorName === 'NotAllowedError' || errorName === 'SecurityError' || errorName === 'PermissionDeniedError') {
    if (permissionState === 'denied') {
      return {
        code: 'permission-blocked',
        message: 'Camera access is blocked. Allow camera access or enter barcode below.',
        permissionState,
      };
    }

    if (permissionState === 'granted') {
      return {
        code: 'permission-granted-start-failed',
        message: 'Camera is allowed but did not start. Enter barcode below.',
        permissionState,
      };
    }

    return {
      code: 'permission-request-failed',
      message: 'Camera did not start. Enter barcode below.',
      permissionState,
    };
  }

  if (errorName === 'NotFoundError' || errorName === 'DevicesNotFoundError') {
    return {
      code: 'not-found',
      message: scannerDevice === 'mobile'
        ? 'Rear camera unavailable. Enter barcode below.'
        : 'No camera found. Enter barcode below.',
    };
  }

  if (errorName === 'NotReadableError' || errorName === 'TrackStartError') {
    return {
      code: 'not-readable',
      message: 'Camera is in use by another app. Enter barcode below.',
    };
  }

  if (errorName === 'OverconstrainedError' || errorName === 'ConstraintNotSatisfiedError') {
    return {
      code: 'constraints-failed',
      message: scannerDevice === 'mobile'
        ? 'Rear camera unavailable. Enter barcode below.'
        : 'Camera could not start. Enter barcode below.',
    };
  }

  if (errorName === 'NotSupportedError') {
    return {
      code: 'unsupported',
      message: 'Camera access is not supported. Enter barcode below.',
    };
  }

  return {
    code: 'unavailable',
    message: 'Camera unavailable. Enter barcode below.',
  };
}

function createCameraError(code, message, cause = null, details = null) {
  const error = new Error(message);
  error.name = code;
  error.cause = cause;
  error.cameraDetails = details || { code, message };
  return error;
}
