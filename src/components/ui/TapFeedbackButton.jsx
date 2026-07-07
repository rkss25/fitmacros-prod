import { forwardRef, useState } from 'react';
import useTapFeedback from '../../lib/hooks/useTapFeedback';
import tapStyles from './tapFeedback.module.css';

function isPrimaryPointerPress(event) {
  return (event.button ?? 0) === 0;
}

function isKeyboardPress(event) {
  return event.key === 'Enter' || event.key === ' ';
}

const TapFeedbackButton = forwardRef(function TapFeedbackButton({
  children,
  className = '',
  disabled = false,
  enableTapFeedback = true,
  noPressEffect = false,
  onClick,
  onPointerDown,
  onPointerUp,
  onPointerCancel,
  onPointerLeave,
  onKeyDown,
  onKeyUp,
  type = 'button',
  ...props
}, ref) {
  const { ['data-no-press']: _legacyDataNoPress, ...buttonProps } = props;
  const feedbackEnabled = enableTapFeedback && !noPressEffect;
  const [pressed, setPressed] = useState(false);
  const { tapFeedbackActive, triggerTapFeedback } = useTapFeedback({
    disabled: disabled || !feedbackEnabled,
  });

  function startPressFeedback() {
    if (feedbackEnabled && !disabled) {
      setPressed(true);
      triggerTapFeedback();
    }
  }

  function endPressFeedback() {
    if (pressed) {
      setPressed(false);
    }
  }

  function handlePointerDown(event) {
    if (isPrimaryPointerPress(event)) {
      startPressFeedback();
    }

    onPointerDown?.(event);
  }

  function handlePointerUp(event) {
    endPressFeedback();
    onPointerUp?.(event);
  }

  function handlePointerCancel(event) {
    endPressFeedback();
    onPointerCancel?.(event);
  }

  function handlePointerLeave(event) {
    endPressFeedback();
    onPointerLeave?.(event);
  }

  function handleKeyDown(event) {
    if (!event.repeat && isKeyboardPress(event)) {
      startPressFeedback();
    }

    onKeyDown?.(event);
  }

  function handleKeyUp(event) {
    if (isKeyboardPress(event)) {
      endPressFeedback();
    }

    onKeyUp?.(event);
  }

  function handleClick(event) {
    if (feedbackEnabled && !disabled && event.detail === 0) {
      triggerTapFeedback();
    }

    onClick?.(event);
  }

  const feedbackHandlers = feedbackEnabled
    ? {
        onPointerDown: handlePointerDown,
        onPointerUp: handlePointerUp,
        onPointerCancel: handlePointerCancel,
        onPointerLeave: handlePointerLeave,
        onKeyDown: handleKeyDown,
        onKeyUp: handleKeyUp,
        onClick: handleClick,
      }
    : {
        onPointerDown,
        onPointerUp,
        onPointerCancel,
        onPointerLeave,
        onKeyDown,
        onKeyUp,
        onClick,
      };

  return (
    <button
      {...buttonProps}
      ref={ref}
      type={type}
      disabled={disabled}
      {...feedbackHandlers}
      data-no-press={noPressEffect ? 'true' : 'false'}
      data-tap-feedback={feedbackEnabled ? 'true' : 'false'}
      data-tap-feedback-active={tapFeedbackActive ? 'true' : 'false'}
      data-pressed={feedbackEnabled && pressed ? 'true' : 'false'}
      className={feedbackEnabled ? `${tapStyles.tapFeedbackSurface} ${className}`.trim() : className}
    >
      {children}
    </button>
  );
});

export default TapFeedbackButton;
