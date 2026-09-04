import type { PlatformServiceAdapter } from '../serviceAdapter';

type ScannerCameraModule = typeof import('@/features/assisted-entry/scannerCameraAccess');

export type CameraServiceImplementation = Pick<
  ScannerCameraModule,
  | 'startScannerCameraDecode'
  | 'getScannerCameraErrorMessage'
  | 'startScannerCameraStream'
  | 'getScannerCameraZoomCapabilities'
  | 'applyScannerCameraZoom'
  | 'getCameraPermissionState'
  | 'getScannerDeviceClass'
>;

export type CameraService = PlatformServiceAdapter<CameraServiceImplementation>;
