import { useCallback, useEffect, useRef, useState } from 'react';
import { BrowserMultiFormatReader } from '@zxing/browser';

import BottomComposer from '../../components/ui/BottomComposer';
import ComposerActionBar from '../../components/ui/ComposerActionBar';
import SearchField from '../../components/ui/SearchField';
import { SharedFieldBlock } from '../../components/ui/SharedFormControls';
import { lookupBarcodeValue, normalizeScannerBarcode } from './scannerCaptureProcessors';
import {
  getScannerCameraErrorMessage,
  getScannerDeviceClass,
  startScannerCameraDecode,
} from './scannerCameraAccess';
import ScannerCameraPanel from './ScannerCameraPanel';
import styles from './BarcodeScannerComposer.module.css';

const STATUS = {
  starting: 'Starting camera…',
  ready: 'Ready to scan.',
  scanning: 'Scanning barcode…',
  lookup: 'Looking up product…',
  readyProduct: 'Product ready.',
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
  const [manualBarcode, setManualBarcode] = useState('');
  const [frozenFrame, setFrozenFrame] = useState('');
  const [pendingResult, setPendingResult] = useState(null);
  const [pendingBarcode, setPendingBarcode] = useState('');
  const [statusText, setStatusText] = useState(STATUS.ready);
  const [error, setError] = useState('');
  const [scannerBusy, setScannerBusy] = useState(false);
  const [cameraRetryAvailable, setCameraRetryAvailable] = useState(false);
  const [confirmState, setConfirmState] = useState('idle');

  const normalizedManualBarcode = normalizeScannerBarcode(manualBarcode);
  const hasReadyResult = Boolean(pendingResult && pendingBarcode && pendingBarcode === normalizedManualBarcode);
  const confirmDisabled = scannerBusy || confirmState === 'loading';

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

  const startScanner = useCallback(async function startScanner({ userAction = false } = {}) {
    const runId = scannerRunIdRef.current + 1;
    scannerRunIdRef.current = runId;

    stopScanner();
    setFrozenFrame('');
    setScannerBusy(true);
    setCameraRetryAvailable(false);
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
      setCameraRetryAvailable(false);
      setStatusText(STATUS.ready);
    } catch (cameraError) {
      if (scannerRunIdRef.current !== runId || !openRef.current) {
        return;
      }

      const scannerDevice = getScannerDeviceClass();
      const canRetryFromUserAction = scannerDevice === 'desktop';
      setScannerBusy(false);
      setCameraRetryAvailable(canRetryFromUserAction);
      setStatusText(STATUS.unavailable);
      setError(
        canRetryFromUserAction && !userAction
          ? 'Camera did not start. Select Start camera or enter barcode below.'
          : getScannerCameraErrorMessage(cameraError)
      );
    }
  }, [lookupDetectedBarcode, stopScanner]);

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
    setCameraRetryAvailable(false);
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

  function handleCameraRetry() {
    if (scannerBusy || confirmState === 'loading') {
      return;
    }

    startScanner({ userAction: true });
  }

  function handleClose() {
    if (confirmState === 'loading') {
      return;
    }

    stopScanner();
    onClose?.();
  }

  async function handleConfirm() {
    const barcode = normalizeScannerBarcode(manualBarcode);

    if (!barcode || barcode.length < 6) {
      setError('Enter a valid barcode.');
      return;
    }

    if (hasReadyResult) {
      setConfirmState('success');
      stopScanner();
      onResult?.(pendingResult);
      return;
    }

    setConfirmState('loading');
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
      setConfirmState('success');
      stopScanner();
      onResult?.(response.result);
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
          confirmState={confirmState}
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
          error={error}
          busy={scannerBusy || confirmState === 'loading'}
          unavailable={statusText === STATUS.unavailable}
          size="standard"
          videoLabel="Barcode camera preview"
          actionLabel={cameraRetryAvailable ? 'Start camera' : ''}
          onAction={handleCameraRetry}
          actionDisabled={scannerBusy || confirmState === 'loading'}
        >
          <div className={styles.scanFrame} aria-hidden="true" />
        </ScannerCameraPanel>

        <SharedFieldBlock
          label="Barcode"
          htmlFor="barcode-scanner-barcode-input"
          className={styles.barcodeField}
        >
          <SearchField
            id="barcode-scanner-barcode-input"
            value={manualBarcode}
            onChange={handleManualBarcodeChange}
            onClear={() => handleManualBarcodeChange('')}
            placeholder="Scan barcode or enter number"
            ariaLabel="Barcode"
            inputMode="numeric"
            pattern="[0-9]*"
            disabled={confirmState === 'loading'}
          />
        </SharedFieldBlock>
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

