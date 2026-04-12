import { ChevronDown, ChevronUp } from 'lucide-react';
import {
  sectionHeaderCopyLayoutStyle,
  sectionHeaderMetaTextStyle,
} from '../layout/screenLayout';
import { typography } from '../../styles/typography';
import {
  compactActionIconConfig,
  compactHeaderControlsWrapStyle,
} from './sharedButtonStyles';
import IconActionGroup from './IconActionGroup';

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
  children = null,
}) {
  const ChevronIcon = expanded ? ChevronUp : ChevronDown;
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
    <div style={{ ...headerStyle, padding }}>
      <div
        role={isInteractive ? 'button' : undefined}
        tabIndex={isInteractive ? 0 : undefined}
        aria-expanded={isInteractive ? expanded : undefined}
        aria-label={isInteractive ? `${title || 'Section'}, ${expanded ? 'collapse' : 'expand'}` : undefined}
        onClick={isInteractive ? onToggle : undefined}
        onKeyDown={handleTriggerKeyDown}
        style={{
          ...titleTriggerStyle,
          ...(isInteractive ? null : staticTitleTriggerStyle),
        }}
      >
        {hasCustomChildren ? (
          <div style={customChildrenWrapStyle}>{children}</div>
        ) : hasStructuredCopy ? (
          <div style={sectionHeaderCopyLayoutStyle}>
            {title ? <div style={titleStyle}>{title}</div> : null}
            {resolvedMeta ? (
              <div style={sectionHeaderMetaTextStyle}>{resolvedMeta}</div>
            ) : null}
          </div>
        ) : (
          <div style={emptyTitleFallbackStyle} />
        )}
      </div>

      {normalizedActions.length ? (
        <div
          style={controlsWrapStyle}
          onClick={(event) => event.stopPropagation()}
        >
          <IconActionGroup actions={normalizedActions} />
        </div>
      ) : null}
    </div>
  );
}

const headerStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: 'var(--space-2)',
  minHeight: compactActionIconConfig.buttonSize,
};

const titleTriggerStyle = {
  flex: 1,
  minWidth: 0,
  border: 'none',
  background: 'transparent',
  padding: 0,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-start',
  gap: 'var(--space-2)',
  cursor: 'pointer',
  textAlign: 'left',
  ...typography.body,
};

const staticTitleTriggerStyle = {
  cursor: 'default',
};

const customChildrenWrapStyle = {
  minWidth: 0,
  width: '100%',
  display: 'flex',
  alignItems: 'center',
};

const emptyTitleFallbackStyle = {
  minHeight: 18,
  flex: 1,
};

const controlsWrapStyle = {
  ...compactHeaderControlsWrapStyle,
  marginLeft: 'auto',
  alignSelf: 'center',
};

const titleStyle = {
  ...typography.mainDropdownLabel,
};

// FILE: /src/components/ui/DropdownSectionHeader.jsx
