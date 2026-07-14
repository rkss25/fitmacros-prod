import { useEffect, useMemo, useState } from 'react';

import usePremiumPrompt from '../../../components/premium/usePremiumPrompt';
import CustomRangeModal from '../../../components/ui/CustomRangeModal';
import RangeQuickFilterBar from '../../../components/ui/RangeQuickFilterBar';
import { featureKeys } from '../../../domain/features';
import {
  getPresetDateRange,
  normalizeDateRange,
} from '../../../lib/utils/dateRange';
import { useHistoryDays } from '../../../stores/dailyLogStore.selectors';
import { usePremiumGateState } from '../../../stores/billingStore.selectors';
import { INSIGHTS_RANGE_FILTERS } from '../lib/insightsRanges';

const PRIMARY_FILTER_KEYS = ['1W', '1M', '3M', '6M', '1Y'];
const FREE_INSIGHTS_RANGE_PRESET = '7';

function toRangeOption(filter, locked = false) {
  return {
    value: filter.preset,
    label: filter.label,
    locked,
  };
}

export default function InsightsRangeToolbar({ onRangeChange = null }) {
  const historyDays = useHistoryDays();
  const insightsRangeGate = usePremiumGateState(featureKeys.charts);
  const { openPremiumPrompt } = usePremiumPrompt('insights-range');
  const [selectedRange, setSelectedRange] = useState(FREE_INSIGHTS_RANGE_PRESET);
  const [customRangeOpen, setCustomRangeOpen] = useState(false);
  const [customRangeAnchorRect, setCustomRangeAnchorRect] = useState(null);
  const [dateRange, setDateRange] = useState(() =>
    getPresetDateRange(FREE_INSIGHTS_RANGE_PRESET, historyDays)
  );

  const premiumRangesLocked = insightsRangeGate.ready && !insightsRangeGate.allowed;

  const primaryOptions = useMemo(() => {
    const presets = INSIGHTS_RANGE_FILTERS.filter((filter) =>
      PRIMARY_FILTER_KEYS.includes(filter.key)
    ).map((filter) =>
      toRangeOption(
        filter,
        premiumRangesLocked && filter.preset !== FREE_INSIGHTS_RANGE_PRESET
      )
    );

    return [...presets, { value: 'custom', label: 'CUSTOM', locked: premiumRangesLocked }];
  }, [premiumRangesLocked]);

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

  function handleLockedRangeSelect(option) {
    openPremiumPrompt(featureKeys.charts, {
      title: 'Longer insight ranges',
      description: `${option?.label || 'This range'} is available with Premium. Free users can review 1W insights.`,
    });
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
        onLockedOptionClick={handleLockedRangeSelect}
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
