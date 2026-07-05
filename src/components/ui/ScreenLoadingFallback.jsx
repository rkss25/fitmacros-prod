import screenStyles from '../layout/ScreenScaffold.module.css';
import SharedLoader from './SharedLoader';
import styles from './ScreenLoadingFallback.module.css';

export default function ScreenLoadingFallback({ screen = 'screen' }) {
  return (
    <section
      className={[screenStyles.page, styles.screenFallback].join(' ')}
      aria-label="Loading screen"
      role="status"
      data-screen-loading-fallback={screen}
    >
      <SharedLoader variant="login" aria-hidden />
    </section>
  );
}
