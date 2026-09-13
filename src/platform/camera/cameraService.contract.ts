import type { PlatformServiceAdapter } from '../serviceAdapter';

type ScannerCameraModule = typeof import('@/features/assisted-entry/scannerCameraAccess');

export type NativeCameraPermissionState = Readonly<{
  granted: boolean;
  canAskAgain: boolean;
  status: string;
}>;

export type CameraServiceImplementation = Partial<Pick<
  ScannerCameraModule,
  | 'startScannerCameraDecode'
  | 'getScannerCameraErrorMessage'
  | 'startScannerCameraStream'
  | 'getScannerCameraZoomCapabilities'
  | 'applyScannerCameraZoom'
  | 'getCameraPermissionState'
  | 'getScannerDeviceClass'
>> & Readonly<{
  getNativeCameraPermissionState?: () => Promise<NativeCameraPermissionState>;
  requestNativeCameraPermission?: () => Promise<NativeCameraPermissionState>;
}>;

export type CameraService = PlatformServiceAdapter<CameraServiceImplementation>;
