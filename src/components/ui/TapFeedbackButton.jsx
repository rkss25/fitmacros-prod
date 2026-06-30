import { forwardRef } from 'react';
import useTapFeedback from '../../lib/hooks/useTapFeedback';
import tapStyles from './tapFeedback.module.css';

function joinClassNames(...values) {
  return values.filter(Boolean).join(' ');
}

const TapFeedbackButton = forwardRef(function TapFeedbackButton({
  children,
  className = '',
  disabled = false,
  onClick,
  type = 'button',
  ...props
}, ref) {
  const { tapFeedbackActive, triggerTapFeedback } = useTapFeedback({ disabled });

  function handleClick(event) {
    if (disabled) {
      event.preventDefault();
      return;
    }

    triggerTapFeedback();
    onClick?.(event);
  }

  return (
    <button
      {...props}
      ref={ref}
      type={type}
      disabled={disabled}
      onClick={handleClick}
      data-tap-feedback="true"
      data-tap-feedback-active={tapFeedbackActive ? 'true' : 'false'}
      className={joinClassNames(tapStyles.tapFeedbackSurface, className)}
    >
      {children}
    </button>
  );
});

export default TapFeedbackButton;
