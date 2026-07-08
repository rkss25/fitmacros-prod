import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import {
  blobToObjectUrl,
  captureFoodScanImageFileFromVideo,
  optimizeFoodImage,
} from '../../lib/images/imageUtility';
import CameraComposerView from '../../components/ui/CameraComposerView';
import ConfirmActionSheet from '../../components/ui/ConfirmActionSheet';
import {
  CAMERA_FACING_MODES,
  applyCameraTapFocus,
  getCameraSwitchAvailability,
  getOppositeCameraFacingMode,
  runCameraCaptureFlash,
} from '../../components/ui/cameraHardwareControls';
import ScannerResultSummary from './ScannerResultSummary';
import {
  applyScannerCameraZoom,
  getScannerCameraZoomCapabilities,
  startScannerCameraStream,
} from './scannerCameraAccess';

const STATUS = {
  starting: 'Starting camera…',
  ready: 'Ready to capture.',
  captured: 'Photo ready.',
  estimating: 'Estimating meal…',
  readyResult: 'Ready.',
  paused: 'Camera paused.',
  unavailable: 'Camera unavailable.',
};

const FALLBACK_ZOOM_CAPABILITIES = Object.freeze({
  supported: false,
  min: 1,
  max: 4,
  step: 0.1,
  current: 1,
});

async function buildCapturedFoodImageDraft(file) {
  const optimizedImage = await optimizeFoodImage(file);
  const previewUrl = await blobToObjectUrl(optimizedImage.blob);

  return {
    foodImage: {
      source: 'pending_upload',
      previewUrl,
      contentType: optimizedImage.contentType,
      width: optimizedImage.width,
      height: optimizedImage.height,
      sizeBytes: optimizedImage.sizeBytes,
    },
    pendingFoodImage: optimizedImage,
  };
}

