const DEFAULT_CAMERA_WIDTH = 1280;
const DEFAULT_CAMERA_HEIGHT = 960;

export const CAMERA_FACING_MODES = Object.freeze({
  environment: 'environment',
  user: 'user',
});

export function normalizeCameraFacingMode(value, fallback = CAMERA_FACING_MODES.environment) {
  return value === CAMERA_FACING_MODES.user ? CAMERA_FACING_MODES.user : fallback;
}

export function getOppositeCameraFacingMode(value) {
  return normalizeCameraFacingMode(value) === CAMERA_FACING_MODES.user
    ? CAMERA_FACING_MODES.environment
    : CAMERA_FACING_MODES.user;
}

export function buildCameraVideoConstraints({
  facingMode = CAMERA_FACING_MODES.environment,
  width = DEFAULT_CAMERA_WIDTH,
  height = DEFAULT_CAMERA_HEIGHT,
  exactFacingMode = false,
} = {}) {
  const normalizedFacingMode = normalizeCameraFacingMode(facingMode);
  const facingModeConstraint = exactFacingMode
    ? { exact: normalizedFacingMode }
    : { ideal: normalizedFacingMode };

  return {
    audio: false,
    video: {
      facingMode: facingModeConstraint,
      width: { ideal: width },
      height: { ideal: height },
    },
  };
}

export function getPrimaryCameraTrack(stream) {
  return stream?.getVideoTracks?.()?.[0] || null;
}

export function normalizeCameraZoomValue(value, capabilities = null) {
  const supported = Boolean(capabilities?.supported);
  const min = supported && Number.isFinite(Number(capabilities?.min)) ? Number(capabilities.min) : 1;
  const max = supported && Number.isFinite(Number(capabilities?.max)) ? Number(capabilities.max) : 1;
  const safeMax = Math.max(min, max);
  const zoom = Number(value);
  if (!Number.isFinite(zoom)) return min;
  return Math.min(safeMax, Math.max(min, zoom));
}

export function buildCameraZoomPresets(capabilities, currentZoom = 1) {
  if (!capabilities?.supported) {
    return [{ label: '1x', value: 1, active: true }];
  }

  const min = Number(capabilities.min);
  const max = Number(capabilities.max);
  if (!Number.isFinite(min) || !Number.isFinite(max) || max < min) {
    return [{ label: '1x', value: 1, active: true }];
  }

  const reportedFactors = Array.isArray(capabilities.quickZoomFactors)
    ? capabilities.quickZoomFactors
        .map((value) => Number(value))
        .filter((value) => Number.isFinite(value))
    : [];
  const candidateFactors = reportedFactors.length ? reportedFactors : [0.5, 1, 2];
  const normalizedCurrent = normalizeCameraZoomValue(currentZoom, capabilities);

  return candidateFactors
    .filter((value, index, values) => values.findIndex((candidate) => Math.abs(candidate - value) < 0.01) === index)
    .filter((value) => value >= min - 0.01 && value <= max + 0.01)
    .sort((a, b) => a - b)
    .map((value) => ({
      label: `${Math.round(value * 10) / 10}x`,
      value: normalizeCameraZoomValue(value, capabilities),
      active: Math.abs(value - normalizedCurrent) < 0.05,
    }));
}

export function getCameraTorchState(stream) {
  const track = getPrimaryCameraTrack(stream);
  const capabilities = track?.getCapabilities?.() || {};
  const settings = track?.getSettings?.() || {};

  return {
    supported: Boolean(capabilities.torch),
    enabled: Boolean(settings.torch),
  };
}

export async function applyCameraTorch(stream, enabled) {
  const track = getPrimaryCameraTrack(stream);
  if (!track?.applyConstraints) return false;

  const torchState = getCameraTorchState(stream);
  if (!torchState.supported) return false;

  try {
    await track.applyConstraints({ advanced: [{ torch: Boolean(enabled) }] });
    return true;
  } catch {
    return false;
  }
}


export async function runCameraCaptureFlash(stream, enabled, captureCallback) {
  const runCapture = typeof captureCallback === 'function' ? captureCallback : async () => null;
  if (!enabled) {
    return runCapture();
  }

  let torchApplied = false;

  try {
    torchApplied = await applyCameraTorch(stream, true);
    if (torchApplied) {
      await waitForCameraFlashFrame(90);
    }
    return await runCapture();
  } finally {
    if (torchApplied) {
      await waitForCameraFlashFrame(80);
      await applyCameraTorch(stream, false);
    }
  }
}

function waitForCameraFlashFrame(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

export async function getCameraSwitchAvailability() {
  if (typeof navigator === 'undefined' || !navigator.mediaDevices?.enumerateDevices) {
    return false;
  }

  try {
    const devices = await navigator.mediaDevices.enumerateDevices();
    return devices.filter((device) => device?.kind === 'videoinput').length > 1;
  } catch {
    return false;
  }
}

export async function applyCameraTapFocus(stream, point = null) {
  const track = getPrimaryCameraTrack(stream);
  if (!track) return false;

  const normalizedPoint = normalizeFocusPoint(point);

  if (await applyImageCaptureFocus(track, normalizedPoint)) {
    return true;
  }

  if (await applyTrackFocusConstraints(track, normalizedPoint)) {
    return true;
  }

  return false;
}

async function applyImageCaptureFocus(track, point) {
  if (typeof window === 'undefined' || typeof window.ImageCapture !== 'function') {
    return false;
  }

  try {
    const imageCapture = new window.ImageCapture(track);
    if (typeof imageCapture.setOptions !== 'function') {
      return false;
    }

    await imageCapture.setOptions({
      focusMode: 'single-shot',
      pointsOfInterest: [point],
    });
    return true;
  } catch {
    return false;
  }
}

async function applyTrackFocusConstraints(track, point) {
  if (typeof track.applyConstraints !== 'function') {
    return false;
  }

  const capabilities = track.getCapabilities?.() || {};
  const focusMode = resolveSupportedFocusMode(capabilities.focusMode);

  if (!supportsPointsOfInterest(capabilities)) {
    return false;
  }

  const tapFocusConstraint = { pointsOfInterest: [point] };
  if (focusMode) {
    tapFocusConstraint.focusMode = focusMode;
  }

  try {
    await track.applyConstraints({ advanced: [tapFocusConstraint] });
    return true;
  } catch {
    return false;
  }
}

function resolveSupportedFocusMode(focusModes) {
  const modes = Array.isArray(focusModes) ? focusModes : [];
  return ['single-shot', 'continuous', 'manual'].find((mode) => modes.includes(mode)) || '';
}

function supportsPointsOfInterest(capabilities) {
  return Boolean(capabilities?.pointsOfInterest)
    || Boolean(capabilities?.pointsOfInterestX)
    || Boolean(capabilities?.pointsOfInterestY);
}

function normalizeFocusPoint(point) {
  const x = clampPointNumber(point?.x, 0.5);
  const y = clampPointNumber(point?.y, 0.5);

  return { x, y };
}

function clampPointNumber(value, fallback) {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(1, Math.max(0, number));
}
