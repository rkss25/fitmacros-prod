import IconButton from './IconButton';
import { compactActionIconConfig } from './sharedButtonStyles';

import styles from './IconActionGroup.module.css';

export default function IconActionGroup({
  actions = [],
  style = {},
  className = '',
  dividerHeight = compactActionIconConfig.dividerHeight,
}) {
  const visibleActions = actions.filter(Boolean);

  if (!visibleActions.length) {
    return null;
  }

  return (
    <div
      className={`${styles.group}${className ? ` ${className}` : ''}`}
      style={style}
    >
      {visibleActions.map((action, index) => {
        const key = action.key || action.title || index;

        return (
          <div key={key} className={styles.actionSlot}>
            {index > 0 ? (
              <span
                aria-hidden="true"
                className={styles.divider}
                style={{ '--icon-action-divider-height': dividerHeight }}
              />
            ) : null}

            {action.customNode ? (
              <div className={styles.customNodeWrap}>{action.customNode}</div>
            ) : (
              <span className={styles.buttonWrap}>
                <IconButton
                  icon={action.icon}
                  onClick={action.onClick}
                  disabled={action.disabled}
                  title={action.title}
                  active={action.active}
                  size={action.size || compactActionIconConfig.iconSize}
                  strokeWidth={
                    action.strokeWidth === undefined
                      ? compactActionIconConfig.strokeWidth
                      : action.strokeWidth
                  }
                  noPressEffect={
                    action.noPressEffect === undefined
                      ? true
                      : action.noPressEffect
                  }
                  variant={action.variant || 'plain'}
                  surface={action.surface}
                  highlight={action.highlight}
                  highlighted={action.highlighted}
                  highlightSurface={action.highlightSurface}
                  allowDisabledHighlight={action.allowDisabledHighlight}
                  preserveDisabledVisual={action.preserveDisabledVisual}
                  preventPointerFocus={
                    action.preventPointerFocus === undefined
                      ? true
                      : action.preventPointerFocus
                  }
                  style={action.style}
                />
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
