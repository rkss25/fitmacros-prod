import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';

import type {
  CameraCaptureCapabilities,
  CameraCapturePreviewHandle,
  CameraCapturePreviewProps,
  CameraLensOption,
  CameraPermissionCapability,
  CameraPermissionSnapshot,
} from './cameraCapture.contract';

function toPermissionSnapshot(permission: {
  granted?: boolean;
  canAskAgain?: boolean;
} | null | undefined): CameraPermissionSnapshot {
  if (!permission) return null;
  return Object.freeze({
    granted: Boolean(permission.granted),
    canAskAgain: Boolean(permission.canAskAgain),
  });
}

function normalizeLensLabel(deviceType: string) {
  const value = deviceType.toLowerCase();
  if (value.includes('ultra')) return 'Ultra Wide';
  if (value.includes('tele')) return 'Tele';
  if (value.includes('true depth') || value.includes('truedepth')) return 'Front';
  if (value.includes('wide')) return 'Wide';
  return 'Camera';
}

function normalizeLensOptions(lenses: ReadonlyArray<string>): CameraLensOption[] {
  return lenses
    .map((id) => ({ id, label: normalizeLensLabel(id) }))
    .filter((item, index, array) => item.id && array.findIndex((candidate) => candidate.id === item.id) === index)
    .sort((a, b) => {
      const rank = (label: string) => label === 'Ultra Wide' ? 0 : label === 'Wide' ? 1 : label === 'Tele' ? 2 : 3;
      return rank(a.label) - rank(b.label);
    })
    .slice(0, 4);
}

export function useCameraCapturePermission(): CameraPermissionCapability {
  const [permission, requestPermission] = useCameraPermissions();

  return {
    permission: toPermissionSnapshot(permission),
    requestPermission: async () => toPermissionSnapshot(await requestPermission()),
  };
}

export const CameraCapturePreview = forwardRef<CameraCapturePreviewHandle, CameraCapturePreviewProps>(function CameraCapturePreview({
  mode,
  facing,
  selectedLens,
  flashEnabled,
  torchEnabled,
  scanEnabled,
  style,
  onReady,
  onError,
  onCapabilities,
  onBarcodeScanned,
}, forwardedRef) {
  const cameraRef = useRef<CameraView>(null);
  const mountedRef = useRef(true);
  const capabilityGenerationRef = useRef(0);
  const [ready, setReady] = useState(false);
  const callbacksRef = useRef({
    onReady,
    onError,
    onCapabilities,
    onBarcodeScanned,
  });

  useEffect(() => {
    callbacksRef.current = {
      onReady,
      onError,
      onCapabilities,
      onBarcodeScanned,
    };
  }, [onBarcodeScanned, onCapabilities, onError, onReady]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      capabilityGenerationRef.current += 1;
    };
  }, []);

  const emitCapabilities = useCallback(async () => {
    const generation = capabilityGenerationRef.current + 1;
    capabilityGenerationRef.current = generation;
    let lensOptions: CameraLensOption[] = [];
    if (ready && mode === 'photo' && Platform.OS === 'ios' && cameraRef.current) {
      try {
        lensOptions = normalizeLensOptions(await cameraRef.current.getAvailableLensesAsync());
      } catch {
        lensOptions = [];
      }
    }

    if (!mountedRef.current || capabilityGenerationRef.current !== generation) return;

    const defaultLensIndex = Math.max(0, lensOptions.findIndex((item) => item.label === 'Wide'));
    const capabilities: CameraCaptureCapabilities = {
      lensOptions,
      defaultLensId: lensOptions[defaultLensIndex]?.id,
      zoomOptions: [],
      photoFlashSupported: mode === 'photo',
    };
    callbacksRef.current.onCapabilities(capabilities);
  }, [mode, ready]);

  useEffect(() => {
    if (!ready) return;
    void emitCapabilities();
  }, [emitCapabilities, facing, ready]);

  useImperativeHandle(forwardedRef, () => ({
    async capturePhoto(quality = 0.9) {
      if (!cameraRef.current) throw new Error('Camera is not ready.');
      const photo = await cameraRef.current.takePictureAsync({ quality });
      if (!photo?.uri) throw new Error('Camera did not return a photo.');
      return photo.uri;
    },
    async captureBackdrop(quality = 0.72) {
      if (!cameraRef.current) return '';
      try {
        const photo = await cameraRef.current.takePictureAsync({ quality });
        return photo?.uri || '';
      } catch {
        return '';
      }
    },
    async applyZoom() {
      return false;
    },
  }), []);

  return (
    <CameraView
      ref={cameraRef}
      style={style}
      facing={facing}
      selectedLens={Platform.OS === 'ios' ? selectedLens : undefined}
      flash={mode === 'photo' && flashEnabled ? 'on' : 'off'}
      enableTorch={mode === 'barcode' && torchEnabled}
      zoom={0}
      onCameraReady={() => {
        setReady(true);
        callbacksRef.current.onReady();
      }}
      onMountError={(event) => {
        setReady(false);
        callbacksRef.current.onError(event.message || 'Camera unavailable');
      }}
      barcodeScannerSettings={mode === 'barcode' ? {
        barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e', 'code39', 'code93', 'code128', 'itf14', 'codabar'],
      } : undefined}
      onBarcodeScanned={mode === 'barcode' && scanEnabled
        ? (result) => callbacksRef.current.onBarcodeScanned?.(result.data)
        : undefined}
    />
  );
});
