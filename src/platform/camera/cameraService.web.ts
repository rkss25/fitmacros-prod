import {
  applyScannerCameraZoom,
  getCameraPermissionState,
  getScannerCameraErrorMessage,
  getScannerCameraZoomCapabilities,
  getScannerDeviceClass,
  startScannerCameraDecode,
  startScannerCameraStream,
} from '@/features/assisted-entry/scannerCameraAccess';

import { createPlatformServiceAdapter, createPlatformServiceStatus } from '../serviceAdapter';
import type { CameraService, CameraServiceImplementation } from './cameraService.contract';

const implementation: CameraServiceImplementation = Object.freeze({
  startScannerCameraDecode,
  getScannerCameraErrorMessage,
  startScannerCameraStream,
  getScannerCameraZoomCapabilities,
  applyScannerCameraZoom,
  getCameraPermissionState,
  getScannerDeviceClass,
});

const cameraService: CameraService = createPlatformServiceAdapter({
  status: createPlatformServiceStatus({
    service: 'camera',
    provider: 'browser-media-zxing',
    mode: 'active',
    available: true,
  }),
  implementation,
});

export default cameraService;
