import { appIcons } from './appIcons';

import Card from './Card';
import IconButton from './IconButton';
import CountPill from './CountPill';
import styles from './LogSectionCard.module.css';

function joinClassNames(...values) {
  return values.filter(Boolean).join(' ');
}

export default function LogSectionCard({
  icon: Icon,
  iconClassName = '',
  iconColor = '',
  title,
  statusText = '',
  metaText = '',
  metaClassName = '',
  expanded = true,
  onToggle,
  toggleTitle = '',
  headerActions = [],
  headerExtras = null,
  topRightMeta = null,
  disabled = false,
  className = '',
  bodyClassName = '',
  compact = false,
  emptyText = '',
  children = null,
}) {
  const ToggleIcon = expanded ? appIcons.controls.collapse : appIcons.controls.expand;
  const canToggle = typeof onToggle === 'function' && !disabled;
  const resolvedToggleTitle =
    toggleTitle || `${expanded ? 'Collapse' : 'Expand'} ${String(title || 'section').toLowerCase()}`;

  return (
    <Card
      variant="subtle"
      padding="0"
      className={joinClassNames(styles.card, topRightMeta ? styles.hasTopRightMeta : '', compact ? styles.compact : '', disabled ? styles.disabled : '', className)}
    >
      {topRightMeta ? <div className={styles.topRightMeta}>{topRightMeta}</div> : null}
      <div className={styles.header}>
        {Icon ? (
          <div
            className={joinClassNames(styles.iconWrap, iconClassName)}
            style={iconColor ? { '--log-section-icon-color': iconColor } : undefined}
            aria-hidden="true"
          >
            <Icon size={compact ? 18 : 30} strokeWidth={compact ? 2.25 : 2.45} />
          </div>
        ) : null}

        <div className={styles.copy}>
          <div className={styles.titleRow}>
            <h3 className={styles.title}>{title}</h3>
            {statusText ? <CountPill className={styles.countPill}>{statusText}</CountPill> : null}
          </div>
          {metaText ? <p className={joinClassNames(styles.meta, metaClassName)}>{metaText}</p> : null}
        </div>

        <div className={styles.actions}>
          {headerExtras}
          {headerActions.map((action) => {
            const ActionIcon = action.icon;
            const ActionLockIcon = appIcons.premium.lock;

            return (
              <span
                key={action.key || action.title}
                className={joinClassNames(styles.headerActionWrap, action.locked ? styles.headerActionLocked : '')}
              >
              <IconButton
                icon={ActionIcon}
                onClick={action.onClick}
                title={action.title}
                aria-label={action['aria-label'] || action.title}
                disabled={disabled || action.disabled}
                size={action.size || 18}
                strokeWidth={action.strokeWidth || 2.25}
                noPressEffect
                variant="plain"
                className={joinClassNames(styles.headerButton, action.className)}
              />
              {action.locked ? (
                <span className={styles.headerActionLock} aria-hidden="true">
                  <ActionLockIcon size={10} strokeWidth={3} />
                </span>
              ) : null}
              </span>
            );
          })}

          {onToggle ? (
            <IconButton
              icon={ToggleIcon}
              onClick={canToggle ? onToggle : undefined}
              title={resolvedToggleTitle}
              aria-label={resolvedToggleTitle}
              aria-expanded={expanded}
              disabled={!canToggle}
              size={18}
              strokeWidth={2.25}
              noPressEffect
              variant="plain"
              className={styles.headerButton}
            />
          ) : null}
        </div>
      </div>

      {expanded ? (
        children ? (
          <div className={joinClassNames(styles.body, bodyClassName)}>{children}</div>
        ) : emptyText ? (
          <div className={styles.emptyRow}>
            <span>{emptyText}</span>
          </div>
        ) : null
      ) : null}
    </Card>
  );
}
