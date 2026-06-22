import BottomComposer from '../../components/ui/BottomComposer';
import { appIcons } from '../../components/ui/appIcons';
import styles from './VoiceLogPlaceholderComposer.module.css';

export default function VoiceLogPlaceholderComposer({
  open = false,
  onClose,
}) {
  if (!open) {
    return null;
  }

  const VoiceIcon = appIcons.quickLog.voice;

  return (
    <BottomComposer
      open={open}
      onClose={onClose}
      title="Voice Log"
      width="420px"
      surface="card"
      headerAlign="center"
      heightMode="content"
      initialFocusTarget="container"
    >
      <div className={styles.placeholder}>
        <div className={styles.iconShell} aria-hidden="true">
          <VoiceIcon size={24} strokeWidth={2.2} />
        </div>
        <div className={styles.copyStack}>
          <p className={styles.title}>Voice Log is coming soon.</p>
          <p className={styles.description}>
            This will turn spoken meals into editable fitmacros entries before anything is logged.
          </p>
        </div>
      </div>
    </BottomComposer>
  );
}
