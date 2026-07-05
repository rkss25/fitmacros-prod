import { forwardRef } from 'react';
import useTapFeedback from '../../lib/hooks/useTapFeedback';
import tapStyles from './tapFeedback.module.css';

const TapFeedbackButton = forwardRef(function TapFeedbackButton({
  children,
  className = '',
  disabled = false,
  enableTapFeedback = false,
  onClick,
  onPointerDown,
  type = 'button',
  ...props
}, ref) {
  const { tapFeedbackActive, triggerTapFeedback } = useTapFeedback({
    disabled: disabled || !enableTapFeedback,
  });

  function handlePointerDown(event) {
    if (enableTapFeedback && !disabled && (event.button ?? 0) === 0) {
      triggerTapFeedback();
    }

    onPointerDown?.(event);
  }

  function handleClick(event) {
    if (enableTapFeedback && event.detail === 0) {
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
      onPointerDown={handlePointerDown}
      onClick={handleClick}
      data-tap-feedback-active={tapFeedbackActive ? 'true' : 'false'}
      className={enableTapFeedback ? `${tapStyles.tapFeedbackSurface} ${className}`.trim() : className}
    >
      {children}
    </button>
  );
});

export default TapFeedbackButton;
