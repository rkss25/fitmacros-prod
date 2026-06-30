import { useRef, useState } from 'react';

import ActionMenu from './ActionMenu';
import Button from './Button';
import TapFeedbackButton from './TapFeedbackButton';
import Card from './Card';
import IconButton from './IconButton';
import SearchField from './SearchField';
import { appIcons } from './appIcons';
import styles from './SearchFilterQuickAddHeader.module.css';

const QuickAddIcon = appIcons.actions.quickAdd;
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
            panelWidth={196}
            align="right"
            renderTrigger={({ open: menuOpen, disabled, title, toggle }) => (
              <IconButton
                icon={PlusIcon}
                onClick={toggle}
                disabled={disabled}
                active={menuOpen}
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
          <Button
            variant="primary"
            onClick={onQuickAdd}
            disabled={quickAddDisabled}
            size="small"
            className={styles.quickAddButton}
          >
            <span className={styles.quickAddIcon}>
              <QuickAddIcon size={14} strokeWidth={2.15} />
            </span>
            <span>{quickAddLabel}</span>
          </Button>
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
                data-no-press="true"
                onClick={() => onFilterChange?.(option.key)}
                className={[
                  styles.filterButton,
                  active ? styles.filterButtonActive : '',
                ].filter(Boolean).join(' ')}
              >
                {option.label}
              </TapFeedbackButton>
            );
          })}
        </div>
      </div>
    </Card>
  );
}
