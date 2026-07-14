import GuidanceSummaryCard from '../../../components/ui/GuidanceSummaryCard';

export default function TodayGuidanceCard({
  insights = [],
  emptyTitle = 'No today guidance yet',
}) {
  return (
    <GuidanceSummaryCard
      insights={insights}
      emptyTitle={emptyTitle}
      expandLabel="Expand guidance"
      collapseLabel="Collapse guidance"
      detailsLabel="Guidance details"
    />
  );
}
