import { Check, X } from 'lucide-react';
import AsyncIconActionButton from './AsyncIconActionButton';
import IconButton from './IconButton';

export default function ComposerActionBar({
  onCancel,
  onConfirm,
  cancelTitle = 'Cancel',
  confirmTitle = 'Save',
  loadingTitle = 'Saving…',
  successTitle = 'Saved',
  disabled = false,
  confirmState = 'idle',
}) {
  return (
    <div style={actionBarStyle}>
      <IconButton
        icon={X}
        onClick={onCancel}
        disabled={disabled || confirmState === 'loading'}
        title={cancelTitle}
        size={16}
        strokeWidth={2.2}
      />
      <AsyncIconActionButton
        state={confirmState}
        idleIcon={Check}
        successIcon={Check}
        onClick={onConfirm}
        disabled={disabled}
        idleTitle={confirmTitle}
        loadingTitle={loadingTitle}
        successTitle={successTitle}
        size={16}
        strokeWidth={2.2}
      />
    </div>
  );
}

const actionBarStyle = {
  display: 'flex',
  justifyContent: 'flex-end',
  gap: 10,
};
