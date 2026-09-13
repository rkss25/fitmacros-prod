import { motionTokens } from '../../design/tokens';
import type { PressMotion } from './Pressable.types';

export type PressMotionProfile = Readonly<{
  scale: number;
  opacity: number;
  durationMs: number;
}>;

const PROFILES: Record<PressMotion, PressMotionProfile> = Object.freeze({
  none: Object.freeze({ scale: 1, opacity: 1, durationMs: motionTokens.durationMs.instant }),
  subtle: Object.freeze({ scale: 0.985, opacity: 0.97, durationMs: motionTokens.durationMs.fast }),
  standard: Object.freeze({ scale: 0.97, opacity: 0.94, durationMs: motionTokens.durationMs.fast }),
});

export function getPressMotionProfile(motion: PressMotion = 'none'): PressMotionProfile {
  return PROFILES[motion] || PROFILES.none;
}
