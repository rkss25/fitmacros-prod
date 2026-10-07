const MOBILE_CAMERA_WIDTH = 1280;
const MOBILE_CAMERA_HEIGHT = 720;
const DESKTOP_CAMERA_WIDTH = 1280;
const DESKTOP_CAMERA_HEIGHT = 720;
const STREAM_START_RETRY_COUNT = 3;
const STREAM_START_RETRY_DELAY_MS = 180;
const MAX_VIDEO_CAPTURE_ATTEMPTS = 3;
const BLANK_FRAME_SAMPLE_SIZE = 32;
const JPEG_MIME_TYPE = 'image/jpeg';

type CameraFacingMode = 'environment' | 'user';

type CameraStreamSession = Readonly<{
  stream: MediaStream;
  scannerDevice: 'mobile' | 'desktop';
  attemptName: string;
  retryIndex: number;
  stop: () => void;
}>;

export type CameraZoomCapability = Readonly<{
  supported: boolean;
  min: number;
  max: number;
  step: number;
  current: number;
  quickZoomFactors?: readonly number[];
}>;

function normalizeCameraFacingMode(value: string): CameraFacingMode {
  return value === 'user' ? 'user' : 'environment';
}

function buildCameraVideoConstraints({
  facingMode,
  width,
  height,
  exactFacingMode = false,
}: {
  facingMode: CameraFacingMode;
  width: number;
  height: number;
  exactFacingMode?: boolean;
}): MediaStreamConstraints {
  return {
    audio: false,
    video: {
      facingMode: exactFacingMode ? { exact: facingMode } : { ideal: facingMode },
      width: { ideal: width },
      height: { ideal: height },
    },
  };
}

function getScannerDeviceClass(): 'mobile' | 'desktop' {
  if (typeof navigator === 'undefined') return 'desktop';

  const userAgent = navigator.userAgent || '';
  const platform = navigator.platform || '';
  const maxTouchPoints = Number(navigator.maxTouchPoints || 0);
  const isIosPhoneOrTablet = /iPhone|iPad|iPod/i.test(userAgent)
    || (platform === 'MacIntel' && maxTouchPoints > 1);
  const isAndroidPhoneOrTablet = /Android/i.test(userAgent);

  if (isIosPhoneOrTablet || isAndroidPhoneOrTablet) return 'mobile';

  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
    const compactViewport = Math.min(window.innerWidth || 0, window.innerHeight || 0) <= 900;
    if (coarsePointer && maxTouchPoints > 1 && compactViewport) return 'mobile';
  }

  return 'desktop';
}

async function getCameraPermissionState() {
  if (typeof navigator === 'undefined' || !navigator.permissions?.query) return 'unsupported';

  try {
    const permission = await navigator.permissions.query({ name: 'camera' as PermissionName });
    return permission?.state || 'unknown';
  } catch {
    return 'unsupported';
  }
}

function buildCameraAttempts(scannerDevice: 'mobile' | 'desktop', preferredFacingMode: CameraFacingMode) {
  const facingMode = normalizeCameraFacingMode(preferredFacingMode);
  const requireRearCamera = scannerDevice === 'mobile' && facingMode === 'environment';

  if (scannerDevice === 'mobile') {
    return [
      {
        name: `mobile-${facingMode}-exact`,
        requireRearCamera,
        constraints: buildCameraVideoConstraints({
          facingMode,
          width: MOBILE_CAMERA_WIDTH,
          height: MOBILE_CAMERA_HEIGHT,
          exactFacingMode: true,
        }),
      },
      {
        name: `mobile-${facingMode}-ideal`,
        requireRearCamera,
        constraints: buildCameraVideoConstraints({
          facingMode,
          width: MOBILE_CAMERA_WIDTH,
          height: MOBILE_CAMERA_HEIGHT,
        }),
      },
    ];
  }

  return [
    {
      name: `desktop-${facingMode}-ideal`,
      requireRearCamera: false,
      constraints: buildCameraVideoConstraints({
        facingMode,
        width: DESKTOP_CAMERA_WIDTH,
        height: DESKTOP_CAMERA_HEIGHT,
      }),
    },
    {
      name: 'desktop-any-camera',
      requireRearCamera: false,
      constraints: { audio: false, video: true } satisfies MediaStreamConstraints,
    },
  ];
}

function stopMediaStream(stream: MediaStream | null) {
  stream?.getTracks().forEach((track) => track.stop());
}

