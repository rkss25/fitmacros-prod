import { appIcons } from './appIcons';

import styles from './ScrollDownIndicator.module.css';

export default function ScrollDownIndicator({
  className = '',
  onClick,
  label = 'Scroll down',
}) {
  const classes = [styles.root, className].filter(Boolean).join(' ');
  const icon = (
    <span className={styles.surface} aria-hidden="true">
      <appIcons.controls.scrollDown size={16} strokeWidth={2.5} />
    </span>
  );

  if (typeof onClick === 'function') {
    return (
      <button type="button" className={classes} onClick={onClick} aria-label={label}>
        {icon}
      </button>
    );
  }

  return (
    <div className={classes} aria-hidden="true">
      {icon}
    </div>
  );
}