export default function MealScannerComposer({
  open = false,
  onClose,
  onCapture,
  onResult,
}) {
  const videoRef = useRef(null);
  const cameraSessionRef = useRef(null);
  const previewUrlRef = useRef('');
  const pinchStartRef = useRef(null);
  const zoomFadeTimerRef = useRef(null);
  const openRef = useRef(false);
  const hasCapturedPhotoRef = useRef(false);
  const hasReadyResultRef = useRef(false);
  const busyRef = useRef(false);
  const statusTextRef = useRef(STATUS.ready);
  const [statusText, setStatusText] = useState(STATUS.ready);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [capturedFile, setCapturedFile] = useState(null);
  const [capturedPreviewUrl, setCapturedPreviewUrl] = useState('');
  const [pendingResult, setPendingResult] = useState(null);
  const [confirmState, setConfirmState] = useState('idle');
  const [closeConfirmOpen, setCloseConfirmOpen] = useState(false);
  const [zoomCapabilities, setZoomCapabilities] = useState(FALLBACK_ZOOM_CAPABILITIES);
  const [zoomValue, setZoomValue] = useState(1);
  const [visualZoom, setVisualZoom] = useState(1);
  const [zoomControlsActive, setZoomControlsActive] = useState(false);
  const [cameraFacingMode, setCameraFacingMode] = useState(CAMERA_FACING_MODES.environment);
  const [cameraSwitchSupported, setCameraSwitchSupported] = useState(false);
  const [cameraFlashSupported, setCameraFlashSupported] = useState(false);
  const [cameraFlashEnabled, setCameraFlashEnabled] = useState(false);

  const hasCapturedPhoto = Boolean(capturedFile && capturedPreviewUrl);
  const hasReadyResult = Boolean(pendingResult);
  const zoomPresets = useMemo(
    () => buildZoomPresets(zoomCapabilities, zoomValue),
    [zoomCapabilities, zoomValue]
  );

  useEffect(() => {
    openRef.current = open;
  }, [open]);

  useEffect(() => {
    hasCapturedPhotoRef.current = hasCapturedPhoto;
  }, [hasCapturedPhoto]);

  useEffect(() => {
    hasReadyResultRef.current = hasReadyResult;
  }, [hasReadyResult]);

  useEffect(() => {
    busyRef.current = busy;
  }, [busy]);

  useEffect(() => {
    statusTextRef.current = statusText;
  }, [statusText]);

  const stopCamera = useCallback(function stopCamera() {
    cameraSessionRef.current?.stop?.();
    cameraSessionRef.current = null;
    setZoomCapabilities(FALLBACK_ZOOM_CAPABILITIES);
    setZoomValue(1);
    setVisualZoom(1);
    setCameraFlashSupported(false);
    setCameraFlashEnabled(false);
    window.clearTimeout(zoomFadeTimerRef.current);
    setZoomControlsActive(false);
  }, []);

  const clearCapturedPreview = useCallback(function clearCapturedPreview() {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = '';
    }
    setCapturedPreviewUrl('');
    setCapturedFile(null);
    setPendingResult(null);
  }, []);

  const startCamera = useCallback(async function startCamera() {
    stopCamera();
    clearCapturedPreview();
    setBusy(true);
    setError('');
    setConfirmState('idle');
    setPendingResult(null);
    setStatusText(STATUS.starting);

    try {
      const session = await startScannerCameraStream({
        videoElement: videoRef.current,
        facingMode: cameraFacingMode,
      });
      const capabilities = getScannerCameraZoomCapabilities(session.stream);
      cameraSessionRef.current = session;
      setZoomCapabilities(capabilities);
      setCameraFlashSupported(true);
      setCameraFlashEnabled(false);
      setZoomValue(capabilities.current || 1);
      setVisualZoom(1);
      getCameraSwitchAvailability().then((supported) => {
        if (openRef.current) {
          setCameraSwitchSupported(supported);
        }
      });
      scheduleZoomControlsFade();
      setStatusText(STATUS.ready);
    } catch {
      setError(STATUS.unavailable);
      setStatusText(STATUS.unavailable);
    } finally {
      setBusy(false);
    }
  }, [cameraFacingMode, clearCapturedPreview, stopCamera]);

  useEffect(() => {
    if (!open) {
      stopCamera();
      clearCapturedPreview();
      setStatusText(STATUS.ready);
      setError('');
      setBusy(false);
      setConfirmState('idle');
      setCloseConfirmOpen(false);
      setPendingResult(null);
      setCameraFacingMode(CAMERA_FACING_MODES.environment);
      setCameraSwitchSupported(false);
      setCameraFlashSupported(false);
      setCameraFlashEnabled(false);
      pinchStartRef.current = null;
      window.clearTimeout(zoomFadeTimerRef.current);
      return undefined;
    }

    startCamera();

    return () => {
      stopCamera();
      clearCapturedPreview();
      pinchStartRef.current = null;
      window.clearTimeout(zoomFadeTimerRef.current);
    };
  }, [clearCapturedPreview, open, startCamera, stopCamera]);

  async function applyZoom(nextZoom) {
    activateZoomControls();
    const normalizedZoom = normalizeZoomValue(nextZoom, zoomCapabilities);
    setZoomValue(normalizedZoom);

    const stream = cameraSessionRef.current?.stream || null;
    if (zoomCapabilities.supported && stream) {
      const applied = await applyScannerCameraZoom(stream, normalizedZoom);
      if (applied) {
        setVisualZoom(1);
        scheduleZoomControlsFade();
        return;
      }
    }

    setVisualZoom(Math.max(1, normalizedZoom));
    scheduleZoomControlsFade();
  }

  function handleToggleFlash() {
    const stream = cameraSessionRef.current?.stream || null;
    if (!stream || hasCapturedPhoto || busy || confirmState === 'loading') {
      return;
    }

    setCameraFlashEnabled((current) => !current);
  }

  function handleSwitchCamera() {
    if (hasCapturedPhoto || busy || confirmState === 'loading') {
      return;
    }

    setCameraFacingMode((currentFacingMode) => getOppositeCameraFacingMode(currentFacingMode));
  }

  function handleTapFocus(point) {
    const stream = cameraSessionRef.current?.stream || null;
    if (!stream || hasCapturedPhoto || busy || confirmState === 'loading') {
      return false;
    }

    return applyCameraTapFocus(stream, point);
  }

  async function handleCapturePhoto() {
    if (busy || confirmState === 'loading') {
      return;
    }

    if (hasCapturedPhoto) {
      startCamera();
      return;
    }

    const videoElement = videoRef.current;
    if (!videoElement?.videoWidth || !videoElement?.videoHeight) {
      setError('Camera is still starting. Try again.');
      return;
    }

    setBusy(true);
    setError('');
    setPendingResult(null);

    try {
      const stream = cameraSessionRef.current?.stream || null;
      const file = await runCameraCaptureFlash(
        stream,
        cameraFlashEnabled,
        () => captureFoodScanImageFileFromVideo(videoElement),
      );
      const previewUrl = URL.createObjectURL(file);
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
      previewUrlRef.current = previewUrl;
      setCapturedPreviewUrl(previewUrl);
      setCapturedFile(file);
      setStatusText(STATUS.captured);
      await estimateCapturedPhoto(file);
    } catch (captureError) {
      if (captureError?.code === 'estimate_failed') {
        return;
      }
      setStatusText(STATUS.unavailable);
      setError('Camera captured a blank image. Refresh camera and try again.');
      setBusy(false);
    }
  }


  function handleRetakePhoto() {
    if (busy || confirmState === 'loading') {
      return;
    }

    startCamera();
  }

  async function estimateCapturedPhoto(file) {
    setConfirmState('loading');
    setBusy(true);
    setError('');
    setStatusText(STATUS.estimating);
    stopCamera();

    try {
      const [response, foodImageDraft] = await Promise.all([
        onCapture?.(file),
        buildCapturedFoodImageDraft(file).catch(() => null),
      ]);

      if (!openRef.current) {
        return;
      }

      if (!response?.ok || !response?.result) {
        setConfirmState('idle');
        setBusy(false);
        setStatusText(STATUS.captured);
        setError(response?.error || 'Unable to estimate this photo. Try again or use Manual.');
        const errorObject = new Error('estimate_failed');
        errorObject.code = 'estimate_failed';
        throw errorObject;
      }

      setPendingResult({
        ...response.result,
        ...(foodImageDraft || {}),
      });
      setStatusText(STATUS.readyResult);
      setConfirmState('idle');
      setBusy(false);
    } catch (errorObject) {
      if (!openRef.current) {
        return;
      }

      if (errorObject?.code === 'estimate_failed') {
        throw errorObject;
      }
      setConfirmState('idle');
      setBusy(false);
      setStatusText(STATUS.captured);
      setError('Meal scan could not process this photo. Try again or use Manual.');
      const wrappedError = new Error('estimate_failed');
      wrappedError.code = 'estimate_failed';
      throw wrappedError;
    }
  }

  async function handleUsePhoto() {
    if (confirmState === 'loading') {
      return;
    }

    if (pendingResult) {
      onResult?.(pendingResult);
      return;
    }

    if (busy || capturedFile) {
      setError('Retake the photo to try again.');
      setStatusText(STATUS.captured);
      return;
    }

    setError('Capture a photo first.');
    setStatusText(STATUS.ready);
  }

  function handleCameraRefresh() {
    if (confirmState === 'loading') {
      return;
    }

    startCamera();
  }

  function completeClose() {
    setCloseConfirmOpen(false);
    stopCamera();
    onClose?.();
  }

  function handleClose() {
    if (confirmState === 'loading') {
      setCloseConfirmOpen(true);
      return;
    }

    completeClose();
  }

  function activateZoomControls() {
    window.clearTimeout(zoomFadeTimerRef.current);
    setZoomControlsActive(true);
  }

  function scheduleZoomControlsFade() {
    window.clearTimeout(zoomFadeTimerRef.current);
    zoomFadeTimerRef.current = window.setTimeout(() => {
      setZoomControlsActive(false);
    }, 1000);
  }

  function handleTouchStart(event) {
    if (event.touches.length !== 2 || hasCapturedPhoto || confirmState === 'loading') {
      pinchStartRef.current = null;
      return;
    }

    pinchStartRef.current = {
      distance: getTouchDistance(event.touches),
      zoom: zoomValue,
    };
  }

  function handleTouchMove(event) {
    if (!pinchStartRef.current || event.touches.length !== 2 || hasCapturedPhoto || confirmState === 'loading') {
      return;
    }

    event.preventDefault();
    const distance = getTouchDistance(event.touches);
    const nextZoom = pinchStartRef.current.zoom * (distance / pinchStartRef.current.distance);
    applyZoom(nextZoom);
  }

  function handleTouchEnd() {
    pinchStartRef.current = null;
    scheduleZoomControlsFade();
  }

  useEffect(() => {
    if (!open) {
      return undefined;
    }

    function canPauseCamera() {
      return openRef.current
        && !hasCapturedPhotoRef.current
        && !hasReadyResultRef.current
        && !busyRef.current;
    }

    function canRestartCamera() {
      return canPauseCamera() && statusTextRef.current === STATUS.paused;
    }

    function handleVisibilityChange() {
      if (document.visibilityState === 'hidden') {
        if (canPauseCamera()) {
          stopCamera();
          setStatusText(STATUS.paused);
        }
        return;
      }

      if (canRestartCamera()) {
        startCamera();
      }
    }

    function handleFocus() {
      if (document.visibilityState !== 'hidden' && canRestartCamera()) {
        startCamera();
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
    };
  }, [open, startCamera, stopCamera]);


  const previewStyle = visualZoom > 1
    ? { transform: `scale(${visualZoom})`, transformOrigin: 'center center' }
    : null;
  const showCameraRecovery = Boolean(error && !hasCapturedPhoto && statusText === STATUS.unavailable);

  return (
    <>
      <CameraComposerView
        open={open}
        onClose={handleClose}
        title=""
        ariaLabel="Meal Scanner"
        showHeader={false}
        variant="mealScan"
        onCancel={handleClose}
        onConfirm={handleUsePhoto}
        cancelTitle="Close meal scanner"
        confirmTitle="Use photo"
        loadingTitle="Estimating…"
        successTitle="Ready"
        confirmState="idle"
        confirmDisabled={false}
        videoRef={videoRef}
        frozenFrame={capturedPreviewUrl}
        frozenFrameAlt="Captured meal photo preview"
        status={statusText}
        statusContent={hasReadyResult ? <ScannerResultSummary result={pendingResult} /> : null}
        error={error}
        busy={busy || confirmState === 'loading'}
        unavailable={showCameraRecovery}
        previewStyle={previewStyle}
        showFocusGuide={!hasReadyResult}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
        showZoomControls={!hasCapturedPhoto}
        zoomPresets={zoomPresets}
        zoomControlsActive={zoomControlsActive}
        zoomDisabled={busy || confirmState === 'loading'}
        onZoomPreset={applyZoom}
        showFlashToggle={!hasCapturedPhoto}
        flashEnabled={cameraFlashEnabled}
        flashSupported={cameraFlashSupported}
        flashDisabled={busy || confirmState === 'loading'}
        onToggleFlash={handleToggleFlash}
        showCameraSwitch={!hasCapturedPhoto}
        cameraSwitchSupported={cameraSwitchSupported}
        cameraSwitchDisabled={busy || confirmState === 'loading'}
        onSwitchCamera={handleSwitchCamera}
        onTapFocus={handleTapFocus}
        showCaptureButton={!hasCapturedPhoto}
        onCapture={handleCapturePhoto}
        captureTitle="Capture meal photo"
        captureDisabled={busy || confirmState === 'loading'}
        showRetakeButton={Boolean(error && hasCapturedPhoto && !hasReadyResult && !busy && confirmState !== 'loading')}
        onRetake={handleRetakePhoto}
        retakeTitle="Retake meal photo"
        retakeDisabled={busy || confirmState === 'loading'}
        fallbackActionLabel={showCameraRecovery ? 'Refresh camera' : ''}
        onFallbackAction={showCameraRecovery ? handleCameraRefresh : undefined}
      />
      <ConfirmActionSheet
        open={closeConfirmOpen}
        title="Close meal scan?"
        onCancel={() => setCloseConfirmOpen(false)}
        onConfirm={completeClose}
        confirmTitle="Close scan"
      >
        <p>Scan is still estimating. Closing won’t cancel the submitted scan. If it completes successfully, it may still count toward your scan usage.</p>
      </ConfirmActionSheet>
    </>
  );
}

