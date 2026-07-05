import FitmacrosBrand from '../brand/FitmacrosBrand';

import Spinner from './Spinner';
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
        <CenteredLoaderSpinner size={18} borderWidth={2.2} />
      </div>
    );
  }

  return (
    <div className={styles.fullScreenWrap} aria-label="Loading" role="status">
      <div className={styles.brandedStack}>
        <FitmacrosBrand markOnly className={styles.loaderMark} size="hero" />
        <div className={styles.loaderWordmark}>fitmacros</div>
        <CenteredLoaderSpinner size={24} borderWidth={2.4} />
      </div>
    </div>
  );
}

function CenteredLoaderSpinner({ size, borderWidth }) {
  return (
    <Spinner
      className={styles.loaderSpinner}
      size={size}
      borderWidth={borderWidth}
    />
  );
}
