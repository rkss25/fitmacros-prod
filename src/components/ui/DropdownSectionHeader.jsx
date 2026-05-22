import { appIcons } from './appIcons';
import IconActionGroup from './IconActionGroup';

import styles from './DropdownSectionHeader.module.css';

export default function DropdownSectionHeader({
  title,
  count,
  expanded,
  onToggle,
  actions = [],
  leadingAction = null,
  padding = '12px 12px',
  countLabelSingular = 'item',
  countLabelPlural = 'items',
  subtitle = '',
  meta = '',
  titleAccessory = null,
  children = null,
}) {
  const ChevronIcon = expanded ? appIcons.controls.collapse : appIcons.controls.expand;
  const normalizedActions = [...actions];
  const isInteractive = typeof onToggle === 'function';

  if (leadingAction) {
    normalizedActions.unshift({
      key: 'leading-action',
      customNode: leadingAction,
      title: 'Section action',
    });
  }

  if (isInteractive) {
    normalizedActions.push({
      key: 'toggle',
      icon: ChevronIcon,
      onClick: onToggle,
      title: expanded ? 'Collapse section' : 'Expand section',
    });
  }

  const resolvedMeta =
    meta ||
    subtitle ||
    (typeof count === 'number'
      ? `${count} ${count === 1 ? countLabelSingular : countLabelPlural}`
      : '');

  const hasStructuredCopy = Boolean(title || resolvedMeta);
  const hasCustomChildren = children !== null && children !== undefined;

  function handleTriggerKeyDown(event) {
    if (!isInteractive) {
      return;
    }

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onToggle();
    }
  }

  return (
    <div className={styles.header} style={{ '--dropdown-section-header-padding': padding }}>
      <div
        role={isInteractive ? 'button' : undefined}
        tabIndex={isInteractive ? 0 : undefined}
        aria-expanded={isInteractive ? expanded : undefined}
        aria-label={isInteractive ? `${title || 'Section'}, ${expanded ? 'collapse' : 'expand'}` : undefined}
        onClick={isInteractive ? onToggle : undefined}
        onKeyDown={handleTriggerKeyDown}
        className={[styles.titleTrigger, !isInteractive ? styles.staticTitleTrigger : ''].filter(Boolean).join(' ')}
      >
        {hasCustomChildren ? (
          <div className={styles.customChildrenWrap}>{children}</div>
        ) : hasStructuredCopy ? (
          <div className={styles.copyLayout}>
            {title ? (
              <div className={styles.titleRow}>
                <span className={styles.title}>{title}</span>
                {titleAccessory ? (
                  <span className={styles.titleAccessory}>{titleAccessory}</span>
                ) : null}
              </div>
            ) : null}
            {resolvedMeta ? (
              <div className={styles.metaText}>{resolvedMeta}</div>
            ) : null}
          </div>
        ) : (
          <div className={styles.emptyTitleFallback} />
        )}
      </div>

      {normalizedActions.length ? (
        <div
          className={styles.controlsWrap}
          onClick={(event) => event.stopPropagation()}
        >
          <IconActionGroup actions={normalizedActions} />
        </div>
      ) : null}
    </div>
  );
}
