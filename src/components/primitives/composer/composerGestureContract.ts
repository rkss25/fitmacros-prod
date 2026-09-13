export const COMPOSER_DISMISS_DISTANCE_PX = 96;
export const COMPOSER_DISMISS_VELOCITY_PX_PER_SECOND = 700;
export const COMPOSER_DRAG_MAX_TRANSLATION_PX = 320;

export function shouldDismissComposerGesture({
  translationY,
  velocityY,
}: {
  translationY: number;
  velocityY: number;
}) {
  'worklet';
  return (
    translationY >= COMPOSER_DISMISS_DISTANCE_PX
    || velocityY >= COMPOSER_DISMISS_VELOCITY_PX_PER_SECOND
  );
}
