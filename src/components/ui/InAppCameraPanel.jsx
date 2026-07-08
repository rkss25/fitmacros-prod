import Spinner from './Spinner';
import styles from './InAppCameraPanel.module.css';

function joinClassNames(...values) {
  return values.filter(Boolean).join(' ');
}

export default function InAppCameraPanel({
  videoRef,
  frozenFrame = '',
  frozenFrameAlt = 'Camera preview',
  status = '',
  statusContent = null,
  busy = false,
  error = '',
  unavailable = false,
  size = 'standard',
  children = null,
  videoLabel = 'Camera preview',
  interactiveContent = false,
  previewStyle = null,
  showFocusGuide = false,
  focusGuideVariant = 'medium',
  tapFocusPoint = null,
  captureFlashKey = 0,
  onCameraPointerDown,
  showStatus = true,
  className = '',
  frame = 'card',
}) {
  const shouldShowFallback = Boolean(unavailable && !frozenFrame);

  return (
    <div
      className={joinClassNames(
        styles.panel,
        styles[`panel${capitalize(size)}`],
        className,
        frame === 'composerMedia' ? styles.panelComposerMedia : '',
        shouldShowFallback ? styles.panelUnavailable : '',
      )}
      onPointerDown={onCameraPointerDown}
    >
      {frozenFrame ? (
        <img
          className={styles.preview}
          style={previewStyle || undefined}
          src={frozenFrame}
          alt={frozenFrameAlt}
        />
      ) : (
        <video
          ref={videoRef}
          className={styles.preview}
          style={previewStyle || undefined}
          autoPlay
          muted
          playsInline
          aria-label={videoLabel}
        />
      )}

      {shouldShowFallback ? <div className={styles.fallback} aria-hidden="true" /> : null}
      {showFocusGuide ? <FocusGuide variant={focusGuideVariant} /> : null}
      {tapFocusPoint ? <TapFocusIndicator point={tapFocusPoint} /> : null}
      {captureFlashKey ? <span key={captureFlashKey} className={styles.captureFlashOverlay} aria-hidden="true" /> : null}

      {showStatus ? (
        <div
          className={styles.statusOverlay}
          role="status"
          aria-live="polite"
          data-has-status-content={statusContent && !error ? 'true' : 'false'}
          data-busy={busy ? 'true' : 'false'}
        >
          {statusContent && !error ? (
            <span className={styles.statusContent}>{statusContent}</span>
          ) : (
            <span className={styles.statusText}>{error || status}</span>
          )}
          {busy ? <Spinner className={styles.spinner} tone="onMedia" /> : null}
        </div>
      ) : null}

      {children ? (
        <div
          className={joinClassNames(
            styles.contentLayer,
            interactiveContent ? styles.contentLayerInteractive : '',
          )}
          data-camera-layer={interactiveContent ? 'interactive' : undefined}
        >
          {children}
        </div>
      ) : null}
    </div>
  );
}

function FocusGuide({ variant = 'medium' }) {
  const normalizedVariant = normalizeFocusGuideVariant(variant);
  const guideClassName = joinClassNames(
    styles.focusGuide,
    styles[`focusGuide${capitalize(normalizedVariant)}`],
  );

  return (
    <div className={guideClassName} aria-hidden="true">
      <span className={joinClassNames(styles.focusCorner, styles.focusCornerTopLeft)} />
      <span className={joinClassNames(styles.focusCorner, styles.focusCornerTopRight)} />
      <span className={joinClassNames(styles.focusCorner, styles.focusCornerBottomLeft)} />
      <span className={joinClassNames(styles.focusCorner, styles.focusCornerBottomRight)} />
    </div>
  );
}

function TapFocusIndicator({ point }) {
  const style = {
    left: `${point.x}%`,
    top: `${point.y}%`,
  };

  return (
    <span key={point.key} className={styles.tapFocusIndicator} style={style} aria-hidden="true">
      <span className={joinClassNames(styles.tapFocusCorner, styles.tapFocusCornerTopLeft)} />
      <span className={joinClassNames(styles.tapFocusCorner, styles.tapFocusCornerTopRight)} />
      <span className={joinClassNames(styles.tapFocusCorner, styles.tapFocusCornerBottomLeft)} />
      <span className={joinClassNames(styles.tapFocusCorner, styles.tapFocusCornerBottomRight)} />
    </span>
  );
}

function normalizeFocusGuideVariant(value) {
  if (['meal', 'image', 'barcode', 'profile', 'medium'].includes(value)) {
    return value;
  }

  return 'medium';
}

function capitalize(value) {
  if (!value) return 'Standard';
  return `${value.charAt(0).toUpperCase()}${value.slice(1)}`;
}
