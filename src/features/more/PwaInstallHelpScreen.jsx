import Card from '../../components/ui/Card';
import styles from './PwaInstallHelpScreen.module.css';

export default function PwaInstallHelpScreen({ action = null }) {
  return (
    <section className={styles.page} aria-labelledby="pwa-install-title">
      <div className={styles.headerRow}>
        {action ? <div className={styles.actionSlot}>{action}</div> : null}
        <div className={styles.headingGroup}>
          <p className={styles.eyebrow}>PWA</p>
          <h1 id="pwa-install-title" className={styles.title}>Install fitmacros</h1>
          <p className={styles.subtitle}>Add fitmacros to your home screen for a cleaner app-like launch.</p>
        </div>
      </div>

      <Card className={styles.card} variant="section">
        <h2 className={styles.cardTitle}>iPhone or iPad</h2>
        <ol className={styles.steps}>
          <li>Open fitmacros in Safari.</li>
          <li>Tap the Share button.</li>
          <li>Choose Add to Home Screen.</li>
          <li>Open fitmacros from the new home-screen icon.</li>
        </ol>
      </Card>

      <Card className={styles.card} variant="section">
        <h2 className={styles.cardTitle}>Android or desktop Chrome</h2>
        <ol className={styles.steps}>
          <li>Open the browser menu or install icon.</li>
          <li>Choose Install app.</li>
          <li>Launch fitmacros from the installed app shortcut.</li>
        </ol>
      </Card>

      <p className={styles.note}>Installed mode still uses your secure Google sign-in and online Firebase data. Offline food logging is not promised until a dedicated sync queue is built.</p>
    </section>
  );
}
