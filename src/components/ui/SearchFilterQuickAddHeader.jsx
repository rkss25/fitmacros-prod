import { useRef, useState } from 'react';

import Button from './Button';
import Card from './Card';
import { appIcons } from './appIcons';
import { sharedTextEntryControlClassName } from './sharedFieldStyles';
import styles from './SearchFilterQuickAddHeader.module.css';

const SearchIcon = appIcons.actions.search;
const ClearIcon = appIcons.actions.clear;
const QuickAddIcon = appIcons.actions.quickAdd;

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
  cardClassName = '',
}) {
  const [searchFocused, setSearchFocused] = useState(false);
  const searchInputRef = useRef(null);
  const searchInputId = 'quick-add-search';

  function handleSearchClear() {
    onSearchChange?.('');
    searchInputRef.current?.focus();
  }

  return (
    <Card
      variant="subtle"
      className={[styles.card, cardClassName].filter(Boolean).join(' ')}
      style={cardStyle}
    >
      <div className={styles.searchRow}>
        <div className={styles.searchFieldWrap}>
          <SearchIcon size={15} strokeWidth={2.1} className={styles.searchIcon} />
          <input
            id={searchInputId}
            name={searchInputId}
            aria-label={searchPlaceholder}
            ref={searchInputRef}
            value={searchValue}
            onChange={(event) => onSearchChange?.(event.target.value)}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            placeholder={searchPlaceholder}
            className={[
              sharedTextEntryControlClassName,
              styles.searchInput,
              searchFocused ? styles.searchInputFocused : '',
            ].filter(Boolean).join(' ')}
          />
          {searchValue ? (
            <button
              type="button"
              onClick={handleSearchClear}
              aria-label="Clear search"
              title="Clear search"
              data-no-press="true"
              className={styles.clearSearchButton}
            >
              <ClearIcon size={14} strokeWidth={2.15} />
            </button>
          ) : null}
        </div>
      </div>

      <div className={styles.filterActionRow}>
        <div className={styles.inlineFilterRow}>
          {filterOptions.map((option) => {
            const active = activeFilter === option.key;

            return (
              <button
                key={option.key}
                type="button"
                data-no-press="true"
                onClick={() => onFilterChange?.(option.key)}
                className={[
                  styles.filterButton,
                  active ? styles.filterButtonActive : '',
                ].filter(Boolean).join(' ')}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        <Button
          variant="primary"
          onClick={onQuickAdd}
          disabled={quickAddDisabled}
          compact
          className={styles.quickAddButton}
        >
          <span className={styles.quickAddIcon}>
            <QuickAddIcon size={14} strokeWidth={2.15} />
          </span>
          <span>{quickAddLabel}</span>
        </Button>
      </div>
    </Card>
  );
}
