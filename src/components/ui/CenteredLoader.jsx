import { useEffect, useMemo, useState } from 'react';

import styles from './CenteredLoader.module.css';

const STATUS_MESSAGES = ['Logging in...', 'Loading...'];
const STATUS_INTERVAL_MS = 2400;

export default function CenteredLoader({
  fullScreen = false,
  minHeight = 160,
}) {
  const [statusIndex, setStatusIndex] = useState(0);

  const statusMessage = useMemo(
    () => STATUS_MESSAGES[Math.min(statusIndex, STATUS_MESSAGES.length - 1)],
    [statusIndex]
  );

  useEffect(() => {
    setStatusIndex(0);

    if (!fullScreen) {
      return undefined;
    }

    if (STATUS_MESSAGES.length <= 1) {
      return undefined;
    }

    const interval = setInterval(() => {
      setStatusIndex((current) => {
        if (current >= STATUS_MESSAGES.length - 1) {
          return current;
        }
        return current + 1;
      });
    }, STATUS_INTERVAL_MS);

    return () => clearInterval(interval);
  }, [fullScreen]);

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
        <div className={styles.brandTitle}>fitmacros</div>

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
