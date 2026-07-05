import SharedLoader from '../../../../components/ui/SharedLoader';

import QuestionFrame from '../components/QuestionFrame';
import styles from '../components/OnboardingShared.module.css';

export default function PersonalizingStep({
  title = 'Personalizing your fitmacros experience',
  description = 'Calculating your metabolism, daily burn, calories, protein, carbs, and fats.',
  label = 'Building your starting plan...',
} = {}) {
  return (
    <QuestionFrame title={title} description={description}>
      <div className={styles.personalizingShell} aria-live="polite">
        <SharedLoader variant="onboarding" aria-hidden />
        <div className={styles.personalizingCopy}>{label}</div>
      </div>
    </QuestionFrame>
  );
}
