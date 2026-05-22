import { useEffect, useMemo, useRef, useState } from 'react';
import { appIcons } from './appIcons';

import { TabButton, Tabs } from './Tabs';
import InlineActionGroup from './InlineActionGroup';
import FormattedDateField from './FormattedDateField';
import { compactActionIconConfig } from './sharedButtonStyles';
import { getDateRangeSummary } from '../../lib/utils/dateRange';

import styles from './DateRangeControls.module.css';

function buildVisibleOptions(primaryOptions, moreOptions) {
  const visibleOptions = [];
  const seenValues = new Set();

  primaryOptions.forEach((option) => {
    if (!option?.value || seenValues.has(option.value)) {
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

export default function DateRangeControls({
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
  const lastCommittedNonCustomValueRef = useRef(
    selectedValue && selectedValue !== 'custom'
      ? selectedValue
      : primaryOptions[0]?.value || '14'
  );

  useEffect(() => {
    const nextStartDate = startDate || '';
    const nextEndDate = endDate || '';

    setDraftRange((current) => {
      if (
        current.startDate === nextStartDate &&
        current.endDate === nextEndDate
      ) {
        return current;
      }

      return {
        startDate: nextStartDate,
        endDate: nextEndDate,
      };
    });
  }, [endDate, startDate]);

  useEffect(() => {
    if (selectedValue && selectedValue !== 'custom') {
      lastCommittedNonCustomValueRef.current = selectedValue;
      setCustomOpen((current) => (current ? false : current));
      return;
    }

    if (selectedValue === 'custom') {
      setCustomOpen((current) => (current ? current : true));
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

  return (
    <div className={styles.wrap}>
      <div className={styles.controlsRow}>
        <Tabs
          marginTop="0"
          className={styles.primaryTabs}
          style={{ '--date-range-columns': controlsGridColumns }}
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
                option.locked ? <appIcons.controls.premium size={10} strokeWidth={2.2} /> : null
              }
              onClick={() => handleOptionSelect(option)}
              title={
                option.locked
                  ? `${option.label} ${lockedSummary}`
                  : `Show ${option.label}`
              }
              ariaLabel={`Show ${option.label}`}
              className={styles.optionButton}
            />
          ))}
        </Tabs>
      </div>

      {showSummary ? (
        <div className={styles.rangeSummaryWrap}>
          <span className={styles.rangeSummaryLabel}>Range</span>
          <span className={styles.rangeSummaryValue}>{rangeSummary}</span>
        </div>
      ) : null}

      {customOpen ? (
        <div className={styles.customPanel}>
          <div className={styles.customFieldsRow}>
            <FormattedDateField
              label={<span className={styles.customFieldLabelText}>FROM</span>}
              value={draftRange.startDate}
              max={draftRange.endDate || undefined}
              onChange={(nextValue) =>
                setDraftRange((current) => ({
                  ...current,
                  startDate: nextValue,
                  endDate:
                    current.endDate && nextValue && current.endDate < nextValue
                      ? nextValue
                      : current.endDate,
                }))
              }
              ariaLabel="Select start date"
            />

            <FormattedDateField
              label={<span className={styles.customFieldLabelText}>TO</span>}
              value={draftRange.endDate}
              min={draftRange.startDate || undefined}
              onChange={(nextValue) =>
                setDraftRange((current) => ({
                  ...current,
                  endDate: nextValue,
                  startDate:
                    current.startDate && nextValue && current.startDate > nextValue
                      ? nextValue
                      : current.startDate,
                }))
              }
              ariaLabel="Select end date"
            />
          </div>

          <div className={styles.customFooterRow}>
            <span className={styles.customFooterText}>
              Choose a custom date range to update the analysis.
            </span>

            <InlineActionGroup
              className={styles.customFooterActions}
              actions={[
                {
                  key: 'cancel',
                  icon: appIcons.actions.close,
                  label: 'Cancel custom date range',
                  title: 'Cancel',
                  size: compactActionIconConfig.iconSize,
                  strokeWidth: compactActionIconConfig.strokeWidth,
                  onClick: handleCancelCustomRange,
                },
                {
                  key: 'apply',
                  icon: appIcons.controls.confirm,
                  label: 'Apply custom date range',
                  title: 'Apply',
                  size: compactActionIconConfig.iconSize,
                  strokeWidth: compactActionIconConfig.strokeWidth,
                  onClick: handleApplyCustomRange,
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
