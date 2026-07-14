import RangeQuickFilterBar from '../../../components/ui/RangeQuickFilterBar';

export default function HistoryQuickFilterCard({
  options = [],
  selectedValue = '7',
  onSelect,
  onLockedOptionClick,
  calendarActive = false,
  onCalendarClick,
}) {
  return (
    <RangeQuickFilterBar
      options={options}
      selectedValue={selectedValue}
      onSelect={onSelect}
      onLockedOptionClick={onLockedOptionClick}
      customActive={calendarActive}
      onCustomClick={onCalendarClick}
      ariaLabel="History range filters"
    />
  );
}
