import SharedLoader from './SharedLoader';
import styles from './CenteredLoader.module.css';

export default function CenteredLoader({
  fullScreen = false,
  minHeight = 160,
  variant,
}) {
  const resolvedVariant = variant || (fullScreen ? 'login' : 'icon');

  if (!fullScreen) {
    return (
      <div
        className={styles.inlineWrap}
        aria-label="Loading"
        role="status"
        style={{ '--centered-loader-min-height': `${minHeight}px` }}
      >
        <SharedLoader variant={resolvedVariant} aria-hidden />
      </div>
    );
  }

  return (
    <div className={styles.fullScreenWrap} aria-label="Loading" role="status">
      <div className={styles.loaderStack}>
        <SharedLoader variant={resolvedVariant} aria-hidden />
      </div>
    </div>
  );
}
