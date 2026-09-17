import { useState } from 'react';

import { appIcons } from './appIcons';

import Card from './Card';
import ActionMenu from './ActionMenu';
import IconButton from './IconButton';
import CountPill from './CountPill';
import DisclosureMotion from './DisclosureMotion';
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
  filterOptions = [],
  activeFilterKey = '',
  activeFilterLabel = '',
  onFilterSelect,
  onFilterClear,
  filterTitle = 'Filter section',
  topRightMeta = null,
  disabled = false,
  className = '',
  bodyClassName = '',
  compact = false,
  emptyText = '',
  children = null,
}) {
  const [filterMenuOpen, setFilterMenuOpen] = useState(false);
  const FilterIcon = activeFilterLabel ? appIcons.controls.filterActive : appIcons.controls.filter;
  const hasFilterMenu = filterOptions.length > 0 && typeof onFilterSelect === 'function';
  const canToggle = typeof onToggle === 'function' && !disabled;
  const resolvedToggleTitle =
    toggleTitle || `${expanded ? 'Collapse' : 'Expand'} ${String(title || 'section').toLowerCase()}`;

  function handleHeaderClick(event) {
    if (!canToggle || event.defaultPrevented) return;

    const interactiveTarget = event.target.closest?.(
      'button, a, input, textarea, select, [role="menuitem"], [data-section-header-action="true"]'
    );

    if (interactiveTarget) return;

    onToggle();
  }

  function handleHeaderKeyDown(event) {
    if (!canToggle || (event.key !== 'Enter' && event.key !== ' ')) return;
    if (event.target !== event.currentTarget) return;

    event.preventDefault();
    onToggle();
  }

  return (
    <Card
      variant="subtle"
      data-uiux-grouped-section="true"
      padding="0"
      className={joinClassNames(styles.card, topRightMeta ? styles.hasTopRightMeta : '', compact ? styles.compact : '', disabled ? styles.disabled : '', className)}
    >
      {topRightMeta ? <div className={styles.topRightMeta}>{topRightMeta}</div> : null}
      <div
        data-uiux-group-header="true"
        className={joinClassNames(styles.header, canToggle ? styles.headerInteractive : '')}
        role={canToggle ? 'button' : undefined}
        tabIndex={canToggle ? 0 : undefined}
        aria-label={canToggle ? resolvedToggleTitle : undefined}
        aria-expanded={canToggle ? expanded : undefined}
        onClick={handleHeaderClick}
        onKeyDown={handleHeaderKeyDown}
      >
        {Icon ? (
          <div
            data-uiux-group-icon="true"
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

        <div className={styles.actions} data-section-header-action="true">
          {headerExtras}
          {hasFilterMenu ? (
            <ActionMenu
              items={filterOptions.map((option) => {
                const active = activeFilterKey === option.key;

                return {
                  ...option,
                  active,
                  hideIcon: !option.icon,
                  onSelect: () => {
                    if (active && typeof onFilterClear === 'function') {
                      onFilterClear();
                      return;
                    }

                    onFilterSelect(option.key);
                  },
                };
              })}
              open={filterMenuOpen}
              onOpenChange={setFilterMenuOpen}
              triggerTitle={filterTitle}
              disabled={disabled}
              align="right"
              activeIcon={null}
              motion="none"
              renderTrigger={({ open: menuOpen, disabled: triggerDisabled, title, toggle, triggerProps }) => (
                <IconButton
                  {...triggerProps}
                  icon={FilterIcon}
                  onClick={toggle}
                  disabled={triggerDisabled}
                  title={title}
                  aria-label={title}
                  aria-haspopup="menu"
                  aria-expanded={menuOpen}
                  size={18}
                  strokeWidth={2.25}
                  variant="plain"
                  surface="always"
                  className={styles.headerButton}
                />
              )}
            />
          ) : null}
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

        </div>
      </div>

      <DisclosureMotion open={expanded} className={styles.bodyMotion}>
        {children ? (
          <div data-uiux-group-body="true" className={joinClassNames(styles.body, bodyClassName)}>{children}</div>
        ) : emptyText ? (
          <div className={styles.emptyRow}>
            <span>{emptyText}</span>
          </div>
        ) : null}
      </DisclosureMotion>
    </Card>
  );
}
