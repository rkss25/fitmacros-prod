import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import BottomComposer from '../../components/ui/BottomComposer';
import ComposerActionBar from '../../components/ui/ComposerActionBar';
import { appIcons } from '../../components/ui/appIcons';
import { captureFoodScanImageFileFromVideo } from '../../lib/images/optimizeFoodScanImage';
import ScannerCameraPanel from './ScannerCameraPanel';
import ScannerResultSummary from './ScannerResultSummary';
import {
  applyScannerCameraZoom,
  getScannerCameraZoomCapabilities,
  startScannerCameraStream,
} from './scannerCameraAccess';
import styles from './MealScannerComposer.module.css';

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
  const [zoomCapabilities, setZoomCapabilities] = useState(FALLBACK_ZOOM_CAPABILITIES);
  const [zoomValue, setZoomValue] = useState(1);
  const [visualZoom, setVisualZoom] = useState(1);
  const [zoomControlsActive, setZoomControlsActive] = useState(true);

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
    window.clearTimeout(zoomFadeTimerRef.current);
    setZoomControlsActive(true);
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
      const session = await startScannerCameraStream({ videoElement: videoRef.current });
      const capabilities = getScannerCameraZoomCapabilities(session.stream);
      cameraSessionRef.current = session;
      setZoomCapabilities(capabilities);
      setZoomValue(capabilities.current || 1);
      setVisualZoom(1);
      scheduleZoomControlsFade();
      setStatusText(STATUS.ready);
    } catch {
      setError(STATUS.unavailable);
      setStatusText(STATUS.unavailable);
    } finally {
      setBusy(false);
    }
  }, [clearCapturedPreview, stopCamera]);

  useEffect(() => {
    if (!open) {
      stopCamera();
      clearCapturedPreview();
      setStatusText(STATUS.ready);
      setError('');
      setBusy(false);
      setConfirmState('idle');
      setPendingResult(null);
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
      const file = await captureFoodScanImageFileFromVideo(videoElement, {
        stream: cameraSessionRef.current?.stream || null,
        zoomScale: visualZoom,
      });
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

  async function estimateCapturedPhoto(file) {
    setConfirmState('loading');
    setBusy(true);
    setError('');
    setStatusText(STATUS.estimating);
    stopCamera();

    try {
      const response = await onCapture?.(file);

      if (!response?.ok || !response?.result) {
        setConfirmState('idle');
        setBusy(false);
        setStatusText(STATUS.captured);
        setError(response?.error || 'Unable to estimate this photo. Try again or use Manual.');
        const errorObject = new Error('estimate_failed');
        errorObject.code = 'estimate_failed';
        throw errorObject;
      }

      setPendingResult(response.result);
      setStatusText(STATUS.readyResult);
      setConfirmState('idle');
      setBusy(false);
    } catch (errorObject) {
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

  function handleClose() {
    if (confirmState === 'loading') {
      return;
    }

    stopCamera();
    onClose?.();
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

  if (!open) {
    return null;
  }

  const previewStyle = visualZoom > 1
    ? { transform: `scale(${visualZoom})`, transformOrigin: 'center center' }
    : null;
  const showCameraRecovery = Boolean(error && !hasCapturedPhoto && statusText === STATUS.unavailable);
  const RetakeIcon = appIcons.projection.reset;

  return (
    <BottomComposer
      open={open}
      onClose={handleClose}
      title="Meal Scanner"
      width="460px"
      surface="card"
      showCloseButton={false}
      dismissOnBackdrop={false}
      headerAlign="center"
      heightMode="content"
      initialFocusTarget="container"
      footer={
        <ComposerActionBar
          onCancel={handleClose}
          onConfirm={handleUsePhoto}
          cancelTitle="Close meal scanner"
          confirmTitle="Use photo"
          loadingTitle="Estimating…"
          successTitle="Ready"
          confirmState="idle"
          confirmDisabled={false}
        />
      }
    >
      <div className={styles.panel}>
        <div
          className={styles.cameraShell}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={handleTouchEnd}
        >
          <ScannerCameraPanel
            videoRef={videoRef}
            frozenFrame={capturedPreviewUrl}
            frozenFrameAlt="Captured meal photo preview"
            status={statusText}
            statusContent={hasReadyResult ? <ScannerResultSummary result={pendingResult} /> : null}
            error={error}
            busy={busy || confirmState === 'loading'}
            unavailable={showCameraRecovery}
            size="large"
            videoLabel="Meal Scanner camera preview"
            interactiveContent
            previewStyle={previewStyle}
            showFocusGuide={!hasReadyResult}
            focusGuideVariant="meal"
          >
            <div className={styles.cameraControls}>
              {!hasCapturedPhoto ? (
                <div className={zoomControlsActive ? styles.zoomControls : styles.zoomControlsFaded} aria-label="Camera zoom controls">
                  {zoomPresets.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      className={preset.active ? styles.zoomPresetActive : styles.zoomPreset}
                      onClick={() => applyZoom(preset.value)}
                      aria-pressed={preset.active}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              ) : null}
              {hasCapturedPhoto && !hasReadyResult ? (
                <button
                  type="button"
                  className={styles.retakeButton}
                  onClick={handleCapturePhoto}
                  aria-label="Retake meal photo"
                >
                  <RetakeIcon size={20} strokeWidth={2.2} aria-hidden="true" />
                </button>
              ) : null}
              {!hasCapturedPhoto ? (
                <button
                  type="button"
                  className={styles.captureButton}
                  onClick={handleCapturePhoto}
                  aria-label="Capture meal photo"
                />
              ) : null}
            </div>
          </ScannerCameraPanel>
        </div>

        {showCameraRecovery ? (
          <div className={styles.fallbackRow}>
            <button type="button" className={styles.fallbackButton} onClick={handleCameraRefresh}>
              Refresh camera
            </button>
          </div>
        ) : null}
      </div>
    </BottomComposer>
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
