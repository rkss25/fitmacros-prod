import { createPlatformServiceAdapter, createPlatformServiceStatus } from '../serviceAdapter';
import type { CameraService } from './cameraService.contract';

const cameraService: CameraService = createPlatformServiceAdapter({
  status: createPlatformServiceStatus({
    service: 'camera',
    provider: 'expo-camera',
    mode: 'pending',
    available: false,
    reason: 'expo-camera/native barcode implementation is intentionally deferred; browser getUserMedia/ZXing code must not be reused in native.',
  }),
  implementation: null,
});

export default cameraService;
