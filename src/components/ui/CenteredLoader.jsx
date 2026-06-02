import FitmacrosBrand from '../brand/FitmacrosBrand';

import styles from './CenteredLoader.module.css';

const DEFAULT_STATUS_MESSAGE = 'Preparing fitmacros...';

function normalizeStatusMessage({ message, messages }) {
  const fixedMessage = String(message || '').trim();

  if (fixedMessage) {
    return fixedMessage;
  }

  if (Array.isArray(messages)) {
    const firstMessage = messages
      .map((entry) => String(entry || '').trim())
      .find(Boolean);

    if (firstMessage) {
      return firstMessage;
    }
  }

  return DEFAULT_STATUS_MESSAGE;
}

export default function CenteredLoader({
  fullScreen = false,
  minHeight = 160,
  message = '',
  messages = null,
}) {
  const statusMessage = normalizeStatusMessage({ message, messages });

  if (!fullScreen) {
    return (
      <div
        className={styles.inlineWrap}
        aria-label="Loading"
        role="status"
        style={{ '--centered-loader-min-height': `${minHeight}px` }}
      >
        <LoadingDots />
      </div>
    );
  }

  return (
    <div className={styles.fullScreenWrap} aria-label="Loading" role="status">
      <div className={styles.brandedStack}>
        <FitmacrosBrand className={styles.brandTitle} size="lg" />

        <LoadingDots />

        <div className={styles.statusText} aria-live="polite">
          {statusMessage}
        </div>
      </div>
    </div>
  );
}

function LoadingDots() {
  return (
    <div className={styles.dotsWrap}>
      <span className={`${styles.dot} ${styles.dotFirst}`} />
      <span className={`${styles.dot} ${styles.dotSecond}`} />
      <span className={`${styles.dot} ${styles.dotThird}`} />
    </div>
  );
}
