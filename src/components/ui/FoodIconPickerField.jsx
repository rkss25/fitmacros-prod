import { useEffect, useMemo, useRef, useState } from 'react';
import { Plus } from 'lucide-react';

import { FOOD_ICON_OPTIONS, normalizeFoodIconId } from '../../domain/foodIcons';
import BottomComposer from './BottomComposer';
import FoodIconBadge from './FoodIconBadge';
import IconButton from './IconButton';
import { appIcons } from './appIcons';
import { sharedTextEntryControlClassName } from './sharedFieldStyles';

import styles from './FoodIconPickerField.module.css';

const SearchIcon = appIcons.actions.search;
const ClearIcon = appIcons.actions.clear;
const INITIAL_VISIBLE_ICON_COUNT = 36;
const ICON_RENDER_BATCH_SIZE = 24;

function joinClassNames(...values) {
  return values.filter(Boolean).join(' ');
}

function matchesSearch(icon, query) {
  if (!query) {
    return true;
  }

  const haystack = [icon.label, icon.id, ...(icon.keywords || [])]
    .join(' ')
    .toLowerCase();

  return haystack.includes(query);
}

function queueRenderBatch(callback) {
  if (typeof window === 'undefined') {
    callback();
    return undefined;
  }

  if (typeof window.requestIdleCallback === 'function') {
    const idleId = window.requestIdleCallback(callback, { timeout: 180 });
    return () => window.cancelIdleCallback(idleId);
  }

  const timeoutId = window.setTimeout(callback, 24);
  return () => window.clearTimeout(timeoutId);
}

export default function FoodIconPickerField({ value = '', category = '', onChange, disabled = false }) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [visibleIconCount, setVisibleIconCount] = useState(INITIAL_VISIBLE_ICON_COUNT);
  const searchInputRef = useRef(null);
  const selectedValue = normalizeFoodIconId(value);
  const selectedIcon = FOOD_ICON_OPTIONS.find((icon) => icon.id === selectedValue) || null;
  const query = searchValue.trim().toLowerCase();

  const filteredIcons = useMemo(
    () => FOOD_ICON_OPTIONS.filter((icon) => matchesSearch(icon, query)),
    [query],
  );

  const renderedIcons = query
    ? filteredIcons
    : filteredIcons.slice(0, visibleIconCount);

  useEffect(() => {
    if (!pickerOpen) {
      setVisibleIconCount(INITIAL_VISIBLE_ICON_COUNT);
      return undefined;
    }

    if (query) {
      setVisibleIconCount(filteredIcons.length);
      return undefined;
    }

    let cancelled = false;
    let cancelQueuedBatch;
    let nextVisibleCount = Math.min(INITIAL_VISIBLE_ICON_COUNT, filteredIcons.length);

    setVisibleIconCount(nextVisibleCount);

    function runNextBatch() {
      if (cancelled) {
        return;
      }

      nextVisibleCount = Math.min(
        nextVisibleCount + ICON_RENDER_BATCH_SIZE,
        filteredIcons.length,
      );
      setVisibleIconCount(nextVisibleCount);

      if (nextVisibleCount < filteredIcons.length) {
        cancelQueuedBatch = queueRenderBatch(runNextBatch);
      }
    }

    if (nextVisibleCount < filteredIcons.length) {
      cancelQueuedBatch = queueRenderBatch(runNextBatch);
    }

    return () => {
      cancelled = true;
      cancelQueuedBatch?.();
    };
  }, [filteredIcons.length, pickerOpen, query]);

  function handleSelect(nextValue) {
    onChange?.(nextValue);
    setPickerOpen(false);
    setSearchValue('');
  }

  function handleSearchClear() {
    setSearchValue('');
    searchInputRef.current?.focus();
  }

  return (
    <section className={styles.field} aria-labelledby="food-icon-field-label">
      <span id="food-icon-field-label" className={styles.visuallyHidden}>Food icon</span>
      <button
        type="button"
        className={joinClassNames(
          styles.triggerButton,
          selectedValue ? styles.triggerButtonSelected : styles.triggerButtonEmpty,
        )}
        onClick={() => setPickerOpen(true)}
        disabled={disabled}
        aria-label={selectedIcon ? `Change food icon, selected ${selectedIcon.label}` : 'Choose food icon'}
      >
        {selectedValue ? (
          <FoodIconBadge
            foodIconId={selectedValue}
            category={category}
            label={selectedIcon?.label || 'Selected food icon'}
            size="lg"
            presentation="bare"
            imageLoading="eager"
          />
        ) : (
          <span className={styles.emptyIconBox} aria-hidden="true">
            <Plus size={24} strokeWidth={2.1} />
          </span>
        )}
      </button>
      <BottomComposer
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        title="Set icon"
        subtitle="Choose a simple icon for this meal."
        width="460px"
        variant="config"
        surface="card"
        showCloseButton={false}
        dismissOnBackdrop={false}
        headerAlign="center"
        zIndex={1320}
        initialFocusTarget="container"
      >
        <div className={styles.pickerPanel}>
          <div className={styles.searchFieldWrap}>
            <span className={styles.searchIconSlot} aria-hidden="true">
              <SearchIcon size={15} strokeWidth={2.1} />
            </span>
            <input
              ref={searchInputRef}
              type="text"
              value={searchValue}
              onChange={(event) => setSearchValue(event.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              placeholder="Search icons"
              className={[
                sharedTextEntryControlClassName,
                styles.searchInput,
                searchFocused ? styles.searchInputFocused : '',
              ].filter(Boolean).join(' ')}
              disabled={disabled}
              aria-label="Search food icons"
            />
            {searchValue ? (
              <IconButton
                icon={ClearIcon}
                onClick={handleSearchClear}
                title="Clear search"
                aria-label="Clear search"
                className={styles.clearSearchButton}
                disabled={disabled}
                size={14}
                strokeWidth={2.15}
                allowCustomSize
                surface="hover"
                highlight="hover"
              />
            ) : null}
          </div>

          <div className={styles.grid} role="radiogroup" aria-labelledby="food-icon-field-label">
            {renderedIcons.map((icon) => {
              const active = selectedValue === icon.id;
              return (
                <button
                  key={icon.id}
                  type="button"
                  className={joinClassNames(styles.optionButton, active ? styles.optionButtonActive : '')}
                  onClick={() => handleSelect(icon.id)}
                  disabled={disabled}
                  aria-checked={active}
                  role="radio"
                  title={icon.label}
                  aria-label={icon.label}
                >
                  <FoodIconBadge foodIconId={icon.id} label={icon.label} size="sm" presentation="bare" />
                  <span className={styles.optionLabel}>{icon.label}</span>
                </button>
              );
            })}
          </div>

          {!filteredIcons.length ? (
            <p className={styles.emptyText}>No icons match “{searchValue.trim()}”. Try another search.</p>
          ) : null}
        </div>
      </BottomComposer>
    </section>
  );
}
