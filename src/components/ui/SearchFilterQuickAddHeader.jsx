import { useRef, useState } from 'react';

import ActionMenu from './ActionMenu';
import TapFeedbackButton from './TapFeedbackButton';
import Card from './Card';
import IconButton from './IconButton';
import SearchField from './SearchField';
import { appIcons } from './appIcons';
import styles from './SearchFilterQuickAddHeader.module.css';

const PlusIcon = appIcons.actions.add;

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
  quickAddMenuItems = [],
  quickAddTriggerTitle = 'Add food',
  cardStyle = {},
  cardClassName = '',
}) {
  const searchInputRef = useRef(null);
  const [quickAddMenuOpen, setQuickAddMenuOpen] = useState(false);
  const searchInputId = 'quick-add-search';
  const hasQuickAddMenu = quickAddMenuItems.length > 0;
  function handleSearchClear() {
    onSearchChange?.('');
    searchInputRef.current?.focus();
  }

  return (
    <Card
      variant="subtle"
      data-uiux-search-toolbar="true"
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
        {hasQuickAddMenu ? (
          <ActionMenu
            items={quickAddMenuItems}
            open={quickAddMenuOpen}
            onOpenChange={setQuickAddMenuOpen}
            triggerTitle={quickAddTriggerTitle}
            disabled={quickAddDisabled}
            align="right"
            menuVariant="primary"
            renderTrigger={({ open: menuOpen, disabled, title, toggle, triggerProps }) => (
              <IconButton
                {...triggerProps}
                icon={PlusIcon}
                onClick={toggle}
                disabled={disabled}
                title={title}
                aria-label={title}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                size={19}
                strokeWidth={2.3}
                variant="primary"
                className={styles.quickAddMenuButton}
              />
            )}
          />
        ) : (
          <IconButton
            icon={PlusIcon}
            onClick={onQuickAdd}
            disabled={quickAddDisabled}
            title={quickAddLabel}
            aria-label={quickAddLabel}
            size={19}
            strokeWidth={2.3}
            variant="primary"
            className={styles.quickAddMenuButton}
          />
        )}
      </div>

      <div className={styles.filterActionRow}>
        <div className={styles.inlineFilterRow}>
          {filterOptions.map((option) => {
            const active = activeFilter === option.key;

            return (
              <TapFeedbackButton
                key={option.key}
                type="button"
                noPressEffect
                onClick={() => onFilterChange?.(option.key)}
                data-selection-key={option.key}
                data-selection-active={active ? 'true' : 'false'}
                data-filter-label={option.label}
                className={[
                  styles.filterButton,
                  active ? styles.filterButtonActive : '',
                ].filter(Boolean).join(' ')}
              >
                <span className={styles.filterLabel}>{option.label}</span>
              </TapFeedbackButton>
            );
          })}
        </div>
      </div>
    </Card>
  );
}
