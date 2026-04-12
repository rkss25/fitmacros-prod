import Button from '../../../components/ui/Button';

export function ProfileActionBar({ children, style = {} }) {
  return <div style={{ ...actionRowStyle, ...style }}>{children}</div>;
}

export function ProfileActionButton({
  label,
  onClick,
  disabled = false,
  variant = 'secondary',
  style = {},
}) {
  return (
    <Button
      variant="secondary"
      onClick={onClick}
      disabled={disabled}
      noPressEffect
      style={style}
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

const actionRowStyle = {
  display: 'flex',
  justifyContent: 'flex-end',
  alignItems: 'center',
  gap: 'var(--space-2)',
  flexWrap: 'wrap',
};

// FILE: /src/features/profile/components/ProfileActionBar.jsx