function isClearlyFrontFacingStream(stream: MediaStream) {
  return stream.getVideoTracks().some((track) => {
    const settings = track.getSettings();
    const facingMode = String(settings.facingMode || '').toLowerCase();
    if (facingMode === 'user' || facingMode === 'left' || facingMode === 'right') return true;
    const label = String(track.label || '').toLowerCase();
    return /front|user|selfie|facetime/.test(label) && !/back|rear|environment/.test(label);
  });
}

function createCameraError(code: string, message: string, cause?: unknown) {
  const error = new Error(message, cause ? { cause } : undefined);
  error.name = code;
  return error;
}

function cameraErrorMessage(error: unknown, scannerDevice: 'mobile' | 'desktop', permissionState: string) {
  const errorName = error instanceof Error ? error.name : '';

  if (errorName === 'front-camera-rejected') {
    return 'Rear camera unavailable. Enter barcode below.';
  }

  if (['NotAllowedError', 'SecurityError', 'PermissionDeniedError'].includes(errorName)) {
    if (permissionState === 'denied') {
      return 'Camera access is blocked. Allow camera access or enter barcode below.';
    }
    if (permissionState === 'granted') {
      return 'Camera is allowed but did not start. Enter barcode below.';
    }
    return 'Camera did not start. Enter barcode below.';
  }

  if (['NotFoundError', 'DevicesNotFoundError'].includes(errorName)) {
    return scannerDevice === 'mobile'
      ? 'Rear camera unavailable. Enter barcode below.'
      : 'No camera found. Enter barcode below.';
  }

  if (['NotReadableError', 'TrackStartError'].includes(errorName)) {
    return 'Camera is in use by another app. Enter barcode below.';
  }

  if (['OverconstrainedError', 'ConstraintNotSatisfiedError'].includes(errorName)) {
    return scannerDevice === 'mobile'
      ? 'Rear camera unavailable. Enter barcode below.'
      : 'Camera could not start. Enter barcode below.';
  }

  if (errorName === 'NotSupportedError') {
    return 'Camera access is not supported. Enter barcode below.';
  }

  return 'Camera unavailable. Enter barcode below.';
}

function waitForCameraRetry(retryIndex: number) {
  if (typeof window === 'undefined') return Promise.resolve();
  return new Promise<void>((resolve) => {
    window.setTimeout(resolve, STREAM_START_RETRY_DELAY_MS * (retryIndex + 1));
  });
}

export async function startCameraStream({
  videoElement,
  facingMode = 'environment',
  maxRetries = STREAM_START_RETRY_COUNT,
}: {
  videoElement: HTMLVideoElement | null;
  facingMode?: CameraFacingMode;
  maxRetries?: number;
}): Promise<CameraStreamSession> {
  if (!videoElement) throw createCameraError('preview-missing', 'Camera preview unavailable.');
  if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
    throw createCameraError('unsupported', 'Camera access is not supported.');
  }

  const scannerDevice = getScannerDeviceClass();
  const permissionState = await getCameraPermissionState();
  const attempts = buildCameraAttempts(scannerDevice, facingMode);
  const retryCount = Math.max(1, Math.round(Number(maxRetries || STREAM_START_RETRY_COUNT)));
  let lastError: unknown = null;

  for (let retryIndex = 0; retryIndex < retryCount; retryIndex += 1) {
    for (const attempt of attempts) {
      let stream: MediaStream | null = null;
      try {
        stream = await navigator.mediaDevices.getUserMedia(attempt.constraints);
        if (attempt.requireRearCamera && isClearlyFrontFacingStream(stream)) {
          throw createCameraError('front-camera-rejected', 'Rear camera unavailable.');
        }
        videoElement.srcObject = stream;
        await videoElement.play?.();

        return {
          stream,
          scannerDevice,
          attemptName: attempt.name,
          retryIndex,
          stop: () => {
            stopMediaStream(stream);
            if (videoElement.srcObject === stream) videoElement.srcObject = null;
          },
        };
      } catch (error) {
        if (videoElement.srcObject === stream) videoElement.srcObject = null;
        stopMediaStream(stream);
        lastError = error;
      }
    }

    if (retryIndex < retryCount - 1) await waitForCameraRetry(retryIndex);
  }

  throw createCameraError(
    lastError instanceof Error ? lastError.name : 'unavailable',
    cameraErrorMessage(lastError, scannerDevice, permissionState),
    lastError,
  );
}

function getPrimaryCameraTrack(stream: MediaStream) {
  return stream.getVideoTracks()[0] || null;
}

