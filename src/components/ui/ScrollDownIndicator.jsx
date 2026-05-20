import { ChevronDown } from 'lucide-react';

import styles from './ScrollDownIndicator.module.css';

export default function ScrollDownIndicator({
  className = '',
  onClick,
  label = 'Scroll down',
}) {
  const classes = [styles.root, className].filter(Boolean).join(' ');

  if (typeof onClick === 'function') {
    return (
      <button type="button" className={classes} onClick={onClick} aria-label={label}>
        <ChevronDown size={18} strokeWidth={2.4} aria-hidden="true" />
      </button>
    );
  }

  return (
    <div className={classes} aria-hidden="true">
      <ChevronDown size={18} strokeWidth={2.4} />
    </div>
  );
}
