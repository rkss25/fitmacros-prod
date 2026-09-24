import ScannerSurface from '../universal/ScannerSurface';
import { useEffect, useRef, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { CameraView, type CameraType } from 'expo-camera';

import { Button, ComposerContent, ComposerShell, Text } from '@/components/primitives';
import { spacingTokens } from '@/design/tokens';
import { triggerNativeHaptic } from '@/platform/haptics/hapticsService.native';
import { NativeScannerResultCard } from './NativeScannerResultCard';
import { estimateNativeFoodPhoto, type NativeScannerResult } from './scannerNativeProcessing';
import { prepareNativeFoodScanPhoto } from './nativeFoodPhotoPreparation';
import { useNativeCameraLifecycle } from './useNativeCameraLifecycle';

type Props = {
  open: boolean;
  onClose: () => void;
  onResult: (result: NativeScannerResult) => void;
};

export function MealScannerNativeComposer({ open, onClose, onResult }: Props) {
  const cameraRef = useRef<CameraView | null>(null);
  const requestIdRef = useRef(0);
  const { permission, requestPermission, openSettings, appActive, canUseCamera } = useNativeCameraLifecycle(open);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [cameraError, setCameraError] = useState('');
  const [capturedUri, setCapturedUri] = useState('');
  const [pendingResult, setPendingResult] = useState<NativeScannerResult | null>(null);
  const [torch, setTorch] = useState(false);
  const [zoom, setZoom] = useState(0);
  const [facing, setFacing] = useState<CameraType>('back');

  useEffect(() => {
    requestIdRef.current += 1;
    if (!open) return;
    setBusy(false);
    setError('');
    setCameraError('');
    setCapturedUri('');
    setPendingResult(null);
    setTorch(false);
    setZoom(0);
    setFacing('back');
  }, [open]);

  async function captureAndEstimate() {
    if (!cameraRef.current || busy || !canUseCamera) return;
    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;
    setBusy(true);
    setError('');
    setPendingResult(null);
    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.72 });
      if (!photo?.uri) throw new Error('Camera did not return a photo.');
      if (requestIdRef.current !== requestId) return;
      setCapturedUri(photo.uri);
      const prepared = await prepareNativeFoodScanPhoto(photo.uri);
      if (requestIdRef.current !== requestId) return;
      setCapturedUri(prepared.display.uri);
      const response = await estimateNativeFoodPhoto({
        imageBase64: prepared.scan.imageBase64,
        contentType: prepared.scan.contentType,
        width: prepared.scan.width,
        height: prepared.scan.height,
        sizeBytes: prepared.scan.sizeBytes,
      });
      if (requestIdRef.current !== requestId) return;
      if (!response.ok || !response.result) {
        setError(response.error || 'Unable to estimate this meal photo. Try again or use Manual.');
        return;
      }
      setPendingResult({
        ...(response.result as NativeScannerResult),
        foodImage: {
          source: 'pending_upload',
          previewUrl: prepared.display.uri,
          contentType: prepared.display.contentType,
          width: prepared.display.width,
          height: prepared.display.height,
          sizeBytes: prepared.display.sizeBytes,
        },
        pendingFoodImage: {
          uri: prepared.display.uri,
          imageBase64: prepared.display.imageBase64,
          contentType: prepared.display.contentType,
          width: prepared.display.width,
          height: prepared.display.height,
          sizeBytes: prepared.display.sizeBytes,
          thumbnailBase64: prepared.thumbnail.imageBase64,
          thumbnailContentType: prepared.thumbnail.contentType,
          thumbnailWidth: prepared.thumbnail.width,
          thumbnailHeight: prepared.thumbnail.height,
          thumbnailSizeBytes: prepared.thumbnail.sizeBytes,
        },
      });
      void triggerNativeHaptic('success');
    } catch (caught) {
      if (requestIdRef.current !== requestId) return;
      setError(String((caught as Error | null)?.message || 'Unable to capture this meal.'));
    } finally {
      if (requestIdRef.current === requestId) setBusy(false);
    }
  }

  function retake() {
    requestIdRef.current += 1;
    setBusy(false);
    setError('');
    setCapturedUri('');
    setPendingResult(null);
  }

  function useResult() {
    if (!pendingResult) return;
    onResult(pendingResult);
    onClose();
  }

  const denied = permission && !permission.granted;
  const showLiveCamera = canUseCamera && !capturedUri;

  return <ScannerSurface open={open} mode="meal" onClose={onClose}
    preview={showLiveCamera ? <CameraView ref={cameraRef} accessibilityLabel="Meal scanner camera preview" style={StyleSheet.absoluteFill} facing={facing} enableTorch={torch && facing === 'back'} zoom={zoom} onMountError={event => setCameraError(String(event?.message || 'Camera unavailable.'))} /> : capturedUri ? <Image source={{ uri: capturedUri }} accessibilityLabel="Captured meal preview" style={StyleSheet.absoluteFill} resizeMode="cover" /> : null}
    status={!appActive ? 'Camera paused while fitmacros is in the background.' : denied ? 'Allow camera access to scan a meal.' : ''}
    error={error || cameraError} busy={busy} result={pendingResult}
    onConfirm={pendingResult ? useResult : () => { void captureAndEstimate(); }} confirmDisabled={!pendingResult && !showLiveCamera}
    onRetake={capturedUri ? retake : undefined}
    permissionAction={denied ? { label: permission?.canAskAgain ? 'Allow camera' : 'Open settings', onPress: () => { if (permission?.canAskAgain) void requestPermission(); else void openSettings(); } } : undefined}
    cameraActions={showLiveCamera ? [{ label: 'Flip', onPress: () => setFacing(value => value === 'back' ? 'front' : 'back') }, { label: torch ? 'Torch off' : 'Torch on', onPress: () => setTorch(value => !value), disabled: facing !== 'back' }, { label: 'Zoom −', onPress: () => setZoom(value => Math.max(0, value - 0.1)) }, { label: 'Zoom +', onPress: () => setZoom(value => Math.min(1, value + 0.1)) }] : []} />;

}

const styles = StyleSheet.create({
  cameraFrame: { width: '100%', aspectRatio: 4 / 3, overflow: 'hidden', borderRadius: 16, backgroundColor: '#000' },
  preview: { width: '100%', aspectRatio: 4 / 3, borderRadius: 16, backgroundColor: '#000' },
  stack: { gap: spacingTokens.sm },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacingTokens.sm, justifyContent: 'flex-end' },
});