function normalizeZoomNumber(value: unknown, fallback: number) {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

function normalizeCameraZoomValue(value: unknown, capabilities: CameraZoomCapability) {
  const min = capabilities.supported ? capabilities.min : 1;
  const max = capabilities.supported ? Math.max(min, capabilities.max) : 1;
  const zoom = Number(value);
  if (!Number.isFinite(zoom)) return min;
  return Math.min(max, Math.max(min, zoom));
}

export function getCameraZoomCapabilities(stream: MediaStream): CameraZoomCapability {
  const track = getPrimaryCameraTrack(stream);
  const capabilities = track?.getCapabilities?.() as (MediaTrackCapabilities & {
    zoom?: { min?: number; max?: number; step?: number };
  }) | undefined;
  const settings = track?.getSettings?.() as (MediaTrackSettings & { zoom?: number }) | undefined;
  const zoom = capabilities?.zoom;

  if (!zoom || typeof zoom !== 'object') {
    return { supported: false, min: 1, max: 4, step: 0.1, current: 1 };
  }

  const min = normalizeZoomNumber(zoom.min, 1);
  const max = Math.max(min, normalizeZoomNumber(zoom.max, min));
  const step = normalizeZoomNumber(zoom.step, 0.1);
  const current = Math.min(max, Math.max(min, normalizeZoomNumber(settings?.zoom, min)));

  return { supported: true, min, max, step, current };
}

export async function applyCameraZoom(stream: MediaStream, value: number) {
  const track = getPrimaryCameraTrack(stream);
  if (!track?.applyConstraints) return false;

  const capabilities = getCameraZoomCapabilities(stream);
  if (!capabilities.supported) return false;
  const zoom = normalizeCameraZoomValue(value, capabilities);

  try {
    await track.applyConstraints({ advanced: [{ zoom } as unknown as MediaTrackConstraintSet] });
    return true;
  } catch {
    return false;
  }
}

export function buildCameraZoomPresets(capabilities: CameraZoomCapability, currentZoom = 1) {
  if (!capabilities.supported) return [{ label: '1x', value: 1, active: true }];

  const reportedFactors = Array.isArray(capabilities.quickZoomFactors)
    ? capabilities.quickZoomFactors.map(Number).filter(Number.isFinite)
    : [];
  const candidateFactors = reportedFactors.length ? reportedFactors : [0.5, 1, 2];
  const normalizedCurrent = normalizeCameraZoomValue(currentZoom, capabilities);

  return candidateFactors
    .filter((value, index, values) => values.findIndex((candidate) => Math.abs(candidate - value) < 0.01) === index)
    .filter((value) => value >= capabilities.min - 0.01 && value <= capabilities.max + 0.01)
    .sort((a, b) => a - b)
    .map((value) => ({
      label: `${Math.round(value * 10) / 10}x`,
      value: normalizeCameraZoomValue(value, capabilities),
      active: Math.abs(value - normalizedCurrent) < 0.05,
    }));
}

export function getCameraTorchState(stream: MediaStream) {
  const track = getPrimaryCameraTrack(stream);
  const capabilities = track?.getCapabilities?.() as (MediaTrackCapabilities & { torch?: boolean }) | undefined;
  const settings = track?.getSettings?.() as (MediaTrackSettings & { torch?: boolean }) | undefined;
  return { supported: Boolean(capabilities?.torch), enabled: Boolean(settings?.torch) };
}

async function applyCameraTorch(stream: MediaStream, enabled: boolean) {
  const track = getPrimaryCameraTrack(stream);
  if (!track?.applyConstraints || !getCameraTorchState(stream).supported) return false;

  try {
    await track.applyConstraints({ advanced: [{ torch: Boolean(enabled) } as unknown as MediaTrackConstraintSet] });
    return true;
  } catch {
    return false;
  }
}

function waitForCameraFlashFrame(ms: number) {
  return new Promise<void>((resolve) => window.setTimeout(resolve, ms));
}

export async function runCameraCaptureFlash<T>(
  stream: MediaStream,
  enabled: boolean,
  captureCallback: () => Promise<T>,
): Promise<T> {
  if (!enabled) return captureCallback();

  let torchApplied = false;
  try {
    torchApplied = await applyCameraTorch(stream, true);
    if (torchApplied) await waitForCameraFlashFrame(90);
    return await captureCallback();
  } finally {
    if (torchApplied) {
      await waitForCameraFlashFrame(80);
      await applyCameraTorch(stream, false);
    }
  }
}

type VideoFrameElement = HTMLVideoElement & {
  requestVideoFrameCallback?: (callback: () => void) => number;
};

function waitForVideoFrame(videoElement: VideoFrameElement, attempt: number) {
  if (typeof videoElement.requestVideoFrameCallback === 'function') {
    return new Promise<void>((resolve) => {
      videoElement.requestVideoFrameCallback?.(() => resolve());
    });
  }

  return new Promise<void>((resolve) => {
    window.setTimeout(() => window.requestAnimationFrame(() => resolve()), attempt * 90);
  });
}

function isCanvasLikelyBlank(canvas: HTMLCanvasElement) {
  const width = Math.max(1, Math.min(BLANK_FRAME_SAMPLE_SIZE, canvas.width || 1));
  const height = Math.max(1, Math.min(BLANK_FRAME_SAMPLE_SIZE, canvas.height || 1));
  const sampleCanvas = document.createElement('canvas');
  sampleCanvas.width = width;
  sampleCanvas.height = height;
  const context = sampleCanvas.getContext('2d', { willReadFrequently: true });
  if (!context) return false;

  context.drawImage(canvas, 0, 0, width, height);
  let pixels: Uint8ClampedArray;
  try {
    pixels = context.getImageData(0, 0, width, height).data;
  } catch {
    return false;
  }

  let darkPixels = 0;
  let transparentPixels = 0;
  const pixelCount = width * height;
  for (let index = 0; index < pixels.length; index += 4) {
    const red = pixels[index] || 0;
    const green = pixels[index + 1] || 0;
    const blue = pixels[index + 2] || 0;
    const alpha = pixels[index + 3] || 0;
    const luminance = (red * 0.2126) + (green * 0.7152) + (blue * 0.0722);
    if (alpha <= 2) transparentPixels += 1;
    if (luminance <= 4) darkPixels += 1;
  }
  return (darkPixels + transparentPixels) / pixelCount >= 0.985;
}

function canvasToBlob(canvas: HTMLCanvasElement, mimeType: string, quality: number) {
  return new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, mimeType, quality));
}

