import { useEffect, useMemo, useState } from 'react';

import CustomRangeModal from '../../../components/ui/CustomRangeModal';
import RangeQuickFilterBar from '../../../components/ui/RangeQuickFilterBar';
import {
  getPresetDateRange,
  normalizeDateRange,
} from '../../../lib/utils/dateRange';
import { useHistoryDays } from '../../../stores/dailyLogStore.selectors';
import { INSIGHTS_RANGE_FILTERS } from '../lib/insightsRanges';

const PRIMARY_FILTER_KEYS = ['1W', '1M', '3M', '6M', '1Y'];

function toRangeOption(filter) {
  return {
    value: filter.preset,
    label: filter.label,
  };
}

export default function InsightsRangeToolbar({ onRangeChange = null }) {
  const historyDays = useHistoryDays();
  const [selectedRange, setSelectedRange] = useState('7');
  const [customRangeOpen, setCustomRangeOpen] = useState(false);
  const [customRangeAnchorRect, setCustomRangeAnchorRect] = useState(null);
  const [dateRange, setDateRange] = useState(() =>
    getPresetDateRange('7', historyDays)
  );

  const primaryOptions = useMemo(() => {
    const presets = INSIGHTS_RANGE_FILTERS.filter((filter) =>
      PRIMARY_FILTER_KEYS.includes(filter.key)
    ).map(toRangeOption);

    return [...presets, { value: 'custom', label: 'CUSTOM' }];
  }, []);

  useEffect(() => {
    if (!historyDays.length || selectedRange === 'custom') return;

    setDateRange(getPresetDateRange(selectedRange, historyDays));
  }, [historyDays, selectedRange]);

  const normalizedDateRange = useMemo(() => {
    return normalizeDateRange(
      dateRange.startDate,
      dateRange.endDate,
      historyDays
    );
  }, [dateRange.endDate, dateRange.startDate, historyDays]);

  useEffect(() => {
    onRangeChange?.(normalizedDateRange);
  }, [normalizedDateRange, onRangeChange]);

  function handleRangeSelect(value) {
    setCustomRangeOpen(false);
    setSelectedRange(value);
    setDateRange(getPresetDateRange(value, historyDays));
  }

  function handleCustomClick(trigger) {
    setCustomRangeAnchorRect(trigger?.getBoundingClientRect?.() || null);
    setCustomRangeOpen(true);
  }

  function handleCustomRangeApply(nextRange) {
    setSelectedRange('custom');
    setDateRange(
      normalizeDateRange(nextRange.startDate, nextRange.endDate, historyDays)
    );
  }

  return (
    <>
      <RangeQuickFilterBar
        options={primaryOptions}
        selectedValue={selectedRange}
        customActive={customRangeOpen || selectedRange === 'custom'}
        onSelect={handleRangeSelect}
        onCustomClick={handleCustomClick}
        ariaLabel="Insights range filters"
      />

      <CustomRangeModal
        open={customRangeOpen}
        range={normalizedDateRange}
        anchorRect={customRangeAnchorRect}
        onApply={handleCustomRangeApply}
        onClose={() => setCustomRangeOpen(false)}
        ariaLabel="Choose custom insights range"
        startDateId="insights-custom-start-date"
        endDateId="insights-custom-end-date"
      />
    </>
  );
}
