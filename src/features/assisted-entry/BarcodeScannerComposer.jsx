import { useCallback, useEffect, useRef, useState } from 'react';
import { BrowserMultiFormatReader } from '@zxing/browser';

import BottomComposer from '../../components/ui/BottomComposer';
import ComposerActionBar from '../../components/ui/ComposerActionBar';
import ComposerSectionCard from '../../components/ui/ComposerSectionCard';
import InlineNotice from '../../components/ui/InlineNotice';
import { appIcons } from '../../components/ui/appIcons';
import { lookupBarcodeValue, normalizeScannerBarcode } from './scannerCaptureProcessors';
import styles from './BarcodeScannerComposer.module.css';

const STATUS = {
  ready: 'Ready to scan.',
  scanning: 'Scanning barcode…',
  found: 'Barcode found.',
  lookup: 'Looking up product…',
  readyProduct: 'Product ready.',
  unavailable: 'Camera unavailable.',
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
  const [manualBarcode, setManualBarcode] = useState('');
  const [pendingResult, setPendingResult] = useState(null);
  const [pendingBarcode, setPendingBarcode] = useState('');
  const [statusText, setStatusText] = useState(STATUS.ready);
  const [error, setError] = useState('');
  const [scannerBusy, setScannerBusy] = useState(false);
  const [confirmState, setConfirmState] = useState('idle');

  const normalizedManualBarcode = normalizeScannerBarcode(manualBarcode);
  const hasReadyResult = Boolean(pendingResult && pendingBarcode && pendingBarcode === normalizedManualBarcode);
  const confirmDisabled = scannerBusy || confirmState === 'loading' || normalizedManualBarcode.length < 6;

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
    if (!open) {
      stopScanner();
      return undefined;
    }

    setManualBarcode('');
    setPendingResult(null);
    setPendingBarcode('');
    setStatusText(STATUS.ready);
    setError('');
    setScannerBusy(false);
    setConfirmState('idle');
    detectedBarcodeRef.current = '';

    const reader = new BrowserMultiFormatReader();
    readerRef.current = reader;
    let cancelled = false;

    function handleDecode(result) {
      const text = result?.getText?.();
      if (!text || cancelled) {
        return;
      }

      lookupDetectedBarcode(text);
    }

    const constraints = {
      audio: false,
      video: {
        facingMode: { ideal: 'environment' },
        width: { ideal: 1280 },
        height: { ideal: 720 },
      },
    };

    const decode = typeof reader.decodeFromConstraints === 'function'
      ? reader.decodeFromConstraints(constraints, videoRef.current, (result) => handleDecode(result))
      : reader.decodeFromVideoDevice(undefined, videoRef.current, (result) => handleDecode(result));

    Promise.resolve(decode)
      .then((controls) => {
        if (cancelled) {
          controls?.stop?.();
          return;
        }
        controlsRef.current = controls;
      })
      .catch(() => {
        if (!cancelled) {
          setStatusText(STATUS.unavailable);
          setError('Camera unavailable. Enter barcode manually.');
        }
      });

    return () => {
      cancelled = true;
      stopScanner();
    };
  }, [lookupDetectedBarcode, open, stopScanner]);

  function handleManualBarcodeChange(event) {
    const barcode = normalizeScannerBarcode(event.target.value);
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
        <div className={styles.statusRow} role="status" aria-live="polite">
          <span>{statusText}</span>
          {scannerBusy || confirmState === 'loading' ? (
            <span className={styles.spinner} aria-hidden="true" />
          ) : null}
        </div>

        {error ? (
          <InlineNotice variant="error" title="Barcode issue" description={error} />
        ) : null}

        <div className={styles.cameraShell}>
          <video
            ref={videoRef}
            className={styles.cameraPreview}
            autoPlay
            muted
            playsInline
            aria-label="Barcode camera preview"
          />
          <div className={styles.scanFrame} aria-hidden="true" />
        </div>

        <ComposerSectionCard icon={appIcons.quickLog.barcode} title="Manual barcode">
          <label className={styles.fieldLabel} htmlFor="barcode-scanner-manual-input">
            Barcode
          </label>
          <input
            id="barcode-scanner-manual-input"
            className={styles.textInput}
            inputMode="numeric"
            autoComplete="off"
            value={manualBarcode}
            onChange={handleManualBarcodeChange}
            placeholder="Enter barcode number"
            disabled={confirmState === 'loading'}
          />
        </ComposerSectionCard>
      </div>
    </BottomComposer>
  );
}
