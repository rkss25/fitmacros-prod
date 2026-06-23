import InAppCameraPanel from './InAppCameraPanel';
import styles from './CameraComposerView.module.css';

const FOCUS_GUIDE_BY_VARIANT = Object.freeze({
  mealScan: 'meal',
  barcode: 'barcode',
  mealImage: 'image',
  profileImage: 'profile',
});

const VIDEO_LABEL_BY_VARIANT = Object.freeze({
  mealScan: 'Meal Scanner camera preview',
  barcode: 'Barcode camera preview',
  mealImage: 'Meal image camera preview',
  profileImage: 'Profile photo camera preview',
});

function joinClassNames(...values) {
  return values.filter(Boolean).join(' ');
}

function capitalize(value) {
  if (!value) return '';
  return `${value.charAt(0).toUpperCase()}${value.slice(1)}`;
}

export default function CameraComposerView({
  variant = 'mealScan',
  videoRef,
  frozenFrame = '',
  frozenFrameAlt = 'Camera preview',
  status = '',
  statusContent = null,
  busy = false,
  error = '',
  unavailable = false,
  videoLabel = '',
  previewStyle = null,
  showFocusGuide = true,
  focusGuideVariant = '',
  showStatus = true,
  overlay = null,
  actions = null,
  fallback = null,
  className = '',
  cameraClassName = '',
  onTouchStart,
  onTouchMove,
  onTouchEnd,
  onTouchCancel,
}) {
  const normalizedVariant = normalizeVariant(variant);
  const resolvedGuide = focusGuideVariant || FOCUS_GUIDE_BY_VARIANT[normalizedVariant] || 'medium';
  const resolvedVideoLabel = videoLabel || VIDEO_LABEL_BY_VARIANT[normalizedVariant] || 'Camera preview';

  return (
    <div className={joinClassNames(styles.view, styles[`view${capitalize(normalizedVariant)}`], className)}>
      <div
        className={joinClassNames(styles.cameraShell, cameraClassName)}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        onTouchCancel={onTouchCancel}
      >
        <InAppCameraPanel
          videoRef={videoRef}
          frozenFrame={frozenFrame}
          frozenFrameAlt={frozenFrameAlt}
          status={status}
          statusContent={statusContent}
          busy={busy}
          error={error}
          unavailable={unavailable}
          size="large"
          videoLabel={resolvedVideoLabel}
          previewStyle={previewStyle}
          showFocusGuide={showFocusGuide}
          focusGuideVariant={resolvedGuide}
          showStatus={showStatus}
          interactiveContent={Boolean(overlay)}
        >
          {overlay}
        </InAppCameraPanel>
      </div>

      {fallback ? <div className={styles.fallback}>{fallback}</div> : null}
      {actions ? <div className={styles.actions}>{actions}</div> : null}
    </div>
  );
}

function normalizeVariant(value) {
  if (['mealScan', 'barcode', 'mealImage', 'profileImage'].includes(value)) {
    return value;
  }

  return 'mealScan';
}
