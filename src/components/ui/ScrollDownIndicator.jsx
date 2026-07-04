import { appIcons } from './appIcons';
import TapFeedbackButton from './TapFeedbackButton';

import styles from './ScrollDownIndicator.module.css';

const DIRECTION_ICONS = {
  down: appIcons.controls.scrollDown,
  left: appIcons.controls.back,
  right: appIcons.controls.forward,
};

export default function ScrollDownIndicator({
  className = '',
  onClick,
  label = 'Scroll down',
  direction = 'down',
  disabled = false,
  tabIndex,
  ...indicatorProps
}) {
  const resolvedDirection = DIRECTION_ICONS[direction] ? direction : 'down';
  const DirectionIcon = DIRECTION_ICONS[resolvedDirection];
  const classes = [styles.root, className].filter(Boolean).join(' ');
  const icon = (
    <span className={styles.surface} aria-hidden="true">
      <DirectionIcon size={16} strokeWidth={2.5} />
    </span>
  );

  if (typeof onClick === 'function') {
    return (
      <TapFeedbackButton
        className={classes}
        onClick={onClick}
        aria-label={label}
        data-direction={resolvedDirection}
        disabled={disabled}
        tabIndex={tabIndex}
        {...indicatorProps}
      >
        {icon}
      </TapFeedbackButton>
    );
  }

  return (
    <div className={classes} aria-hidden="true" data-direction={resolvedDirection} {...indicatorProps}>
      {icon}
    </div>
  );
}
