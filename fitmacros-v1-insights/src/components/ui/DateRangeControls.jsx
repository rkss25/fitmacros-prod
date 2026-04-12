import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Crown, Scale, X } from 'lucide-react';

import { typography } from '../../styles/typography';

import { TabButton, Tabs } from './Tabs';
import InlineActionGroup from './InlineActionGroup';
import FormattedDateField from './FormattedDateField';
import { compactActionIconConfig } from './sharedButtonStyles';
import { formFieldSupportTextStyle } from './sharedFieldStyles';
import { getDateRangeSummary } from '../../lib/utils/dateRange';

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
            <FormattedDateField
              label={<span style={customFieldLabelTextStyle}>FROM</span>}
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
              label={<span style={customFieldLabelTextStyle}>TO</span>}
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

          <div style={customFooterRowStyle}>
            <span style={customFooterTextStyle}>
              Choose a custom date range to update the analysis.
            </span>

            <InlineActionGroup
              style={customFooterActionsStyle}
              actions={[
                {
                  key: 'cancel',
                  icon: X,
                  label: 'Cancel custom date range',
                  title: 'Cancel',
                  size: compactActionIconConfig.iconSize,
                  strokeWidth: compactActionIconConfig.strokeWidth,
                  onClick: handleCancelCustomRange,
                },
                {
                  key: 'apply',
                  icon: Check,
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
  ...typography.miniCardLabel,
  color: 'var(--type-color-button)',
};

const customFieldLabelTextStyle = {
  ...typography.miniCardLabel,
  color: 'var(--type-color-mini-card-label)',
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

const customFooterRowStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 8,
  flexWrap: 'wrap',
};

const customFooterActionsStyle = {
  marginLeft: 'auto',
  justifySelf: 'flex-end',
};

const customFooterTextStyle = {
  ...formFieldSupportTextStyle,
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
  ...typography.miniCardLabel,
  color: 'var(--type-color-mini-card-label)',
  lineHeight: 'var(--line-height-tight)',
  flexShrink: 0,
};

const rangeSummaryValueStyle = {
  minWidth: 0,
  fontSize: '11px',
  color: 'var(--text-muted-ui)',
  fontWeight: 500,
  lineHeight: 1.1,
};
