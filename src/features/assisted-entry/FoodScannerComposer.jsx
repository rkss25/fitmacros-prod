import { useCallback, useEffect, useMemo, useState } from 'react';

import BottomComposer from '../../components/ui/BottomComposer';
import Button from '../../components/ui/Button';
import ComposerSectionCard from '../../components/ui/ComposerSectionCard';
import InlineNotice from '../../components/ui/InlineNotice';
import { optimizeFoodScanImage } from '../../lib/images/optimizeFoodScanImage';
import { appIcons } from '../../components/ui/appIcons';
import { blobToBase64, estimateFoodPhoto, lookupBarcodeProduct } from './scannerApi';
import FoodScannerCamera from './FoodScannerCamera';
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

export default function FoodScannerComposer({
  open,
  mode = 'barcode',
  onClose,
  onResult,
  onManualEntry,
}) {
  const [cameraKey, setCameraKey] = useState(0);
  const [error, setError] = useState('');
  const [manualBarcode, setManualBarcode] = useState('');
  const [manualMode, setManualMode] = useState(false);
  const [status, setStatus] = useState('idle');
  const [capturedPhoto, setCapturedPhoto] = useState(null);
  const [capturedPreviewUrl, setCapturedPreviewUrl] = useState('');

  const isBarcode = mode === 'barcode';
  const isProcessing = status === 'processing';
  const title = isBarcode ? 'Barcode scanner' : 'Food scanner';
  const subtitle = isBarcode
    ? 'Scan a packaged food barcode or enter it manually.'
    : 'Take a food photo. You can edit the estimate before saving.';

  const privacyCopy = useMemo(() => {
    if (isBarcode) {
      return 'Barcode lookups send only the barcode value to look up product nutrition.';
    }

    return 'Food photos are compressed before analysis, processed for an estimate, and are not stored by fitmacros in this flow.';
  }, [isBarcode]);

  useEffect(() => {
    if (open) {
      return undefined;
    }

    setError('');
    setManualBarcode('');
    setManualMode(false);
    setStatus('idle');
    setCapturedPhoto(null);
    if (capturedPreviewUrl) {
      URL.revokeObjectURL(capturedPreviewUrl);
      setCapturedPreviewUrl('');
    }

    return undefined;
  }, [capturedPreviewUrl, open]);

  useEffect(() => {
    return () => {
      if (capturedPreviewUrl) {
        URL.revokeObjectURL(capturedPreviewUrl);
      }
    };
  }, [capturedPreviewUrl]);

  function handleClose() {
    if (isProcessing) {
      return;
    }

    onClose?.();
  }

  const handleBarcodeLookup = useCallback(async function handleBarcodeLookup(rawBarcode) {
    const barcode = normalizeBarcode(rawBarcode);

    if (!barcode || barcode.length < 6) {
      setError('Enter a valid barcode.');
      setManualMode(true);
      return;
    }

    setError('');
    setStatus('processing');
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

  async function handleAnalyzePhoto() {
    if (!capturedPhoto) {
      setError('Take a food photo first.');
      return;
    }

    setError('');
    setStatus('processing');

    try {
      const optimizedImage = await optimizeFoodScanImage(capturedPhoto);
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
  }

  const handlePhotoCaptured = useCallback(function handlePhotoCaptured(blob) {
    if (capturedPreviewUrl) {
      URL.revokeObjectURL(capturedPreviewUrl);
    }

    setCapturedPhoto(blob);
    setCapturedPreviewUrl(URL.createObjectURL(blob));
    setError('');
  }, [capturedPreviewUrl]);

  function handleRetakePhoto() {
    if (capturedPreviewUrl) {
      URL.revokeObjectURL(capturedPreviewUrl);
    }
    setCapturedPhoto(null);
    setCapturedPreviewUrl('');
    setError('');
    setCameraKey((value) => value + 1);
  }

  const handleCameraError = useCallback(function handleCameraError(message) {
    setError(message || 'Unable to use camera.');
    if (isBarcode) {
      setManualMode(true);
    }
  }, [isBarcode]);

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

        {error ? (
          <InlineNotice variant="error" title="Scanner issue" description={error} />
        ) : null}

        {isBarcode ? (
          <ComposerSectionCard icon={BarcodeIcon} title="Barcode">
            {!manualMode ? (
              <>
                <FoodScannerCamera
                  key={`barcode-${cameraKey}`}
                  mode="barcode"
                  active={open && isBarcode && !manualMode && !isProcessing}
                  disabled={isProcessing}
                  onBarcodeDetected={handleBarcodeLookup}
                  onError={handleCameraError}
                />
                <div className={styles.actionRow}>
                  <Button variant="secondary" onClick={() => setManualMode(true)} disabled={isProcessing} compact>
                    <ManualIcon size={16} strokeWidth={2.1} />
                    Enter barcode
                  </Button>
                  <Button variant="ghost" onClick={() => setCameraKey((value) => value + 1)} disabled={isProcessing} compact>
                    <RetryIcon size={16} strokeWidth={2.1} />
                    Retry
                  </Button>
                </div>
              </>
            ) : (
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
                  <Button variant="primary" onClick={() => handleBarcodeLookup(manualBarcode)} disabled={isProcessing} compact>
                    {isProcessing ? 'Looking up…' : 'Look up'}
                  </Button>
                  <Button variant="secondary" onClick={() => { setManualMode(false); setError(''); setCameraKey((value) => value + 1); }} disabled={isProcessing} compact>
                    Use camera
                  </Button>
                  {onManualEntry ? (
                    <Button variant="ghost" onClick={onManualEntry} disabled={isProcessing} compact>
                      Manual food
                    </Button>
                  ) : null}
                </div>
              </div>
            )}
          </ComposerSectionCard>
        ) : (
          <ComposerSectionCard icon={ScanIcon} title="Food photo">
            {capturedPreviewUrl ? (
              <div className={styles.previewPanel}>
                <img src={capturedPreviewUrl} alt="Captured food preview" className={styles.photoPreview} />
                <div className={styles.actionRow}>
                  <Button variant="primary" onClick={handleAnalyzePhoto} disabled={isProcessing} compact>
                    {isProcessing ? 'Analyzing…' : 'Analyze photo'}
                  </Button>
                  <Button variant="secondary" onClick={handleRetakePhoto} disabled={isProcessing} compact>
                    Retake
                  </Button>
                </div>
              </div>
            ) : (
              <FoodScannerCamera
                key={`photo-${cameraKey}`}
                mode="food_photo"
                active={open && !isBarcode && !isProcessing}
                disabled={isProcessing}
                onPhotoCaptured={handlePhotoCaptured}
                onError={handleCameraError}
              />
            )}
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
