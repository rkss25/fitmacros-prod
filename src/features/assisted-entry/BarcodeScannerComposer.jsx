import { useCallback, useEffect, useRef, useState } from 'react';
import { BrowserMultiFormatReader } from '@zxing/browser';

import BottomComposer from '../../components/ui/BottomComposer';
import ComposerActionBar from '../../components/ui/ComposerActionBar';
import SearchField from '../../components/ui/SearchField';
import { lookupBarcodeValue, normalizeScannerBarcode } from './scannerCaptureProcessors';
import {
  getCameraPermissionState,
  getScannerCameraErrorMessage,
  getScannerDeviceClass,
  startScannerCameraDecode,
} from './scannerCameraAccess';
import ScannerCameraPanel from './ScannerCameraPanel';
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
  const retryTimerRef = useRef(null);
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
    const frame = captureVideoFrame(videoRef.current);
    if (frame) {
      setFrozenFrame(frame);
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
      const response = await lookupBarcodeValue(barcode);

      if (!response.ok || !response.result) {
        setStatusText(STATUS.ready);
        setError(response.error || 'Product not found. Enter barcode manually or add food yourself.');
        return;
      }

      setPendingResult(response.result);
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

  const scheduleDesktopCameraRetry = useCallback(function scheduleDesktopCameraRetry() {
    if (getScannerDeviceClass() !== 'desktop') {
      return;
    }

    if (!openRef.current || scannerBusyRef.current || confirmStateRef.current === 'loading') {
      return;
    }

    if (statusTextRef.current !== STATUS.unavailable) {
      return;
    }

    window.clearTimeout(retryTimerRef.current);
    retryTimerRef.current = window.setTimeout(() => {
      if (!openRef.current || scannerBusyRef.current || confirmStateRef.current === 'loading') {
        return;
      }

      if (statusTextRef.current === STATUS.unavailable) {
        startScanner();
      }
    }, 180);
  }, [startScanner]);

  useEffect(() => {
    if (!open || getScannerDeviceClass() !== 'desktop') {
      return undefined;
    }

    let permissionStatus = null;
    let cancelled = false;

    async function watchCameraPermission() {
      const state = await getCameraPermissionState();

      if (cancelled || state !== 'granted') {
        return;
      }

      scheduleDesktopCameraRetry();
    }

    async function bindPermissionWatcher() {
      if (!navigator?.permissions?.query) {
        return;
      }

      try {
        permissionStatus = await navigator.permissions.query({ name: 'camera' });
        permissionStatus.onchange = () => {
          if (permissionStatus?.state === 'granted') {
            scheduleDesktopCameraRetry();
          }
        };
      } catch {
        permissionStatus = null;
      }
    }

    function handleVisibilityOrFocus() {
      if (document.visibilityState === 'hidden') {
        return;
      }

      watchCameraPermission();
    }

    bindPermissionWatcher();
    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    return () => {
      cancelled = true;
      if (permissionStatus) {
        permissionStatus.onchange = null;
      }
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      window.clearTimeout(retryTimerRef.current);
    };
  }, [open, scheduleDesktopCameraRetry]);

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
      return canPauseCamera()
        && [STATUS.paused, STATUS.unavailable].includes(statusTextRef.current);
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
      window.clearTimeout(retryTimerRef.current);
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
      window.clearTimeout(retryTimerRef.current);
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

    try {
      const response = await lookupBarcodeValue(barcode);

      if (!response.ok || !response.result) {
        setConfirmState('idle');
        setStatusText(STATUS.ready);
        setError(response.error || 'Product not found. Enter barcode manually or add food yourself.');
        return;
      }

      setPendingResult(response.result);
      setPendingBarcode(barcode);
      setStatusText(STATUS.readyProduct);
      setConfirmState('idle');
      stopScanner();
    } catch {
      setConfirmState('idle');
      setStatusText(STATUS.ready);
      setError('Product lookup failed. Try again or add food manually.');
    } finally {
      setScannerBusy(false);
    }
  }

  if (!open) {
    return null;
  }

  return (
    <BottomComposer
      open={open}
      onClose={handleClose}
      title="Barcode Scanner"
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
          onConfirm={handleConfirm}
          confirmTitle="Confirm barcode"
          loadingTitle="Looking up…"
          successTitle="Ready"
          confirmState="idle"
          confirmDisabled={confirmDisabled}
        />
      }
    >
      <div className={styles.panel}>
        <ScannerCameraPanel
          videoRef={videoRef}
          frozenFrame={frozenFrame}
          frozenFrameAlt="Detected barcode preview"
          status={statusText}
          statusContent={hasReadyResult ? <ScannerResultSummary result={pendingResult} /> : null}
          error={error}
          busy={scannerBusy || confirmState === 'loading'}
          unavailable={statusText === STATUS.unavailable}
          size="large"
          videoLabel="Barcode camera preview"
          interactiveContent
        >
          <div className={styles.scanFrame} aria-hidden="true" />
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
              disabled={confirmState === 'loading'}
              inputClassName={styles.barcodeInput}
            />
          </div>
        </ScannerCameraPanel>
      </div>
    </BottomComposer>
  );
}
function captureVideoFrame(videoElement) {
  if (!videoElement || !videoElement.videoWidth || !videoElement.videoHeight) {
    return '';
  }

  const canvas = document.createElement('canvas');
  canvas.width = videoElement.videoWidth;
  canvas.height = videoElement.videoHeight;
  const context = canvas.getContext('2d');

  if (!context) {
    return '';
  }

  context.drawImage(videoElement, 0, 0, canvas.width, canvas.height);

  try {
    return canvas.toDataURL('image/jpeg', 0.82);
  } catch {
    return '';
  }
}

