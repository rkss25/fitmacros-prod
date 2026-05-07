import { CheckCircle2, Sparkles, Target, UserRoundCheck } from 'lucide-react';

import QuestionFrame from '../components/QuestionFrame';
import { MacroMiniStat } from '../components/StatBlocks';
import styles from '../components/OnboardingShared.module.css';

const welcomeHighlights = [
  {
    icon: UserRoundCheck,
    iconColor: 'var(--color-brand-accent)',
    label: 'Profile',
    value: 'Saved',
  },
  {
    icon: Target,
    iconColor: 'var(--color-brand-accent)',
    label: 'Targets',
    value: 'Ready',
  },
  {
    icon: Sparkles,
    iconColor: 'var(--color-brand-accent)',
    label: 'Start',
    value: 'Clean',
  },
];

export default function WelcomeStep({ name }) {
  const displayName = String(name || '').trim();

  return (
    <QuestionFrame
      icon={CheckCircle2}
      iconColor="var(--color-brand-accent)"
      title={displayName ? `You're all set, ${displayName}` : "You're all set"}
      description="Your fitmacros setup is saved. Start tracking with a clean daily plan and adjust anything later from Profile."
    >
      <div className={styles.welcomeStatGrid}>
        {welcomeHighlights.map((item) => (
          <MacroMiniStat
            key={item.label}
            icon={item.icon}
            iconColor={item.iconColor}
            label={item.label}
            value={item.value}
          />
        ))}
      </div>
    </QuestionFrame>
  );
}
