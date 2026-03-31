import { useId } from 'react';

import QuestionFrame from '../components/QuestionFrame';
import { nameInputShellStyle, nameInputStyle } from '../styles';

export default function NameStep({ name, setName }) {
  const inputId = `onboarding-name-${useId().replace(/:/g, '')}`;

  return (
    <QuestionFrame title="What should we call you?">
      <div style={nameInputShellStyle}>
        <input
          id={inputId}
          name={inputId}
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Your name"
          autoFocus
          style={{ ...nameInputStyle, WebkitAppearance: 'none', appearance: 'none' }}
        />
      </div>
    </QuestionFrame>
  );
}
