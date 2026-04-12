import { useEffect, useMemo, useState } from 'react';

import DateRangeControls from '../../../components/ui/DateRangeControls';
import {
  sectionBlockLayoutStyle,
  stickyPanelLayoutStyle,
  stickyRegionLayoutStyle,
} from '../../../components/layout/screenLayout';
import {
  getPresetDateRange,
  normalizeDateRange,
} from '../../../lib/utils/dateRange';
import { useHistoryDays } from '../../../stores/dailyLogStore.selectors';
import { INSIGHTS_RANGE_FILTERS } from '../lib/insightsRanges';

const PRIMARY_FILTER_KEYS = ['1W', '1M', '6M', '1Y'];
const CUSTOM_FILTER_KEY = 'CUSTOM';

function toRangeOption(filter) {
  return {
    value: filter.preset,
    label: filter.label,
  };
}

export default function InsightsRangeToolbar({ onRangeChange = null }) {
  const historyDays = useHistoryDays();
  const [selectedRange, setSelectedRange] = useState('7');
  const [dateRange, setDateRange] = useState(() =>
    getPresetDateRange('7', historyDays)
  );

  const primaryOptions = useMemo(() => {
    return INSIGHTS_RANGE_FILTERS.filter((filter) =>
      PRIMARY_FILTER_KEYS.includes(filter.key)
    ).map(toRangeOption);
  }, []);

  const moreOptions = useMemo(() => {
    return INSIGHTS_RANGE_FILTERS.filter(
      (filter) => filter.key === CUSTOM_FILTER_KEY
    ).map(toRangeOption);
  }, []);

  useEffect(() => {
    if (!historyDays.length || selectedRange === 'custom') {
      return;
    }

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
    setSelectedRange(value);

    if (value === 'custom') {
      return;
    }

    setDateRange(getPresetDateRange(value, historyDays));
  }

  function handleCustomRangeApply(nextRange) {
    setSelectedRange('custom');
    setDateRange(
      normalizeDateRange(nextRange.startDate, nextRange.endDate, historyDays)
    );
  }

  return (
    <div style={stickyRegionLayoutStyle}>
      <div style={stickyPanelLayoutStyle}>
        <div style={sectionBlockLayoutStyle}>
          <DateRangeControls
            primaryOptions={primaryOptions}
            moreOptions={moreOptions}
            selectedValue={selectedRange}
            startDate={normalizedDateRange.startDate}
            endDate={normalizedDateRange.endDate}
            onSelect={handleRangeSelect}
            onApplyCustomRange={handleCustomRangeApply}
          />
        </div>
      </div>
    </div>
  );
}
