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
}) {
  const isGrid = variant === 'grid';

  return (
    <button
      type="button"
      className={joinClassNames(
        isGrid ? styles.gridCard : styles.listCard,
        active ? styles.active : ''
      )}
      onClick={onClick}
      aria-pressed={active}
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
    </button>
  );
}
