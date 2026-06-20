import { useEffect, useRef, useState } from 'react';
import { BrowserMultiFormatReader } from '@zxing/browser';

import Button from '../../components/ui/Button';
import { appIcons } from '../../components/ui/appIcons';
import styles from './FoodScannerComposer.module.css';

const CaptureIcon = appIcons.profile.camera;

function getCameraUnavailableMessage() {
  if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
    return 'Camera is not available on this device.';
  }

  return 'Unable to open camera.';
}

function normalizeCameraError(error) {
  const name = String(error?.name || '').toLowerCase();

  if (name.includes('notallowed') || name.includes('permission')) {
    return 'Camera permission was denied.';
  }

  if (name.includes('notfound') || name.includes('overconstrained')) {
    return 'No camera was found.';
  }

  return getCameraUnavailableMessage();
}

export default function FoodScannerCamera({
  mode,
  active = false,
  disabled = false,
  onBarcodeDetected,
  onPhotoCaptured,
  onError,
}) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const controlsRef = useRef(null);
  const detectedRef = useRef(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!active || disabled) {
      return undefined;
    }

    let cancelled = false;
    detectedRef.current = false;
    setReady(false);

    async function startCamera() {
      if (mode === 'barcode') {
        try {
          const reader = new BrowserMultiFormatReader();
          const controls = await reader.decodeFromVideoDevice(
            undefined,
            videoRef.current,
            (result) => {
              const text = result?.getText?.() || '';
              if (!text || detectedRef.current) {
                return;
              }

              detectedRef.current = true;
              controlsRef.current?.stop?.();
              onBarcodeDetected?.(text);
            }
          );

          if (cancelled) {
            controls.stop?.();
            return;
          }

          controlsRef.current = controls;
          setReady(true);
        } catch (error) {
          if (!cancelled) {
            onError?.(normalizeCameraError(error));
          }
        }
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            facingMode: { ideal: 'environment' },
            width: { ideal: 1280 },
            height: { ideal: 960 },
          },
        });

        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play?.();
        }
        setReady(true);
      } catch (error) {
        if (!cancelled) {
          onError?.(normalizeCameraError(error));
        }
      }
    }

    startCamera();

    return () => {
      cancelled = true;
      controlsRef.current?.stop?.();
      controlsRef.current = null;
      streamRef.current?.getTracks?.().forEach((track) => track.stop());
      streamRef.current = null;
      setReady(false);
    };
  }, [active, disabled, mode, onBarcodeDetected, onError]);

  async function handleCapture() {
    const video = videoRef.current;

    if (!video || !ready) {
      onError?.('Camera is not ready yet.');
      return;
    }

    const width = video.videoWidth || 1280;
    const height = video.videoHeight || 960;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d', { alpha: false });

    if (!context) {
      onError?.('Unable to capture this photo.');
      return;
    }

    context.drawImage(video, 0, 0, width, height);
    const blob = await new Promise((resolve) => {
      canvas.toBlob(resolve, 'image/jpeg', 0.9);
    });

    if (!blob) {
      onError?.('Unable to capture this photo.');
      return;
    }

    onPhotoCaptured?.(blob);
  }

  return (
    <div className={styles.cameraShell} data-ready={ready ? 'true' : 'false'}>
      <video
        ref={videoRef}
        className={styles.cameraVideo}
        muted
        playsInline
        autoPlay
        aria-label={mode === 'barcode' ? 'Barcode camera preview' : 'Food photo camera preview'}
      />
      {!ready ? <div className={styles.cameraStatus}>Opening camera…</div> : null}
      {mode === 'barcode' && ready ? (
        <div className={styles.scanFrame} aria-hidden="true" />
      ) : null}
      {mode === 'food_photo' ? (
        <div className={styles.cameraActions}>
          <Button
            variant="primary"
            onClick={handleCapture}
            disabled={!ready || disabled}
            compact
          >
            <CaptureIcon size={16} strokeWidth={2.2} />
            Take photo
          </Button>
        </div>
      ) : null}
    </div>
  );
}
