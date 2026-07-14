import CustomRangeModal from '../../../components/ui/CustomRangeModal';

export default function HistoryCustomRangeModal(props) {
  return (
    <CustomRangeModal
      {...props}
      ariaLabel="Choose custom history range"
      startDateId="history-custom-start-date"
      endDateId="history-custom-end-date"
    />
  );
}
