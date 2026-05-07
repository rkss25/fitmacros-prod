import QuestionFrame from '../components/QuestionFrame';
import styles from '../components/OnboardingShared.module.css';

export default function IconChoiceStep({ title, helper, icon, fieldKey, options, infoForm, updateInfoField, variant = 'list' }) {
  const gridClassName = variant === 'grid' ? styles.iconChoiceGrid : styles.selectionList;

  return (
    <QuestionFrame title={title} description={helper} icon={icon}>
      <div className={gridClassName}>
        {options.map((option) => {
          const Icon = option.icon;
          const isActive = String(infoForm[fieldKey]) === String(option.value);
          const className = [
            variant === 'grid' ? styles.iconChoiceCard : styles.selectionCard,
            isActive ? (variant === 'grid' ? styles.iconChoiceCardActive : styles.selectionCardActive) : '',
          ].filter(Boolean).join(' ');

          return (
            <button
              key={option.value}
              type="button"
              className={className}
              onClick={() => updateInfoField(fieldKey, option.value)}
              aria-pressed={isActive}
              style={{ '--icon-color': option.color || 'var(--color-brand-accent)' }}
            >
              <span className={styles.selectionContent}>
                {Icon ? <Icon className={styles.selectionIcon} size={variant === 'grid' ? 58 : 34} strokeWidth={2.2} aria-hidden="true" /> : null}
                <span className={styles.selectionCardLabel}>{option.label}</span>
              </span>
            </button>
          );
        })}
      </div>
    </QuestionFrame>
  );
}
