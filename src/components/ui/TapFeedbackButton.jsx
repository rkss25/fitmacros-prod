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
  enableTapFeedback = false,
  onClick,
  type = 'button',
  ...props
}, ref) {
  const { tapFeedbackActive, triggerTapFeedback } = useTapFeedback({
    disabled: disabled || !enableTapFeedback,
  });

  function handleClick(event) {
    if (disabled) {
      event.preventDefault();
      return;
    }

    if (enableTapFeedback) {
      triggerTapFeedback();
    }
    onClick?.(event);
  }

  return (
    <button
      {...props}
      ref={ref}
      type={type}
      disabled={disabled}
      onClick={handleClick}
      data-tap-feedback={enableTapFeedback ? 'true' : 'false'}
      data-tap-feedback-active={tapFeedbackActive ? 'true' : 'false'}
      className={joinClassNames(enableTapFeedback ? tapStyles.tapFeedbackSurface : '', className)}
    >
      {children}
    </button>
  );
});

export default TapFeedbackButton;
