import { useRef, useState } from 'react';
import { Search, X, Zap } from 'lucide-react';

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
  quickAddInlineIconStyle,
  subtleHighlightBorderOnlyStyle,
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
  quickAddLabel = 'Add',
  cardStyle = {},
}) {
  const [searchFocused, setSearchFocused] = useState(false);
  const searchInputRef = useRef(null);
  const searchInputId = 'quick-add-search';

  function handleSearchClear() {
    onSearchChange?.('');
    searchInputRef.current?.focus();
  }

  return (
    <Card variant="subtle" style={{ ...stickyCardStyle, ...cardStyle }}>
      <div style={searchRowStyle}>
        <div style={searchFieldWrapStyle}>
          <Search size={15} strokeWidth={2.1} style={searchIconStyle} />
          <input
            id={searchInputId}
            name={searchInputId}
            aria-label={searchPlaceholder}
            ref={searchInputRef}
            className={sharedTextEntryControlClassName}
            value={searchValue}
            onChange={(event) => onSearchChange?.(event.target.value)}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            placeholder={searchPlaceholder}
            style={{
              ...searchInputStyle,
              ...(searchFocused ? subtleHighlightBorderOnlyStyle : null),
            }}
          />
          {searchValue ? (
            <button
              type="button"
              onClick={handleSearchClear}
              aria-label="Clear search"
              title="Clear search"
              data-no-press="true"
              style={clearSearchButtonStyle}
            >
              <X size={14} strokeWidth={2.15} />
            </button>
          ) : null}
        </div>
      </div>

      <div style={filterActionRowStyle}>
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
          <span style={quickAddInlineIconStyle}>
            <Zap size={13} strokeWidth={2.15} />
          </span>
          <span>{quickAddLabel}</span>
        </Button>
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
  gridTemplateColumns: 'minmax(0, 1fr)',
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
  padding: '0 40px 0 34px',
  lineHeight: 1,
};


const filterActionRowStyle = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr) auto',
  gap: 8,
  alignItems: 'center',
};


const clearSearchButtonStyle = {
  position: 'absolute',
  right: 2,
  top: '50%',
  transform: 'translateY(-50%)',
  width: 30,
  height: 30,
  minWidth: 30,
  minHeight: 30,
  padding: 0,
  border: 'none',
  background: 'transparent',
  color: 'var(--text-muted-ui)',
  display: 'grid',
  placeItems: 'center',
  cursor: 'pointer',
  borderRadius: 999,
  outline: 'none',
  WebkitAppearance: 'none',
  appearance: 'none',
  WebkitTapHighlightColor: 'transparent',
};