async function captureCanvasPhoto(videoElement: HTMLVideoElement) {
  const sourceWidth = Math.max(1, Math.round(videoElement.videoWidth || 0));
  const sourceHeight = Math.max(1, Math.round(videoElement.videoHeight || 0));
  const rotateClockwise = sourceWidth > sourceHeight;
  const canvas = document.createElement('canvas');
  canvas.width = rotateClockwise ? sourceHeight : sourceWidth;
  canvas.height = rotateClockwise ? sourceWidth : sourceHeight;
  const context = canvas.getContext('2d', { alpha: false });
  if (!context) throw new Error('Unable to capture this photo.');

  if (rotateClockwise) {
    context.save();
    context.translate(canvas.width / 2, canvas.height / 2);
    context.rotate(Math.PI / 2);
    context.drawImage(videoElement, 0, 0, sourceWidth, sourceHeight, -sourceWidth / 2, -sourceHeight / 2, sourceWidth, sourceHeight);
    context.restore();
  } else {
    context.drawImage(videoElement, 0, 0, sourceWidth, sourceHeight, 0, 0, sourceWidth, sourceHeight);
  }

  const blank = isCanvasLikelyBlank(canvas);
  const blob = await canvasToBlob(canvas, JPEG_MIME_TYPE, 0.88);
  if (!blob) throw new Error('Unable to capture this photo.');

  return {
    blank,
    file: new File([blob], `meal-scan-${Date.now()}.jpg`, { type: blob.type || JPEG_MIME_TYPE }),
  };
}

export async function captureFoodScanImageFileFromVideo(videoElement: HTMLVideoElement) {
  if (!videoElement.videoWidth || !videoElement.videoHeight) throw new Error('capture_video_unavailable');

  for (let attempt = 0; attempt < MAX_VIDEO_CAPTURE_ATTEMPTS; attempt += 1) {
    await waitForVideoFrame(videoElement, attempt);
    const result = await captureCanvasPhoto(videoElement);
    if (!result.blank) return result.file;
  }

  throw new Error('capture_blank_frame');
}


export function readCameraFileAsDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Unable to prepare this photo.'));
    reader.onload = () => {
      const value = typeof reader.result === 'string' ? reader.result : '';
      if (!value) {
        reject(new Error('Unable to prepare this photo.'));
        return;
      }
      resolve(value);
    };
    reader.readAsDataURL(file);
  });
}
