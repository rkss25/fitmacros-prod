import { useEffect, useMemo, useRef, useState } from 'react';
import { CalendarDays, Check, Crown, X } from 'lucide-react';

import { TabButton, Tabs } from './Tabs';
import InlineActionGroup from './InlineActionGroup';
import { compactActionIconConfig } from './sharedButtonStyles';
import {
  formFieldBlockStyle,
  formFieldLabelStyle,
  formFieldSupportTextStyle,
  standardFormControlStyle,
} from './sharedFieldStyles';
import {
  formatDateRangeDisplay,
  getDateRangeSummary,
} from '../../lib/utils/dateRange';

function buildVisibleOptions(primaryOptions, moreOptions) {
  const visibleOptions = [];
  const seenValues = new Set();

  primaryOptions.forEach((option) => {
    if (!option?.value || seenValues.has(option.value)) {
      return;
    }

    if (option.value === 'custom') {
      seenValues.add(option.value);
      visibleOptions.push(option);
      return;
    }

    if (option.value === '180' || option.value === '365') {
      return;
    }

    visibleOptions.push(option);
    seenValues.add(option.value);
  });

  const customOption = moreOptions.find((option) => option?.value === 'custom');
  if (customOption && !seenValues.has(customOption.value)) {
    visibleOptions.push(customOption);
    seenValues.add(customOption.value);
  }

  return visibleOptions;
}

