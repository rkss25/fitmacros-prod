import ChoiceCard from '../../../../components/ui/ChoiceCard';
import QuestionFrame from '../components/QuestionFrame';
import styles from '../components/OnboardingShared.module.css';

export default function IconChoiceStep({ title, helper, icon, fieldKey, options, infoForm, updateInfoField, variant = 'list' }) {
  const gridClassName = variant === 'grid' ? styles.iconChoiceGrid : styles.selectionList;

  return (
    <QuestionFrame title={title} description={helper} icon={icon}>
      <div className={gridClassName}>
        {options.map((option) => {
          const isActive = String(infoForm[fieldKey]) === String(option.value);

          return (
            <ChoiceCard
              key={option.value}
              value={option.value}
              variant={variant}
              active={isActive}
              icon={option.icon}
              iconColor={option.color || 'var(--color-brand-accent)'}
              label={option.label}
              onClick={() => updateInfoField(fieldKey, option.value)}
              disabled={Boolean(option.disabled)}
              disabledReason={option.disabledReason || ''}
            />
          );
        })}
      </div>
    </QuestionFrame>
  );
}
