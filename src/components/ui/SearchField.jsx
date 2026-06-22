import { forwardRef } from 'react';

import IconButton from './IconButton';
import { appIcons } from './appIcons';
import { getControlA11yProps } from './sharedInputA11y';
import { sharedTextEntryControlClassName } from './sharedFieldStyles';
import styles from './SearchField.module.css';

const SearchIcon = appIcons.actions.search;
const ClearIcon = appIcons.actions.clear;

function joinClassNames(...values) {
  return values.filter(Boolean).join(' ');
}

const SearchField = forwardRef(function SearchField({
  id,
  name,
  value = '',
  onChange,
  onClear,
  placeholder = 'Search',
  disabled = false,
  ariaLabel,
  className = '',
  inputClassName = '',
  inputMode,
  pattern,
  helperId,
  errorId,
  invalid = false,
  'aria-describedby': describedBy,
}, ref) {
  const hasValue = Boolean(value);
  const normalizedPlaceholder = String(placeholder || '').toLowerCase();

  function handleChange(event) {
    onChange?.(event.target.value, event);
  }

  function handleClear() {
    onClear?.();
  }

  return (
    <div className={joinClassNames(styles.field, className)}>
      <span className={styles.searchIconSlot} aria-hidden="true">
        <SearchIcon size={15} strokeWidth={2.1} />
      </span>
      <input
        id={id}
        name={name || id}
        ref={ref}
        type="search"
        value={value}
        onChange={handleChange}
        placeholder={normalizedPlaceholder}
        inputMode={inputMode}
        pattern={pattern}
        className={joinClassNames(
          sharedTextEntryControlClassName,
          styles.input,
          inputClassName,
        )}
        disabled={disabled}
        {...getControlA11yProps({
          describedBy,
          helperId,
          errorId,
          invalid,
          ariaLabel: ariaLabel || normalizedPlaceholder,
        })}
        autoComplete="off"
        spellCheck="false"
      />
      {hasValue ? (
        <IconButton
          icon={ClearIcon}
          onClick={handleClear}
          title="Clear search"
          aria-label="Clear search"
          className={styles.clearButton}
          disabled={disabled}
          size={14}
          strokeWidth={2.15}
          allowCustomSize
          surface="always"
          highlight="hover"
          noPressEffect
        />
      ) : null}
    </div>
  );
});

export default SearchField;
