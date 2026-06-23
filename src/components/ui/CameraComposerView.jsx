import BottomComposer from './BottomComposer';
import ComposerActionBar from './ComposerActionBar';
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

const STATUS_BY_VARIANT = Object.freeze({
  mealScan: true,
  barcode: true,
  mealImage: false,
  profileImage: false,
});

function joinClassNames(...values) {
  return values.filter(Boolean).join(' ');
}

function capitalize(value) {
  if (!value) return '';
  return `${value.charAt(0).toUpperCase()}${value.slice(1)}`;
}

export default function CameraComposerView({
  open = false,
  onClose,
  title = '',
  variant = 'mealScan',
  width = '460px',
  zIndex = 1200,
  dismissOnBackdrop = false,
  headerAlign = 'center',
  initialFocusTarget = 'container',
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
  showStatus,
  overlay = null,
  fallback = null,
  onTouchStart,
  onTouchMove,
  onTouchEnd,
  onTouchCancel,
  onCancel,
  onConfirm,
  cancelTitle = 'Cancel',
  confirmTitle = 'Save',
  loadingTitle = 'Saving…',
  successTitle = 'Saved',
  disabled = false,
  confirmDisabled = false,
  cancelDisabled = false,
  confirmState = 'idle',
}) {
  const normalizedVariant = normalizeVariant(variant);
  const resolvedGuide = focusGuideVariant || FOCUS_GUIDE_BY_VARIANT[normalizedVariant] || 'medium';
  const resolvedVideoLabel = videoLabel || VIDEO_LABEL_BY_VARIANT[normalizedVariant] || 'Camera preview';
  const shouldShowStatus = typeof showStatus === 'boolean'
    ? showStatus
    : STATUS_BY_VARIANT[normalizedVariant];

  return (
    <BottomComposer
      open={open}
      onClose={onClose || onCancel}
      title={title}
      width={width}
      surface="card"
      showCloseButton={false}
      dismissOnBackdrop={dismissOnBackdrop}
      headerAlign={headerAlign}
      heightMode="content"
      initialFocusTarget={initialFocusTarget}
      zIndex={zIndex}
      footer={(
        <ComposerActionBar
          onCancel={onCancel || onClose}
          onConfirm={onConfirm}
          cancelTitle={cancelTitle}
          confirmTitle={confirmTitle}
          loadingTitle={loadingTitle}
          successTitle={successTitle}
          disabled={disabled}
          confirmDisabled={confirmDisabled}
          cancelDisabled={cancelDisabled}
          confirmState={confirmState}
        />
      )}
    >
      <div className={joinClassNames(styles.view, styles[`view${capitalize(normalizedVariant)}`])}>
        <div
          className={styles.cameraShell}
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
            showStatus={shouldShowStatus}
            interactiveContent={Boolean(overlay)}
          >
            {overlay}
          </InAppCameraPanel>
        </div>

        {fallback ? <div className={styles.fallback}>{fallback}</div> : null}
      </div>
    </BottomComposer>
  );
}

function normalizeVariant(value) {
  if (['mealScan', 'barcode', 'mealImage', 'profileImage'].includes(value)) {
    return value;
  }

  return 'mealScan';
}
