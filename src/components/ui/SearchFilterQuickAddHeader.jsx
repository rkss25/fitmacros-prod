import { Search } from 'lucide-react';

import Button from './Button';
import Card from './Card';
import {
  sharedTextEntryControlClassName,
  standardFormControlStyle,
} from './sharedFieldStyles';
import {
  compactSecondaryButtonStyle,
  inlineFilterButtonActiveStyle,
  inlineFilterButtonStyle,
  inlineFilterOptionWrapStyle,
  inlineFilterRowStyle,
  quickAddInlineButtonStyle,
} from './sharedButtonStyles';

export default function SearchFilterQuickAddHeader({
  searchPlaceholder = 'Search',
  searchValue,
  onSearchChange,
  filterOptions = [],
  activeFilter = 'all',
  onFilterChange,
  onQuickAdd,
  quickAddDisabled = false,
  quickAddLabel = 'Quick Add',
  cardStyle = {},
}) {
  return (
    <Card variant="subtle" style={{ ...stickyCardStyle, ...cardStyle }}>
      <div style={searchRowStyle}>
        <div style={searchFieldWrapStyle}>
          <Search size={15} strokeWidth={2.1} style={searchIconStyle} />
          <input
            className={sharedTextEntryControlClassName}
            value={searchValue}
            onChange={(event) => onSearchChange?.(event.target.value)}
            placeholder={searchPlaceholder}
            style={searchInputStyle}
          />
        </div>

        <Button
          variant="secondary"
          onClick={onQuickAdd}
          disabled={quickAddDisabled}
          compact
          style={{
            ...compactSecondaryButtonStyle,
            ...quickAddInlineButtonStyle,
          }}
        >
          {quickAddLabel}
        </Button>
      </div>

      <div style={inlineFilterRowStyle}>
        {filterOptions.map((option, index) => {
          const active = activeFilter === option.key;

          return (
            <div
              key={option.key}
              style={{
                ...inlineFilterOptionWrapStyle,
                paddingLeft: index > 0 ? 4 : 0,
              }}
            >
              <button
                type="button"
                data-no-press="true"
                onClick={() => onFilterChange?.(option.key)}
                style={{
                  ...inlineFilterButtonStyle,
                  ...(active ? inlineFilterButtonActiveStyle : null),
                }}
              >
                {option.label}
              </button>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

const stickyCardStyle = {
  display: 'grid',
  gap: 10,
};

const searchRowStyle = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr) auto',
  gap: 8,
  alignItems: 'center',
};

const searchFieldWrapStyle = {
  position: 'relative',
  minWidth: 0,
};

const searchIconStyle = {
  position: 'absolute',
  left: 12,
  top: '50%',
  transform: 'translateY(-50%)',
  color: 'var(--text-muted-ui)',
  pointerEvents: 'none',
};

const searchInputStyle = {
  ...standardFormControlStyle,
  width: '100%',
  minHeight: 34,
  height: 34,
  padding: '0 10px 0 34px',
  lineHeight: 1,
};
