import { forwardRef } from 'react';
import useTapFeedback from '../../lib/hooks/useTapFeedback';
import tapStyles from './tapFeedback.module.css';

const TapFeedbackButton = forwardRef(function TapFeedbackButton({
  children,
  className = '',
  disabled = false,
  enableTapFeedback = true,
  noPressEffect = false,
  onClick,
  onPointerDown,
  type = 'button',
  ...props
}, ref) {
  const { ['data-no-press']: dataNoPress, ...buttonProps } = props;
  const feedbackEnabled = enableTapFeedback && !noPressEffect;
  const { tapFeedbackActive, triggerTapFeedback } = useTapFeedback({
    disabled: disabled || !feedbackEnabled,
  });

  function handlePointerDown(event) {
    if (feedbackEnabled && !disabled && (event.button ?? 0) === 0) {
      triggerTapFeedback();
    }

    onPointerDown?.(event);
  }

  function handleClick(event) {
    if (feedbackEnabled && !disabled && event.detail === 0) {
      triggerTapFeedback();
    }

    onClick?.(event);
  }

  return (
    <button
      {...buttonProps}
      ref={ref}
      type={type}
      disabled={disabled}
      onPointerDown={handlePointerDown}
      onClick={handleClick}
      data-no-press={noPressEffect ? 'true' : dataNoPress}
      data-tap-feedback={feedbackEnabled ? 'true' : 'false'}
      data-tap-feedback-active={tapFeedbackActive ? 'true' : 'false'}
      className={feedbackEnabled ? `${tapStyles.tapFeedbackSurface} ${className}`.trim() : className}
    >
      {children}
    </button>
  );
});

export default TapFeedbackButton;
