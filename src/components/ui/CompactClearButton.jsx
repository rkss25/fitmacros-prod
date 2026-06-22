import { appIcons } from './appIcons';
import IconButton from './IconButton';
import styles from './CompactClearButton.module.css';

function joinClassNames(...values) {
  return values.filter(Boolean).join(' ');
}

export default function CompactClearButton({
  title = 'Clear',
  'aria-label': ariaLabel,
  className = '',
  size = 14,
  strokeWidth = 2.15,
  ...props
}) {
  const ClearIcon = appIcons.actions.clear;

  return (
    <IconButton
      icon={ClearIcon}
      title={title}
      aria-label={ariaLabel || title}
      className={joinClassNames(styles.button, className)}
      size={size}
      strokeWidth={strokeWidth}
      allowCustomSize
      surface="always"
      highlight="hover"
      noPressEffect
      {...props}
    />
  );
}
