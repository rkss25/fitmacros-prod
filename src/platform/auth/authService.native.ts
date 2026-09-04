import { createPlatformServiceAdapter, createPlatformServiceStatus } from '../serviceAdapter';
import type { AuthService } from './authService.contract';

const authService: AuthService = createPlatformServiceAdapter({
  status: createPlatformServiceStatus({
    service: 'auth',
    provider: 'react-native-firebase-auth',
    mode: 'pending',
    available: false,
    reason: 'Native Firebase Auth/provider wiring is intentionally deferred; the Capacitor auth bridge is not reused by the Expo runtime.',
  }),
  implementation: null,
});

export default authService;
