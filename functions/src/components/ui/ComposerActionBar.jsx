import { appIcons } from './appIcons';
import AsyncIconActionButton from './AsyncIconActionButton';
import IconButton from './IconButton';

import styles from './ComposerActionBar.module.css';

export default function ComposerActionBar({
  onCancel,
  onConfirm,
  cancelTitle = 'Cancel',
  confirmTitle = 'Save',
  loadingTitle = 'Saving…',
  successTitle = 'Saved',
  disabled = false,
  confirmDisabled = false,
  cancelDisabled = false,
  confirmState = 'idle',
}) {
  return (
    <div className={styles.actionBar}>
      <IconButton
        icon={appIcons.composer.close}
        onClick={onCancel}
        disabled={disabled || cancelDisabled || confirmState === 'loading'}
        title={cancelTitle}
        size={18}
        strokeWidth={2.2}
        surface="always"
        highlight="hover"
        className={styles.cancelButton}
      />
      <AsyncIconActionButton
        state={confirmState}
        idleIcon={appIcons.composer.confirm}
        successIcon={appIcons.composer.confirm}
        onClick={onConfirm}
        disabled={disabled || confirmDisabled}
        idleTitle={confirmTitle}
        loadingTitle={loadingTitle}
        successTitle={successTitle}
        size={18}
        strokeWidth={2.2}
        surface="always"
        highlight="always"
        highlighted
        highlightSurface="accent"
        loadingHighlight
        resultFeedback="solid"
        className={styles.confirmButton}
      />
    </div>
  );
}
