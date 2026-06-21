import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import BottomComposer from '../../components/ui/BottomComposer';
import Button from '../../components/ui/Button';
import ComposerSectionCard from '../../components/ui/ComposerSectionCard';
import InlineNotice from '../../components/ui/InlineNotice';
import { optimizeFoodScanImage } from '../../lib/images/optimizeFoodScanImage';
import { appIcons } from '../../components/ui/appIcons';
import { blobToBase64, estimateFoodPhoto, lookupBarcodeProduct } from './scannerApi';
import { decodeBarcodeFromImageFile } from './barcodeImageDecoder';
import styles from './FoodScannerComposer.module.css';

const ManualIcon = appIcons.actions.editLine;
const BarcodeIcon = appIcons.quickLog.system;
const ScanIcon = appIcons.profile.camera;
const RetryIcon = appIcons.controls.confirm;

function normalizeBarcode(value) {
  return String(value || '').replace(/[^0-9]/g, '').slice(0, 32);
}

function buildResultPayload(payload, type) {
  const result = payload?.result || payload?.product || payload?.estimate || null;
  return result ? { ...result, type } : null;
}

function getCaptureFile(captureRequest, mode) {
  if (!captureRequest || captureRequest.mode !== mode || !captureRequest.file) {
    return null;
  }

  return captureRequest.file;
}

