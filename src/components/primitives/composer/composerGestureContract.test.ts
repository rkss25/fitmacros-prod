import { describe, expect, it } from 'vitest';

import {
  COMPOSER_DISMISS_DISTANCE_PX,
  COMPOSER_DISMISS_VELOCITY_PX_PER_SECOND,
  shouldDismissComposerGesture,
} from './composerGestureContract';

describe('composerGestureContract', () => {
  it('dismisses after deliberate downward travel', () => {
    expect(shouldDismissComposerGesture({
      translationY: COMPOSER_DISMISS_DISTANCE_PX,
      velocityY: 0,
    })).toBe(true);
  });

  it('dismisses a short but decisive downward flick', () => {
    expect(shouldDismissComposerGesture({
      translationY: 24,
      velocityY: COMPOSER_DISMISS_VELOCITY_PX_PER_SECOND,
    })).toBe(true);
  });

  it('snaps back for ordinary handle movement', () => {
    expect(shouldDismissComposerGesture({
      translationY: 48,
      velocityY: 180,
    })).toBe(false);
  });
});
