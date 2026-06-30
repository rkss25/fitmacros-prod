import TapFeedbackButton from './TapFeedbackButton';
import styles from './ChoiceCard.module.css';

function joinClassNames(...values) {
  return values.filter(Boolean).join(' ');
}

export default function ChoiceCard({
  active = false,
  variant = 'list',
  icon: Icon,
  iconColor = 'var(--color-brand-accent)',
  label,
  onClick,
  value,
  disabled = false,
  disabledReason = '',
}) {
  const isGrid = variant === 'grid';

  return (
    <TapFeedbackButton
      className={joinClassNames(
        isGrid ? styles.gridCard : styles.listCard,
        active ? styles.active : '',
        disabled ? styles.disabled : ''
      )}
      onClick={onClick}
      aria-pressed={active}
      aria-disabled={disabled}
      disabled={disabled}
      title={disabledReason || undefined}
      style={{ '--icon-color': iconColor }}
      data-value={value}
    >
      <span className={styles.content}>
        {Icon ? (
          <Icon
            className={styles.icon}
            size={isGrid ? 58 : 34}
            strokeWidth={2.2}
            aria-hidden="true"
          />
        ) : null}
        <span className={styles.label}>{label}</span>
      </span>
    </TapFeedbackButton>
  );
}
