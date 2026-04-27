import {
  sectionBlockLayoutStyle,
  stickyPanelLayoutStyle,
  stickyRegionLayoutStyle,
} from '../../../components/layout/screenLayout';
import DateRangeControls from '../../../components/ui/DateRangeControls';

export default function HistoryRangePanel({
  primaryOptions,
  moreOptions,
  selectedValue,
  startDate,
  endDate,
  onSelect,
  onApplyCustomRange,
  onLockedOptionClick,
}) {
  return (
    <div style={stickyRegionLayoutStyle}>
      <div style={stickyPanelLayoutStyle}>
        <div style={sectionBlockLayoutStyle}>
          <DateRangeControls
            primaryOptions={primaryOptions}
            moreOptions={moreOptions}
            selectedValue={selectedValue}
            startDate={startDate}
            endDate={endDate}
            onSelect={onSelect}
            onApplyCustomRange={onApplyCustomRange}
            lockedSummary="is available on Premium"
            onLockedOptionClick={onLockedOptionClick}
          />
        </div>
      </div>
    </div>
  );
}
