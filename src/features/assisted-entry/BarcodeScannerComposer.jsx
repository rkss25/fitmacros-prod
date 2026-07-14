import { useCallback, useEffect, useRef, useState } from 'react';
import { BrowserMultiFormatReader } from '@zxing/browser';

import { blobToObjectUrl, optimizeFoodImage } from '../../lib/images/imageUtility';
import SearchField from '../../components/ui/SearchField';
import { lookupBarcodeValue, normalizeScannerBarcode } from './scannerCaptureProcessors';
import {
  getScannerCameraErrorMessage,
  startScannerCameraDecode,
} from './scannerCameraAccess';
import CameraComposerView from '../../components/ui/CameraComposerView';
import ScannerResultSummary from './ScannerResultSummary';
import styles from './BarcodeScannerComposer.module.css';

const STATUS = {
  starting: 'Starting camera…',
  ready: 'Ready to scan.',
  scanning: 'Scanning barcode…',
  lookup: 'Looking up product…',
  readyProduct: 'Product ready.',
  paused: 'Camera paused.',
  unavailable: 'Camera unavailable. Enter barcode below.',
};

export default function BarcodeScannerComposer({
  open = false,
  onClose,
  onResult,
}) {
  const videoRef = useRef(null);
  const readerRef = useRef(null);
  const controlsRef = useRef(null);
  const detectedBarcodeRef = useRef('');
  const scannerRunIdRef = useRef(0);
  const openRef = useRef(false);
  const statusTextRef = useRef(STATUS.ready);
  const scannerBusyRef = useRef(false);
  const confirmStateRef = useRef('idle');
  const frozenFrameRef = useRef('');
  const pendingResultRef = useRef(null);
  const [manualBarcode, setManualBarcode] = useState('');
  const [frozenFrame, setFrozenFrame] = useState('');
  const [pendingResult, setPendingResult] = useState(null);
  const [pendingBarcode, setPendingBarcode] = useState('');
  const [statusText, setStatusText] = useState(STATUS.ready);
  const [error, setError] = useState('');
  const [scannerBusy, setScannerBusy] = useState(false);
  const [confirmState, setConfirmState] = useState('idle');

  useEffect(() => {
    statusTextRef.current = statusText;
  }, [statusText]);

  useEffect(() => {
    scannerBusyRef.current = scannerBusy;
  }, [scannerBusy]);

  useEffect(() => {
    confirmStateRef.current = confirmState;
  }, [confirmState]);

  useEffect(() => {
    frozenFrameRef.current = frozenFrame;
  }, [frozenFrame]);

  useEffect(() => {
    pendingResultRef.current = pendingResult;
  }, [pendingResult]);

  const normalizedManualBarcode = normalizeScannerBarcode(manualBarcode);
  const hasReadyResult = Boolean(pendingResult && pendingBarcode && pendingBarcode === normalizedManualBarcode);
  const confirmDisabled = false;

  const stopScanner = useCallback(function stopScanner() {
    controlsRef.current?.stop?.();
    controlsRef.current = null;
    readerRef.current?.reset?.();
    readerRef.current = null;
  }, []);

  const lookupDetectedBarcode = useCallback(async function lookupDetectedBarcode(rawBarcode) {
    const barcode = normalizeScannerBarcode(rawBarcode);

    if (!barcode || detectedBarcodeRef.current === barcode) {
      return;
    }

    detectedBarcodeRef.current = barcode;
    const snapshot = captureVideoFrameSnapshot(videoRef.current);
    if (snapshot?.previewUrl) {
      setFrozenFrame(snapshot.previewUrl);
    }
    setManualBarcode(barcode);
    setPendingResult(null);
    setPendingBarcode('');
    setError('');
    setScannerBusy(true);
    setStatusText(STATUS.scanning);
    stopScanner();

    try {
      setStatusText(STATUS.lookup);
      const [response, foodImageDraft] = await Promise.all([
        lookupBarcodeValue(barcode),
        snapshot?.file ? buildBarcodeFoodImageDraft(snapshot.file).catch(() => null) : Promise.resolve(null),
      ]);

      if (!response.ok || !response.result) {
        setStatusText(STATUS.ready);
        setError(response.error || 'Product not found. Enter barcode manually or add food yourself.');
        return;
      }

      setPendingResult({
        ...response.result,
        ...(foodImageDraft || {}),
      });
      setPendingBarcode(barcode);
      setStatusText(STATUS.readyProduct);
    } catch {
      setStatusText(STATUS.ready);
      setError('Couldn’t read barcode. Try again or enter it manually.');
    } finally {
      setScannerBusy(false);
    }
  }, [stopScanner]);

  useEffect(() => {
    openRef.current = open;
  }, [open]);

  const startScanner = useCallback(async function startScanner() {
    const runId = scannerRunIdRef.current + 1;
    scannerRunIdRef.current = runId;

    stopScanner();
    setFrozenFrame('');
    setScannerBusy(true);
    setStatusText(STATUS.starting);
    setError('');

    const reader = new BrowserMultiFormatReader();
    readerRef.current = reader;

    function handleDecode(result) {
      if (scannerRunIdRef.current !== runId || !openRef.current) {
        return;
      }

      const text = result?.getText?.();
      if (!text) {
        return;
      }

      lookupDetectedBarcode(text);
    }

    try {
      const cameraSession = await startScannerCameraDecode({
        reader,
        videoElement: videoRef.current,
        onDecode: handleDecode,
      });
      const controls = cameraSession?.controls;

      if (scannerRunIdRef.current !== runId || !openRef.current) {
        controls?.stop?.();
        return;
      }

      controlsRef.current = controls;
      setScannerBusy(false);
      setStatusText(STATUS.ready);
    } catch (cameraError) {
      if (scannerRunIdRef.current !== runId || !openRef.current) {
        return;
      }

      setScannerBusy(false);
      setStatusText(STATUS.unavailable);
      setError(getScannerCameraErrorMessage(cameraError));
    }
  }, [lookupDetectedBarcode, stopScanner]);


  useEffect(() => {
    if (!open) {
      return undefined;
    }

    function canPauseCamera() {
      return openRef.current
        && !frozenFrameRef.current
        && !pendingResultRef.current
        && !scannerBusyRef.current
        && confirmStateRef.current !== 'loading';
    }

    function canRestartCamera() {
      return canPauseCamera() && statusTextRef.current === STATUS.paused;
    }

    function handleVisibilityChange() {
      if (document.visibilityState === 'hidden') {
        if (canPauseCamera()) {
          stopScanner();
          setStatusText(STATUS.paused);
        }
        return;
      }

      if (canRestartCamera()) {
        startScanner();
      }
    }

    function handleFocus() {
      if (document.visibilityState !== 'hidden' && canRestartCamera()) {
        startScanner();
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
    };
  }, [open, startScanner, stopScanner]);

  useEffect(() => {
    if (!open) {
      scannerRunIdRef.current += 1;
      stopScanner();
      return undefined;
    }

    setManualBarcode('');
    setFrozenFrame('');
    setPendingResult(null);
    setPendingBarcode('');
    setStatusText(STATUS.starting);
    setError('');
    setScannerBusy(true);
    setConfirmState('idle');
    detectedBarcodeRef.current = '';

    startScanner();

    return () => {
      scannerRunIdRef.current += 1;
      stopScanner();
    };
  }, [open, startScanner, stopScanner]);

  function handleManualBarcodeChange(value) {
    const barcode = normalizeScannerBarcode(value);
    setManualBarcode(barcode);
    setError('');

    if (barcode !== pendingBarcode) {
      setPendingResult(null);
      setPendingBarcode('');
      setConfirmState('idle');
      if (!scannerBusy) {
        setStatusText(STATUS.ready);
      }
    }
  }

  function handleClose() {
    if (confirmState === 'loading') {
      return;
    }

    stopScanner();
    onClose?.();
  }

  async function handleConfirm() {
    if (scannerBusy) {
      return;
    }

    const barcode = normalizeScannerBarcode(manualBarcode);

    if (!barcode || barcode.length < 6) {
      setError('Enter or scan a barcode first.');
      return;
    }

    if (hasReadyResult) {
      setConfirmState('success');
      stopScanner();
      onResult?.(pendingResult);
      return;
    }

    setConfirmState('idle');
    setScannerBusy(true);
    setStatusText(STATUS.lookup);
    setError('');

    const snapshot = captureVideoFrameSnapshot(videoRef.current);
    if (snapshot?.previewUrl) {
      setFrozenFrame(snapshot.previewUrl);
    }
    stopScanner();

    try {
      const [response, foodImageDraft] = await Promise.all([
        lookupBarcodeValue(barcode),
        snapshot?.file ? buildBarcodeFoodImageDraft(snapshot.file).catch(() => null) : Promise.resolve(null),
      ]);

      if (!response.ok || !response.result) {
        setConfirmState('idle');
        setStatusText(STATUS.ready);
        setError(response.error || 'Product not found. Enter barcode manually or add food yourself.');
        return;
      }

      setPendingResult({
        ...response.result,
        ...(foodImageDraft || {}),
      });
      setPendingBarcode(barcode);
      setStatusText(STATUS.readyProduct);
      setConfirmState('idle');
    } catch {
      setConfirmState('idle');
      setStatusText(STATUS.ready);
      setError('Product lookup failed. Try again or add food manually.');
    } finally {
      setScannerBusy(false);
    }
  }


  function handleRetakeScan() {
    if (scannerBusy || confirmState === 'loading') {
      return;
    }

    setManualBarcode('');
    setPendingResult(null);
    setPendingBarcode('');
    detectedBarcodeRef.current = '';
    startScanner();
  }

  return (
    <CameraComposerView
      open={open}
      onClose={handleClose}
      title=""
      ariaLabel="Barcode Scanner"
      showHeader={false}
      variant="barcode"
      onCancel={handleClose}
      onConfirm={handleConfirm}
      confirmTitle="Confirm barcode"
      loadingTitle="Looking up…"
      successTitle="Ready"
      confirmState="idle"
      confirmDisabled={confirmDisabled}
      interactionLocked={statusText === STATUS.lookup || statusText === STATUS.scanning || confirmState === 'loading'}
      videoRef={videoRef}
      frozenFrame={frozenFrame}
      frozenFrameAlt="Detected barcode preview"
      status={statusText}
      statusContent={hasReadyResult ? <ScannerResultSummary result={pendingResult} /> : null}
      error={error}
      busy={scannerBusy || confirmState === 'loading'}
      unavailable={statusText === STATUS.unavailable}
      showFocusGuide={!hasReadyResult}
      showRetakeButton={Boolean(error && frozenFrame && !hasReadyResult && !scannerBusy && confirmState !== 'loading')}
      onRetake={handleRetakeScan}
      retakeTitle="Retake barcode scan"
      retakeDisabled={scannerBusy || confirmState === 'loading'}
      fallbackActionLabel={statusText === STATUS.unavailable ? 'Refresh camera' : ''}
      onFallbackAction={statusText === STATUS.unavailable ? handleRetakeScan : undefined}
      overlay={(
        <div className={styles.barcodeFieldOverlay}>
          <SearchField
            id="barcode-scanner-barcode-input"
            value={manualBarcode}
            onChange={handleManualBarcodeChange}
            onClear={() => handleManualBarcodeChange('')}
            placeholder="scan barcode or enter number"
            ariaLabel="Barcode"
            inputMode="numeric"
            pattern="[0-9]*"
            disabled={statusText === STATUS.lookup || statusText === STATUS.scanning || confirmState === 'loading'}
            variant="cameraOverlay"
          />
        </div>
      )}
    />
  );
}

async function buildBarcodeFoodImageDraft(file) {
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

function captureVideoFrameSnapshot(videoElement) {
  if (!videoElement || !videoElement.videoWidth || !videoElement.videoHeight) {
    return null;
  }

  const canvas = document.createElement('canvas');
  canvas.width = videoElement.videoWidth;
  canvas.height = videoElement.videoHeight;
  const context = canvas.getContext('2d', { alpha: false });

  if (!context) {
    return null;
  }

  context.drawImage(videoElement, 0, 0, canvas.width, canvas.height);

  try {
    const previewUrl = canvas.toDataURL('image/jpeg', 0.82);
    const blob = canvasToBlobSync(canvas, 'image/jpeg', 0.88);
    if (!blob) {
      return { previewUrl, file: null };
    }

    return {
      previewUrl,
      file: new File([blob], `barcode-frame-${Date.now()}.jpg`, { type: blob.type || 'image/jpeg' }),
    };
  } catch {
    return null;
  }
}

function canvasToBlobSync(canvas, mimeType, quality) {
  const dataUrl = canvas.toDataURL(mimeType, quality);
  const [header, payload] = dataUrl.split(',');
  if (!payload) return null;
  const binary = atob(payload);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  const contentType = /data:([^;]+)/.exec(header)?.[1] || mimeType;
  return new Blob([bytes], { type: contentType });
}
