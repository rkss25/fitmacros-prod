import { useRef } from 'react';

import Button from './Button';
import Card from './Card';
import SearchField from './SearchField';
import { appIcons } from './appIcons';
import styles from './SearchFilterQuickAddHeader.module.css';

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
      <div className={styles.searchActionRow}>
        <SearchField
          id={searchInputId}
          ref={searchInputRef}
          value={searchValue}
          onChange={(nextValue) => onSearchChange?.(nextValue)}
          onClear={handleSearchClear}
          placeholder={searchPlaceholder}
          ariaLabel={searchPlaceholder}
        />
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
      </div>
    </Card>
  );
}
