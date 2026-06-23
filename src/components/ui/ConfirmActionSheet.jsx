import BottomComposer from './BottomComposer';
import ComposerActionBar from './ComposerActionBar';

import styles from './ConfirmActionSheet.module.css';

export default function ConfirmActionSheet({
  open = false,
  title = 'Confirm action',
  children = null,
  onCancel,
  onConfirm,
  confirmTitle = 'Confirm',
  cancelTitle = 'Cancel',
  confirmState = 'idle',
  zIndex = 1380,
}) {
  return (
    <BottomComposer
      open={open}
      onClose={onCancel}
      title={title}
      width="420px"
      variant="config"
      surface="card"
      showCloseButton={false}
      dismissOnBackdrop={false}
      headerAlign="center"
      zIndex={zIndex}
      initialFocusTarget="container"
      footer={(
        <ComposerActionBar
          onCancel={onCancel}
          onConfirm={onConfirm}
          cancelTitle={cancelTitle}
          confirmTitle={confirmTitle}
          loadingTitle="Working…"
          successTitle="Done"
          confirmState={confirmState}
        />
      )}
    >
      <div className={styles.content}>{children}</div>
    </BottomComposer>
  );
}
