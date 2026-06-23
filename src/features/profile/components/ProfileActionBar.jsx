import Button from '../../../components/ui/Button';
import styles from './ProfileActionBar.module.css';

export function ProfileActionBar({ children, className = '' }) {
  return <div className={[styles.actionRow, className].filter(Boolean).join(' ')}>{children}</div>;
}

export function ProfileActionButton({
  label,
  onClick,
  disabled = false,
  variant = 'secondary',
  className = '',
}) {
  return (
    <Button
      variant={variant}
      onClick={onClick}
      disabled={disabled}
      noPressEffect
      compact
      className={className}
    >
      {label}
    </Button>
  );
}

export function ProfileOnboardingActions({
  busy,
  onUseRecommended,
  onSave,
}) {
  return (
    <ProfileActionBar>
      <ProfileActionButton
        label="Use recommended"
        onClick={onUseRecommended}
        disabled={busy}
        variant="ghost"
      />
      <ProfileActionButton
        label="Save setup"
        onClick={onSave}
        disabled={busy}
        variant="secondary"
      />
    </ProfileActionBar>
  );
}
