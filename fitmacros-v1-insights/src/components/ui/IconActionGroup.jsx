import IconButton from './IconButton';
import {
  compactActionButtonWrapStyle,
  compactActionDividerStyle,
  compactActionIconConfig,
  compactHeaderControlsWrapStyle,
} from './sharedButtonStyles';

export default function IconActionGroup({
  actions = [],
  style = {},
  dividerHeight = compactActionIconConfig.dividerHeight,
}) {
  const visibleActions = actions.filter(Boolean);

  if (!visibleActions.length) {
    return null;
  }

  return (
    <div style={{ ...groupStyle, ...style }}>
      {visibleActions.map((action, index) => {
        const key = action.key || action.title || index;

        return (
          <div key={key} style={actionSlotStyle}>
            {index > 0 ? (
              <span
                aria-hidden="true"
                style={{
                  ...compactActionDividerStyle,
                  height: dividerHeight,
                }}
              />
            ) : null}

            {action.customNode ? (
              <div style={customNodeWrapStyle}>{action.customNode}</div>
            ) : (
              <span style={compactActionButtonWrapStyle}>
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

const groupStyle = {
  ...compactHeaderControlsWrapStyle,
};

const actionSlotStyle = {
  display: 'inline-flex',
  alignItems: 'center',
};

const customNodeWrapStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  flexShrink: 0,
};

// FILE: /src/components/ui/IconActionGroup.jsx