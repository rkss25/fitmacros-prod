import { createElement, forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { CameraView, useCameraPermissions } from 'expo-camera';

import { buildCameraZoomPresets, getCameraTorchState, runCameraCaptureFlash } from '@/components/ui/cameraHardwareControls';
import { captureFoodScanImageFileFromVideo } from '@/lib/images/imageUtility';

import cameraService from './cameraService.web';
import type {
  CameraCaptureCapabilities,
  CameraCapturePreviewHandle,
  CameraCapturePreviewProps,
  CameraPermissionCapability,
  CameraPermissionSnapshot,
  CameraZoomOption,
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

function buildZoomOptions(capability: any): CameraZoomOption[] {
  if (!capability?.supported || capability.max <= capability.min) return [];

  return buildCameraZoomPresets(capability, capability.current).map((preset: { label: string; value: number }) => ({
    id: `zoom-${preset.value}`,
    label: preset.label.replace('x', '×'),
    zoomValue: preset.value,
  }));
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
  const videoRef = useRef<any>(null);
  const sessionRef = useRef<any>(null);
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
    if (mode !== 'photo') {
      sessionRef.current?.stop?.();
      sessionRef.current = null;
      return undefined;
    }

    const startCamera = cameraService.implementation?.startScannerCameraStream;
    const getZoomCapabilities = cameraService.implementation?.getScannerCameraZoomCapabilities;
    if (!startCamera || !getZoomCapabilities) {
      callbacksRef.current.onError('Camera unavailable');
      return undefined;
    }

    let active = true;

    void (async () => {
      try {
        const session = await startCamera({
          videoElement: videoRef.current,
          facingMode: facing === 'back' ? 'environment' : 'user',
        });
        if (!active) {
          session?.stop?.();
          return;
        }

        sessionRef.current = session;
        const zoomCapability = getZoomCapabilities(session.stream);
        const zoomOptions = buildZoomOptions(zoomCapability);
        const nearestIndex = Math.max(0, zoomOptions.findIndex((option) => Math.abs(option.zoomValue - zoomCapability.current) < 0.05));
        const flashSupported = Boolean(getCameraTorchState(session.stream).supported);
        const capabilities: CameraCaptureCapabilities = {
          lensOptions: [],
          zoomOptions,
          defaultZoomId: zoomOptions[nearestIndex]?.id || zoomOptions[0]?.id,
          photoFlashSupported: flashSupported,
        };
        callbacksRef.current.onCapabilities(capabilities);
        callbacksRef.current.onReady();
      } catch (error) {
        if (!active) return;
        callbacksRef.current.onError(String((error as Error | null)?.message || 'Camera unavailable'));
      }
    })();

    return () => {
      active = false;
      sessionRef.current?.stop?.();
      sessionRef.current = null;
    };
  }, [facing, mode]);

  useImperativeHandle(forwardedRef, () => ({
    async capturePhoto() {
      if (mode === 'photo') {
        const session = sessionRef.current;
        const videoElement = videoRef.current;
        if (!session?.stream || !videoElement) throw new Error('Camera is not ready.');
        const file = await runCameraCaptureFlash(
          session.stream,
          flashEnabled && Boolean(getCameraTorchState(session.stream).supported),
          () => captureFoodScanImageFileFromVideo(videoElement),
        );
        return URL.createObjectURL(file);
      }

      if (!cameraRef.current) throw new Error('Camera is not ready.');
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.9 });
      if (!photo?.uri) throw new Error('Camera did not return a photo.');
      return photo.uri;
    },
    async captureBackdrop(quality = 0.72) {
      if (mode === 'photo') return '';
      if (!cameraRef.current) return '';
      try {
        const photo = await cameraRef.current.takePictureAsync({ quality });
        return photo?.uri || '';
      } catch {
        return '';
      }
    },
    async applyZoom(value: number) {
      const stream = sessionRef.current?.stream;
      const applyZoom = cameraService.implementation?.applyScannerCameraZoom;
      if (!stream || !applyZoom) return false;
      return applyZoom(stream, value);
    },
  }), [flashEnabled, mode]);

  if (mode === 'photo') {
    return createElement('video', {
      ref: videoRef,
      autoPlay: true,
      muted: true,
      playsInline: true,
      'aria-label': 'Photo camera preview',
      style: {
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        objectFit: 'cover',
        backgroundColor: '#111412',
      },
    });
  }

  return (
    <CameraView
      ref={cameraRef}
      style={style}
      facing={facing}
      enableTorch={torchEnabled}
      zoom={0}
      onCameraReady={() => {
        callbacksRef.current.onCapabilities({
          lensOptions: [],
          zoomOptions: [],
          photoFlashSupported: false,
        });
        callbacksRef.current.onReady();
      }}
      onMountError={(event) => {
        callbacksRef.current.onError(event.message || 'Camera unavailable');
      }}
      barcodeScannerSettings={{
        barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e', 'code39', 'code93', 'code128', 'itf14', 'codabar'],
      }}
      onBarcodeScanned={scanEnabled ? (result) => callbacksRef.current.onBarcodeScanned?.(result.data) : undefined}
    />
  );
});
