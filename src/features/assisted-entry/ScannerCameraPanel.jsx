import Button from '../../components/ui/Button';

import styles from './ScannerCameraPanel.module.css';

function joinClassNames(...values) {
  return values.filter(Boolean).join(' ');
}

export default function ScannerCameraPanel({
  videoRef,
  frozenFrame = '',
  frozenFrameAlt = 'Scanner preview',
  status = '',
  busy = false,
  error = '',
  unavailable = false,
  size = 'standard',
  children = null,
  videoLabel = 'Scanner camera preview',
  actionLabel = '',
  onAction,
  actionDisabled = false,
}) {
  const shouldShowFallback = Boolean(unavailable && !frozenFrame);

  return (
    <div
      className={joinClassNames(
        styles.panel,
        styles[`panel${capitalize(size)}`],
        shouldShowFallback ? styles.panelUnavailable : '',
      )}
    >
      {frozenFrame ? (
        <img
          className={styles.preview}
          src={frozenFrame}
          alt={frozenFrameAlt}
        />
      ) : (
        <video
          ref={videoRef}
          className={styles.preview}
          autoPlay
          muted
          playsInline
          aria-label={videoLabel}
        />
      )}

      {shouldShowFallback ? <div className={styles.fallback} aria-hidden="true" /> : null}

      <div className={styles.statusOverlay} role="status" aria-live="polite">
        <span className={styles.statusText}>{error || status}</span>
        {busy ? <span className={styles.spinner} aria-hidden="true" /> : null}
      </div>

      {actionLabel ? (
        <div className={styles.actionLayer}>
          <Button
            variant="secondary"
            size="compact"
            shape="pill"
            onClick={onAction}
            disabled={actionDisabled}
            className={styles.actionButton}
          >
            {actionLabel}
          </Button>
        </div>
      ) : null}

      {children ? <div className={styles.contentLayer}>{children}</div> : null}
    </div>
  );
}

function capitalize(value) {
  if (!value) return 'Standard';
  return `${value.charAt(0).toUpperCase()}${value.slice(1)}`;
}
