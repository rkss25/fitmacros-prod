import { useId } from 'react';

import { TextEntryControl } from '../../../../components/ui/SharedFormControls';
import QuestionFrame from '../components/QuestionFrame';
import styles from '../components/OnboardingShared.module.css';

export default function NameStep({ name, setName }) {
  const inputId = `onboarding-name-${useId().replace(/:/g, '')}`;

  return (
    <QuestionFrame
      title="Let's set up your macros"
      description="Tell us what to call you first, then we’ll build your starting plan."
    >
      <div className={styles.nameInputShell}>
        <TextEntryControl
          id={inputId}
          name={inputId}
          value={name}
          onValueChange={setName}
          placeholder="Your name"
          autoFocus
          variant="onboarding"
          className={styles.nameInput}
        />
      </div>
    </QuestionFrame>
  );
}
