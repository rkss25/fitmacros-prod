import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

import { createPlatformServiceAdapter, createPlatformServiceStatus } from '../serviceAdapter';
import type { HapticIntent, HapticsService, HapticsServiceImplementation } from './hapticsService.contract';

async function triggerAndroidHaptic(intent: HapticIntent) {
  switch (intent) {
    case 'selection':
      await Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Segment_Tick);
      return;
    case 'success':
      await Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Confirm);
      return;
    case 'warning':
      await Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Context_Click);
      return;
    case 'error':
      await Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Reject);
      return;
    default:
      return;
  }
}

async function triggerIosHaptic(intent: HapticIntent) {
  switch (intent) {
    case 'selection':
      await Haptics.selectionAsync();
      return;
    case 'success':
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      return;
    case 'warning':
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      return;
    case 'error':
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    default:
      return;
  }
}

const implementation: HapticsServiceImplementation = Object.freeze({
  async trigger(intent) {
    try {
      if (Platform.OS === 'android') {
        await triggerAndroidHaptic(intent);
        return;
      }
      await triggerIosHaptic(intent);
    } catch {
      // Haptics are an enhancement. Unsupported hardware/settings must never block the product action.
    }
  },
});

const hapticsService: HapticsService = createPlatformServiceAdapter({
  status: createPlatformServiceStatus({
    service: 'haptics',
    provider: 'expo-haptics',
    mode: 'active',
    available: true,
    reason: 'Phase 2F activates Expo Haptics for deliberate native selection and outcome feedback.',
  }),
  implementation,
});

export async function triggerNativeHaptic(intent: HapticIntent) {
  await implementation.trigger(intent);
}

export default hapticsService;