export default function DateRangeFilter({
  primaryOptions = [],
  moreOptions = [],
  selectedValue,
  startDate,
  endDate,
  onSelect,
  onApplyCustomRange,
  showSummary = true,
  lockedSummary = 'Available on Premium',
  onLockedOptionClick = null,
}) {
  const [customOpen, setCustomOpen] = useState(selectedValue === 'custom');
  const [draftRange, setDraftRange] = useState({
    startDate: startDate || '',
    endDate: endDate || '',
  });

  const fromInputRef = useRef(null);
  const toInputRef = useRef(null);
  const lastCommittedNonCustomValueRef = useRef(
    selectedValue && selectedValue !== 'custom'
      ? selectedValue
      : primaryOptions[0]?.value || '14'
  );

  useEffect(() => {
    setDraftRange({
      startDate: startDate || '',
      endDate: endDate || '',
    });
  }, [endDate, startDate]);

  useEffect(() => {
    if (selectedValue && selectedValue !== 'custom') {
      lastCommittedNonCustomValueRef.current = selectedValue;
      setCustomOpen(false);
    }

    if (selectedValue === 'custom') {
      setCustomOpen(true);
    }
  }, [selectedValue]);

  const visibleOptions = useMemo(() => {
    return buildVisibleOptions(primaryOptions, moreOptions);
  }, [moreOptions, primaryOptions]);

  const controlsGridColumns = useMemo(() => {
    const count = Math.max(visibleOptions.length, 1);
    return `repeat(${count}, minmax(0, 1fr))`;
  }, [visibleOptions.length]);

  const rangeSummary = useMemo(() => {
    if (!showSummary) {
      return '';
    }

    return getDateRangeSummary(startDate, endDate);
  }, [endDate, showSummary, startDate]);

  const formattedDraftStartDate = useMemo(() => {
    return draftRange.startDate
      ? formatDateRangeDisplay(draftRange.startDate)
      : '';
  }, [draftRange.startDate]);

  const formattedDraftEndDate = useMemo(() => {
    return draftRange.endDate ? formatDateRangeDisplay(draftRange.endDate) : '';
  }, [draftRange.endDate]);

  function handleOptionSelect(option) {
    if (option.locked) {
      onLockedOptionClick?.(option);
      return;
    }

    if (option.value === 'custom') {
      if (selectedValue && selectedValue !== 'custom') {
        lastCommittedNonCustomValueRef.current = selectedValue;
      }

      setCustomOpen(true);
      onSelect?.('custom');
      return;
    }

    setCustomOpen(false);
    lastCommittedNonCustomValueRef.current = option.value;
    onSelect?.(option.value);
  }

  function handleApplyCustomRange() {
    if (!draftRange.startDate || !draftRange.endDate) {
      return;
    }

    setCustomOpen(false);
    onApplyCustomRange?.({
      startDate: draftRange.startDate,
      endDate: draftRange.endDate,
    });
  }

  function handleCancelCustomRange() {
    setDraftRange({
      startDate: startDate || '',
      endDate: endDate || '',
    });
    setCustomOpen(false);

    const fallbackValue = lastCommittedNonCustomValueRef.current;
    if (fallbackValue) {
      onSelect?.(fallbackValue);
    }
  }

  function openPicker(inputRef) {
    const input = inputRef.current;
    if (!input) {
      return;
    }

    if (typeof input.showPicker === 'function') {
      input.showPicker();
      return;
    }

    input.focus();
    input.click();
  }

  function handleDateFieldActivate(inputRef) {
    openPicker(inputRef);
  }

  return (
    <div style={wrapStyle}>
      <div style={controlsRowStyle}>
        <Tabs
          marginTop="0"
          style={{
            ...primaryTabsStyle,
            gridTemplateColumns: controlsGridColumns,
          }}
        >
          {visibleOptions.map((option) => (
            <TabButton
              key={option.value}
              label={option.label}
              active={selectedValue === option.value}
              disabled={Boolean(option.locked) && !onLockedOptionClick}
              compact
              preventPointerFocus
              trailing={
                option.locked ? <Crown size={10} strokeWidth={2.2} /> : null
              }
              onClick={() => handleOptionSelect(option)}
              title={
                option.locked
                  ? `${option.label} ${lockedSummary}`
                  : `Show ${option.label}`
              }
              ariaLabel={`Show ${option.label}`}
              style={optionButtonStyle}
            />
          ))}
        </Tabs>
      </div>

      {showSummary ? (
        <div style={rangeSummaryWrapStyle}>
          <span style={rangeSummaryLabelStyle}>Range</span>
          <span style={rangeSummaryValueStyle}>{rangeSummary}</span>
        </div>
      ) : null}

      {customOpen ? (
        <div style={customPanelStyle}>
          <div style={customFieldsRowStyle}>
            <label style={dateFieldStyle}>
              <span style={dateFieldLabelStyle}>From</span>

              <button
                type="button"
                onClick={() => handleDateFieldActivate(fromInputRef)}
                style={dateInputWrapButtonStyle}
                aria-label="Select start date"
                title="Select start date"
              >
                <input
                  ref={fromInputRef}
                  type="date"
                  value={draftRange.startDate}
                  onChange={(event) =>
                    setDraftRange((current) => ({
                      ...current,
                      startDate: event.target.value,
                    }))
                  }
                  tabIndex={-1}
                  aria-hidden="true"
                  style={hiddenNativeDateInputStyle}
                />
                <input
                  type="text"
                  readOnly
                  value={formattedDraftStartDate}
                  placeholder="dd-Mmm-yyyy"
                  tabIndex={-1}
                  aria-hidden="true"
                  style={formattedDateInputStyle}
                />
                <span style={dateInputIconWrapStyle} aria-hidden="true">
                  <CalendarDays size={16} strokeWidth={2.1} />
                </span>
              </button>
            </label>

            <label style={dateFieldStyle}>
              <span style={dateFieldLabelStyle}>To</span>

              <button
                type="button"
                onClick={() => handleDateFieldActivate(toInputRef)}
                style={dateInputWrapButtonStyle}
                aria-label="Select end date"
                title="Select end date"
              >
                <input
                  ref={toInputRef}
                  type="date"
                  value={draftRange.endDate}
                  onChange={(event) =>
                    setDraftRange((current) => ({
                      ...current,
                      endDate: event.target.value,
                    }))
                  }
                  tabIndex={-1}
                  aria-hidden="true"
                  style={hiddenNativeDateInputStyle}
                />
                <input
                  type="text"
                  readOnly
                  value={formattedDraftEndDate}
                  placeholder="dd-Mmm-yyyy"
                  tabIndex={-1}
                  aria-hidden="true"
                  style={formattedDateInputStyle}
                />
                <span style={dateInputIconWrapStyle} aria-hidden="true">
                  <CalendarDays size={16} strokeWidth={2.1} />
                </span>
              </button>
            </label>
          </div>

          <div style={customFooterRowStyle}>
            <span style={customFooterTextStyle}>Choose a start and end date</span>

            <InlineActionGroup
              dividerHeight={compactActionIconConfig.dividerHeight}
              actions={[
                {
                  key: 'cancel-custom-range',
                  icon: X,
                  onClick: handleCancelCustomRange,
                  title: 'Cancel custom date range',
                },
                {
                  key: 'apply-custom-range',
                  icon: Check,
                  onClick: handleApplyCustomRange,
                  title: 'Apply custom date range',
                  disabled: !draftRange.startDate || !draftRange.endDate,
                },
              ]}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}

const wrapStyle = {
  display: 'grid',
  gap: 'var(--space-2)',
};

const controlsRowStyle = {
  display: 'grid',
  gap: 'var(--space-2)',
};

const primaryTabsStyle = {
  display: 'grid',
  gap: 'var(--space-2)',
  width: '100%',
  maxWidth: '100%',
};

const optionButtonStyle = {
  width: '100%',
  justifyContent: 'center',
};

const customPanelStyle = {
  display: 'grid',
  gap: 'var(--space-2)',
  padding: '10px',
  borderRadius: 'var(--radius-md)',
  border: '1px solid var(--divider)',
  background: 'var(--surface)',
};

const customFieldsRowStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: 'var(--space-2)',
  alignItems: 'start',
};

const dateFieldStyle = formFieldBlockStyle;

const dateFieldLabelStyle = formFieldLabelStyle;

const dateInputWrapButtonStyle = {
  position: 'relative',
  display: 'block',
  width: '100%',
  padding: 0,
  margin: 0,
  border: 'none',
  background: 'transparent',
  textAlign: 'left',
  cursor: 'pointer',
};

const hiddenNativeDateInputStyle = {
  position: 'absolute',
  inset: 0,
  opacity: 0,
  pointerEvents: 'none',
  width: '100%',
  height: '100%',
};

const formattedDateInputStyle = {
  ...standardFormControlStyle,
  padding: '6px 42px 6px 10px',
  color: 'var(--text)',
  cursor: 'pointer',
};

const dateInputIconWrapStyle = {
  position: 'absolute',
  right: 10,
  top: '50%',
  transform: 'translateY(-50%)',
  width: 22,
  height: 22,
  border: 'none',
  background: 'transparent',
  color: 'var(--text-muted-ui)',
  display: 'grid',
  placeItems: 'center',
  padding: 0,
  pointerEvents: 'none',
};

const customFooterRowStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 8,
  flexWrap: 'wrap',
};

const customFooterTextStyle = {
  fontSize: '11px',
  lineHeight: 1.2,
  color: 'var(--text-muted)',
};

const rangeSummaryWrapStyle = {
  minWidth: 0,
  display: 'flex',
  alignItems: 'center',
  gap: 6,
  padding: '7px 10px',
  minHeight: 30,
  borderRadius: 'var(--radius-md)',
  border: '1px solid var(--divider)',
  background: 'var(--surface)',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
};

const rangeSummaryLabelStyle = {
  fontSize: '11px',
  color: 'var(--text-muted)',
  lineHeight: 1.1,
  flexShrink: 0,
};

const rangeSummaryValueStyle = {
  minWidth: 0,
  fontSize: '11px',
  color: 'var(--text-muted-ui)',
  fontWeight: 500,
  lineHeight: 1.1,
};

// FILE: /src/components/ui/DateRangeFilter.jsx
