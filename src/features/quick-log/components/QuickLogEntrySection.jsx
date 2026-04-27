import EntrySectionCard from '../../../components/ui/EntrySectionCard';

export default function QuickLogEntrySection({
  headerContent,
  count,
  expanded,
  onToggle,
  actions = [],
  disabled = false,
  loading = false,
  loadingLabel,
  isEmpty = false,
  emptyTitle,
  emptyDescription,
  children,
}) {
  return (
    <EntrySectionCard
      headerContent={headerContent}
      count={count}
      expanded={expanded}
      onToggle={onToggle}
      actions={actions}
      disabled={disabled}
      loading={loading}
      loadingLabel={loadingLabel}
      isEmpty={isEmpty}
      emptyTitle={emptyTitle}
      emptyDescription={emptyDescription}
    >
      {children}
    </EntrySectionCard>
  );
}
