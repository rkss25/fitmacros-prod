import { useState } from 'react';

import {
  compactSegmentedOptionActiveStyles,
  compactSegmentedOptionStyles,
  subtleHighlightSurfaceHoverStyle,
} from './sharedButtonStyles';

export default function CategoryFilterBar({
  options = [],
  activeKey = '',
  onChange,
  ariaLabel = 'Category filters',
  style = {},
}) {
  return (
    <div style={{ ...railWrapStyle, ...style }}>
      <div style={railScrollStyle} role="tablist" aria-label={ariaLabel}>
        {options.map((option) => (
          <FilterChip
            key={option.key}
            option={option}
            selected={option.key === activeKey}
            onClick={() => onChange?.(option.key)}
          />
        ))}
      </div>
    </div>
  );
}

function FilterChip({ option, selected, onClick }) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [pressed, setPressed] = useState(false);
  const showInteraction = hovered || focused || pressed;

  return (
    <button
      type="button"
      data-no-press="true"
      role="tab"
      aria-selected={selected}
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => { setHovered(false); setPressed(false); }}
      onFocus={() => setFocused(true)}
      onBlur={() => { setFocused(false); setPressed(false); }}
      onMouseDown={() => setPressed(true)}
      onMouseUp={() => setPressed(false)}
      onPointerDown={() => setPressed(true)}
      onPointerUp={() => setPressed(false)}
      style={{
        ...chipStyle,
        ...(selected ? selectedChipStyle : null),
        ...(showInteraction ? interactionChipStyle : null),
      }}
    >
      {option.label}
    </button>
  );
}

const railWrapStyle = {
  minWidth: 0,
};

const railScrollStyle = {
  display: 'flex',
  flexWrap: 'nowrap',
  gap: 8,
  alignItems: 'center',
  minWidth: 0,
  overflowX: 'auto',
  overflowY: 'hidden',
  scrollbarWidth: 'none',
  msOverflowStyle: 'none',
  WebkitOverflowScrolling: 'touch',
  paddingBottom: 2,
};

const chipStyle = {
  ...compactSegmentedOptionStyles,
  flexShrink: 0,
  whiteSpace: 'nowrap',
  WebkitAppearance: 'none',
  appearance: 'none',
  WebkitTapHighlightColor: 'transparent',
};

const selectedChipStyle = {
  ...compactSegmentedOptionActiveStyles,
};

const interactionChipStyle = {
  ...subtleHighlightSurfaceHoverStyle,
};
