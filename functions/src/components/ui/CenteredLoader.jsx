import FitmacrosBrand from '../brand/FitmacrosBrand';

import styles from './CenteredLoader.module.css';

export default function CenteredLoader({
  fullScreen = false,
  minHeight = 160,
}) {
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
        <FitmacrosBrand markOnly className={styles.loaderMark} size="hero" />
        <div className={styles.loaderWordmark}>fitmacros</div>
        <LoadingDots />
      </div>
    </div>
  );
}

function LoadingDots() {
  return (
    <div className={styles.dotsWrap} aria-hidden="true">
      <span className={`${styles.dot} ${styles.dotFirst}`} />
      <span className={`${styles.dot} ${styles.dotSecond}`} />
      <span className={`${styles.dot} ${styles.dotThird}`} />
    </div>
  );
}
