import {
  getCameraPermissionsAsync,
  requestCameraPermissionsAsync,
} from 'expo-camera';

import { createPlatformServiceAdapter, createPlatformServiceStatus } from '../serviceAdapter';
import type { CameraService, NativeCameraPermissionState } from './cameraService.contract';

function normalizePermission(permission: {
  granted?: boolean;
  canAskAgain?: boolean;
  status?: string;
} | null | undefined): NativeCameraPermissionState {
  return Object.freeze({
    granted: Boolean(permission?.granted),
    canAskAgain: Boolean(permission?.canAskAgain),
    status: String(permission?.status || 'undetermined'),
  });
}

const implementation = Object.freeze({
  async getNativeCameraPermissionState() {
    return normalizePermission(await getCameraPermissionsAsync());
  },
  async requestNativeCameraPermission() {
    return normalizePermission(await requestCameraPermissionsAsync());
  },
});

const cameraService: CameraService = createPlatformServiceAdapter({
  status: createPlatformServiceStatus({
    service: 'camera',
    provider: 'expo-camera',
    mode: 'active',
    available: true,
    reason: 'Native camera ownership is active through Expo Camera for barcode scanning and meal-photo capture. Browser media/ZXing remains isolated in the web adapter.',
  }),
  implementation,
});

export default cameraService;
