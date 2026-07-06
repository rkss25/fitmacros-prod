import useDisclosurePresence from './useDisclosurePresence';
import styles from './DisclosureMotion.module.css';

function joinClassNames(...values) {
  return values.filter(Boolean).join(' ');
}

export default function DisclosureMotion({
  open,
  children,
  className = '',
  contentClassName = '',
  as: Element = 'div',
  ...props
}) {
  const { shouldRender, motionState } = useDisclosurePresence(open);

  if (!shouldRender) {
    return null;
  }

  return (
    <Element
      {...props}
      className={joinClassNames(styles.root, className)}
      data-disclosure-motion="true"
      data-motion-state={motionState}
      aria-hidden={open ? undefined : 'true'}
    >
      <div className={joinClassNames(styles.content, contentClassName)}>{children}</div>
    </Element>
  );
}
