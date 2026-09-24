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

  return (
    <ComposerShell open={open} title="Meal Scanner" onClose={onClose} dragToDismiss={!busy}>
      <ComposerContent>
        {showLiveCamera ? (
          <View style={styles.cameraFrame}>
            <CameraView
              ref={cameraRef}
              accessibilityLabel="Meal scanner camera preview"
              style={StyleSheet.absoluteFill}
              facing={facing}
              enableTorch={torch && facing === 'back'}
              zoom={zoom}
              onMountError={(event) => setCameraError(String(event?.message || 'Camera unavailable.'))}
            />
          </View>
        ) : null}
        {capturedUri ? <Image source={{ uri: capturedUri }} accessibilityLabel="Captured meal preview" style={styles.preview} resizeMode="cover" /> : null}

        {!appActive && open ? <Text tone="secondary">Camera paused while fitmacros is in the background.</Text> : null}
        {denied ? (
          <View style={styles.stack}>
            <Text tone="secondary">Camera permission is required for Meal Scan.</Text>
            {permission?.canAskAgain ? <Button variant="secondary" onPress={() => void requestPermission()}>Allow camera</Button> : <Button variant="secondary" onPress={() => void openSettings()}>Open settings</Button>}
          </View>
        ) : null}
        {cameraError ? <Text tone="danger" accessibilityRole="alert">{cameraError}</Text> : null}
        {busy ? <Text tone="secondary">Estimating meal…</Text> : null}
        {error ? <Text tone="danger" accessibilityRole="alert">{error}</Text> : null}
        <NativeScannerResultCard result={pendingResult} />

        {showLiveCamera ? (
          <>
            <View style={styles.actions}>
              <Button size="small" variant="secondary" onPress={() => setFacing((value) => value === 'back' ? 'front' : 'back')}>Flip</Button>
              {facing === 'back' ? <Button size="small" variant="secondary" onPress={() => setTorch((value) => !value)}>{torch ? 'Torch off' : 'Torch on'}</Button> : null}
              <Button size="small" variant="secondary" onPress={() => setZoom((value) => Math.max(0, Math.round((value - 0.1) * 10) / 10))}>Zoom −</Button>
              <Button size="small" variant="secondary" onPress={() => setZoom((value) => Math.min(1, Math.round((value + 0.1) * 10) / 10))}>Zoom +</Button>
            </View>
            <Button fullWidth disabled={busy} onPress={() => void captureAndEstimate()}>{busy ? 'Estimating…' : 'Capture meal'}</Button>
          </>
        ) : null}

        {capturedUri && !pendingResult ? <Button variant="secondary" disabled={busy} onPress={retake}>Retake</Button> : null}
        {pendingResult ? (
          <View style={styles.actions}>
            <Button variant="secondary" onPress={retake}>Retake</Button>
            <Button onPress={useResult}>Use estimate</Button>
          </View>
        ) : null}
      </ComposerContent>
    </ComposerShell>
  );
}

const styles = StyleSheet.create({
  cameraFrame: { width: '100%', aspectRatio: 4 / 3, overflow: 'hidden', borderRadius: 16, backgroundColor: '#000' },
  preview: { width: '100%', aspectRatio: 4 / 3, borderRadius: 16, backgroundColor: '#000' },
  stack: { gap: spacingTokens.sm },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacingTokens.sm, justifyContent: 'flex-end' },
});