export default function FoodScannerComposer({
  open,
  mode = 'barcode',
  captureRequest = null,
  onRequestCapture,
  onClose,
  onResult,
  onManualEntry,
}) {
  const [error, setError] = useState('');
  const [manualBarcode, setManualBarcode] = useState('');
  const [manualMode, setManualMode] = useState(false);
  const [status, setStatus] = useState('idle');
  const [statusTitle, setStatusTitle] = useState('');
  const [statusDescription, setStatusDescription] = useState('');
  const processedCaptureKeyRef = useRef('');

  const isBarcode = mode === 'barcode';
  const isProcessing = status === 'processing';
  const title = isBarcode ? 'Barcode scanner' : 'Food scanner';
  const subtitle = isBarcode
    ? 'Capture a barcode photo or enter the number manually.'
    : 'Take a food photo. Analysis starts as soon as the photo is accepted.';

  const privacyCopy = useMemo(() => {
    if (isBarcode) {
      return 'Barcode lookups send only the barcode value to look up product nutrition.';
    }

    return 'Food photos are compressed before analysis, processed for an estimate, and are not stored by fitmacros in this flow.';
  }, [isBarcode]);

  const resetScannerState = useCallback(function resetScannerState() {
    setError('');
    setManualBarcode('');
    setManualMode(false);
    setStatus('idle');
    setStatusTitle('');
    setStatusDescription('');
  }, []);

  useEffect(() => {
    if (open) {
      return;
    }

    processedCaptureKeyRef.current = '';
    resetScannerState();
  }, [open, resetScannerState]);

  function handleClose() {
    if (isProcessing) {
      return;
    }

    onClose?.();
  }

  const handleBarcodeLookup = useCallback(async function handleBarcodeLookup(rawBarcode) {
    const barcode = normalizeBarcode(rawBarcode);

    if (!barcode || barcode.length < 6) {
      setStatus('idle');
      setError('Enter a valid barcode.');
      setManualMode(true);
      return;
    }

    setError('');
    setManualMode(false);
    setStatus('processing');
    setStatusTitle('Looking up barcode…');
    setStatusDescription('Checking product nutrition so you can review it before logging.');

    const response = await lookupBarcodeProduct(barcode);

    if (!response.ok) {
      setStatus('idle');
      setManualMode(true);
      setManualBarcode(barcode);
      setError(response.error || 'Product was not found. Enter details manually.');
      if (response.result) {
        onResult?.({ ...response.result, barcode, type: 'barcode' });
      }
      return;
    }

    const result = buildResultPayload(response.payload, 'barcode');

    if (!result) {
      setStatus('idle');
      setManualMode(true);
      setManualBarcode(barcode);
      setError('Product was not found. Enter details manually.');
      return;
    }

    setStatus('success');
    onResult?.({ ...result, barcode, type: 'barcode' });
  }, [onResult]);

  const handleBarcodePhoto = useCallback(async function handleBarcodePhoto(file) {
    setError('');
    setManualMode(false);
    setStatus('processing');
    setStatusTitle('Reading barcode…');
    setStatusDescription('Use a clear, straight barcode photo. Manual entry is available if it cannot be read.');

    try {
      const barcode = normalizeBarcode(await decodeBarcodeFromImageFile(file));

      if (!barcode) {
        setStatus('idle');
        setManualMode(true);
        setError('Barcode was not readable. Retake the photo or enter the number manually.');
        return;
      }

      await handleBarcodeLookup(barcode);
    } catch (processingError) {
      setStatus('idle');
      setManualMode(true);
      setError(processingError?.message || 'Unable to read this barcode.');
    }
  }, [handleBarcodeLookup]);

  const handleFoodPhoto = useCallback(async function handleFoodPhoto(file) {
    setError('');
    setManualMode(false);
    setStatus('processing');
    setStatusTitle('Analyzing food…');
    setStatusDescription('Estimating calories and macros from the compressed photo.');

    try {
      const optimizedImage = await optimizeFoodScanImage(file);
      const imageBase64 = await blobToBase64(optimizedImage.blob);
      const response = await estimateFoodPhoto({
        imageBase64,
        contentType: optimizedImage.contentType,
        width: optimizedImage.width,
        height: optimizedImage.height,
        sizeBytes: optimizedImage.sizeBytes,
      });

      if (!response.ok) {
        setStatus('idle');
        setError(response.error || 'Unable to estimate this photo.');
        return;
      }

      const result = buildResultPayload(response.payload, 'food_photo');

      if (!result) {
        setStatus('idle');
        setError('Unable to estimate this photo.');
        return;
      }

      setStatus('success');
      onResult?.({ ...result, type: 'food_photo' });
    } catch (processingError) {
      setStatus('idle');
      setError(processingError?.message || 'Unable to process this photo.');
    }
  }, [onResult]);

  useEffect(() => {
    if (!open || !captureRequest?.key || processedCaptureKeyRef.current === captureRequest.key) {
      return;
    }

    const file = getCaptureFile(captureRequest, mode);
    if (!file) {
      return;
    }

    processedCaptureKeyRef.current = captureRequest.key;

    if (mode === 'barcode') {
      handleBarcodePhoto(file);
      return;
    }

    handleFoodPhoto(file);
  }, [captureRequest, handleBarcodePhoto, handleFoodPhoto, mode, open]);

  function handleRetake() {
    if (isProcessing) {
      return;
    }

    setError('');
    setManualMode(false);
    onRequestCapture?.(mode);
  }

  function handleManualBarcodeSubmit() {
    handleBarcodeLookup(manualBarcode);
  }

  if (!open) {
    return null;
  }

  return (
    <BottomComposer
      open={open}
      onClose={handleClose}
      title={title}
      subtitle={subtitle}
      width="460px"
      surface="card"
      showCloseButton={false}
      closeOnBackdrop={false}
      headerAlign="center"
    >
      <div className={styles.panel}>
        <InlineNotice
          variant={isBarcode ? 'info' : 'warning'}
          title={isBarcode ? 'Review before logging' : 'Estimate only'}
          description={isBarcode ? privacyCopy : `${privacyCopy} Image estimates may be inaccurate.`}
        />

        {isProcessing ? (
          <div className={styles.processingPanel} role="status" aria-live="polite">
            <span className={styles.spinner} aria-hidden="true" />
            <div className={styles.processingCopy}>
              <div className={styles.processingTitle}>{statusTitle}</div>
              <p className={styles.processingDescription}>{statusDescription}</p>
            </div>
          </div>
        ) : null}

        {error ? (
          <InlineNotice variant="error" title="Scanner issue" description={error} />
        ) : null}

        {isBarcode ? (
          <ComposerSectionCard icon={BarcodeIcon} title="Barcode">
            <div className={styles.capturePanel}>
              <p className={styles.captureCopy}>
                Take a clear photo of the barcode, or enter the number manually if the camera cannot read it.
              </p>
              <div className={styles.actionRow}>
                <Button variant="primary" onClick={handleRetake} disabled={isProcessing} compact>
                  <RetryIcon size={16} strokeWidth={2.1} />
                  Open camera
                </Button>
                <Button variant="secondary" onClick={() => setManualMode((value) => !value)} disabled={isProcessing} compact>
                  <ManualIcon size={16} strokeWidth={2.1} />
                  Enter barcode
                </Button>
              </div>
            </div>

            {manualMode ? (
              <div className={styles.manualBarcodePanel}>
                <label className={styles.fieldLabel} htmlFor="manual-barcode">Barcode</label>
                <input
                  id="manual-barcode"
                  className={styles.textInput}
                  inputMode="numeric"
                  value={manualBarcode}
                  onChange={(event) => setManualBarcode(normalizeBarcode(event.target.value))}
                  placeholder="Enter barcode number"
                  disabled={isProcessing}
                />
                <div className={styles.actionRow}>
                  <Button variant="primary" onClick={handleManualBarcodeSubmit} disabled={isProcessing} compact>
                    Look up
                  </Button>
                  {onManualEntry ? (
                    <Button variant="ghost" onClick={onManualEntry} disabled={isProcessing} compact>
                      Manual food
                    </Button>
                  ) : null}
                </div>
              </div>
            ) : null}
          </ComposerSectionCard>
        ) : (
          <ComposerSectionCard icon={ScanIcon} title="Food photo">
            <div className={styles.capturePanel}>
              <p className={styles.captureCopy}>
                Use the device camera to capture the meal. Once the photo is accepted, analysis starts automatically.
              </p>
              <div className={styles.actionRow}>
                <Button variant="primary" onClick={handleRetake} disabled={isProcessing} compact>
                  <ScanIcon size={16} strokeWidth={2.1} />
                  Open camera
                </Button>
              </div>
            </div>
          </ComposerSectionCard>
        )}

        <div className={styles.footerActions}>
          {onManualEntry ? (
            <Button variant="ghost" onClick={onManualEntry} disabled={isProcessing}>
              Manual entry
            </Button>
          ) : null}
          <Button variant="secondary" onClick={handleClose} disabled={isProcessing}>
            Cancel
          </Button>
        </div>
      </div>
    </BottomComposer>
  );
}
