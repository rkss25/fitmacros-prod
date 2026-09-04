import type { PlatformServiceAdapter } from '../serviceAdapter';

export type HapticIntent = 'selection' | 'success' | 'warning' | 'error';

export type HapticsServiceImplementation = Readonly<{
  trigger(intent: HapticIntent): Promise<void>;
}>;

export type HapticsService = PlatformServiceAdapter<HapticsServiceImplementation>;