function buildZoomPresets(capabilities, currentZoom = 1) {
  const presets = [{ label: '1x', value: 1 }];

  if (capabilities?.supported && Number(capabilities.min) <= 0.75) {
    presets.unshift({ label: '0.5x', value: Math.max(capabilities.min, 0.5) });
  }

  presets.push({ label: '2x', value: 2 });

  return presets.map((preset) => ({
    ...preset,
    value: normalizeZoomValue(preset.value, capabilities),
    active: Math.abs(normalizeZoomValue(preset.value, capabilities) - normalizeZoomValue(currentZoom, capabilities)) < 0.05,
  }));
}

function normalizeZoomValue(value, capabilities = FALLBACK_ZOOM_CAPABILITIES) {
  const zoom = Number(value);
  const min = capabilities?.supported ? Number(capabilities.min || 1) : 1;
  const max = capabilities?.supported ? Number(capabilities.max || 4) : 4;
  if (!Number.isFinite(zoom)) return min;
  return Math.min(max, Math.max(min, zoom));
}

function getTouchDistance(touches) {
  const first = touches[0];
  const second = touches[1];
  const x = Number(first.clientX || 0) - Number(second.clientX || 0);
  const y = Number(first.clientY || 0) - Number(second.clientY || 0);
  return Math.max(1, Math.sqrt((x * x) + (y * y)));
}
