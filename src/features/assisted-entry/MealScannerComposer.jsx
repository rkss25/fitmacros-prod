import { useCallback, useEffect, useRef, useState } from 'react';

import BottomComposer from '../../components/ui/BottomComposer';
import Button from '../../components/ui/Button';
import ComposerActionBar from '../../components/ui/ComposerActionBar';
import ScannerCameraPanel from './ScannerCameraPanel';
import { startScannerCameraStream } from './scannerCameraAccess';
import styles from './MealScannerComposer.module.css';

const STATUS = {
  starting: 'Starting camera…',
  ready: 'Frame the food clearly.',
  captured: 'Photo ready. Review before estimating.',
  unavailable: 'Camera unavailable. Use native camera.',
};

export default function MealScannerComposer({
  open = false,
  onClose,
  onCapture,
  onNativeFallback,
}) {
  const videoRef = useRef(null);
  const cameraSessionRef = useRef(null);
  const previewUrlRef = useRef('');
  const [statusText, setStatusText] = useState(STATUS.ready);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [capturedFile, setCapturedFile] = useState(null);
  const [capturedPreviewUrl, setCapturedPreviewUrl] = useState('');
  const [confirmState, setConfirmState] = useState('idle');

  const stopCamera = useCallback(function stopCamera() {
    cameraSessionRef.current?.stop?.();
    cameraSessionRef.current = null;
  }, []);

  const clearCapturedPreview = useCallback(function clearCapturedPreview() {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = '';
    }
    setCapturedPreviewUrl('');
    setCapturedFile(null);
  }, []);

  const startCamera = useCallback(async function startCamera() {
    stopCamera();
    clearCapturedPreview();
    setBusy(true);
    setError('');
    setStatusText(STATUS.starting);

    try {
      const session = await startScannerCameraStream({ videoElement: videoRef.current });
      cameraSessionRef.current = session;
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
      return undefined;
    }

    startCamera();

    return () => {
      stopCamera();
      clearCapturedPreview();
    };
  }, [clearCapturedPreview, open, startCamera, stopCamera]);

  async function handleCapturePhoto() {
    if (busy || confirmState === 'loading' || capturedFile) {
      return;
    }

    const videoElement = videoRef.current;
    if (!videoElement?.videoWidth || !videoElement?.videoHeight) {
      setError('Camera is still starting. Try again.');
      return;
    }

    setBusy(true);
    setError('');

    try {
      const file = await captureMealPhotoFile(videoElement);
      const previewUrl = URL.createObjectURL(file);
      previewUrlRef.current = previewUrl;
      setCapturedFile(file);
      setCapturedPreviewUrl(previewUrl);
      setStatusText(STATUS.captured);
      stopCamera();
    } catch {
      setError('Couldn’t capture photo. Try again or use native camera.');
    } finally {
      setBusy(false);
    }
  }

  function handleRetake() {
    if (confirmState === 'loading') {
      return;
    }

    startCamera();
  }

  function handleUsePhoto() {
    if (!capturedFile || confirmState === 'loading') {
      return;
    }

    setConfirmState('loading');
    stopCamera();
    onCapture?.(capturedFile);
  }

  function handleFallback() {
    if (confirmState === 'loading') {
      return;
    }

    stopCamera();
    onClose?.();
    window.setTimeout(() => onNativeFallback?.(), 0);
  }

  function handleClose() {
    if (confirmState === 'loading') {
      return;
    }

    stopCamera();
    onClose?.();
  }

  if (!open) {
    return null;
  }

  const hasCapturedPhoto = Boolean(capturedFile && capturedPreviewUrl);
  const captureDisabled = busy || hasCapturedPhoto || confirmState === 'loading';

  return (
    <BottomComposer
      open={open}
      onClose={handleClose}
      title="Meal Scanner"
      subtitle="Photo estimates are approximate. Review before logging."
      width="460px"
      surface="card"
      showCloseButton={false}
      dismissOnBackdrop={false}
      headerAlign="center"
      heightMode="content"
      initialFocusTarget="container"
      footer={hasCapturedPhoto ? (
        <ComposerActionBar
          onCancel={handleRetake}
          onConfirm={handleUsePhoto}
          cancelTitle="Retake photo"
          confirmTitle="Use photo"
          loadingTitle="Estimating…"
          successTitle="Ready"
          confirmState={confirmState}
          confirmDisabled={!capturedFile}
        />
      ) : null}
    >
      <div className={styles.panel}>
        <ScannerCameraPanel
          videoRef={videoRef}
          frozenFrame={capturedPreviewUrl}
          frozenFrameAlt="Captured meal photo preview"
          status={statusText}
          error={error}
          busy={busy}
          unavailable={Boolean(error && !capturedPreviewUrl)}
          size="standard"
          videoLabel="Meal Scanner camera preview"
          interactiveContent
        >
          {!hasCapturedPhoto ? (
            <div className={styles.cameraControls}>
              <button
                type="button"
                className={styles.secondaryCameraButton}
                onClick={handleClose}
                disabled={confirmState === 'loading'}
              >
                Close
              </button>
              <button
                type="button"
                className={styles.captureButton}
                onClick={handleCapturePhoto}
                disabled={captureDisabled}
                aria-label="Capture meal photo"
              />
              <button
                type="button"
                className={styles.secondaryCameraButton}
                onClick={handleFallback}
                disabled={confirmState === 'loading'}
              >
                Native
              </button>
            </div>
          ) : null}
        </ScannerCameraPanel>

        <div className={styles.guidance}>
          <strong>Keep the food clearly visible.</strong>
          <span>Include the plate and portion context when possible. Estimates are not lab-accurate.</span>
        </div>

        {!hasCapturedPhoto && error ? (
          <div className={styles.fallbackRow}>
            <Button variant="secondary" size="compact" onClick={handleFallback}>
              Use native camera
            </Button>
          </div>
        ) : null}
      </div>
    </BottomComposer>
  );
}

function captureMealPhotoFile(videoElement) {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    const width = videoElement.videoWidth;
    const height = videoElement.videoHeight;
    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext('2d', { alpha: false });
    if (!context) {
      reject(new Error('capture_context_unavailable'));
      return;
    }

    context.drawImage(videoElement, 0, 0, width, height);
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('capture_blob_unavailable'));
        return;
      }

      resolve(new File([blob], `meal-scan-${Date.now()}.jpg`, {
        type: blob.type || 'image/jpeg',
      }));
    }, 'image/jpeg', 0.88);
  });
}
