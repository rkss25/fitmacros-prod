import { ArrowUpDown, Minus } from 'lucide-react';

import EntrySectionCard from '../../../components/ui/EntrySectionCard';
import AutoLogIndicator from '../../../components/ui/AutoLogIndicator';
import FoodEntryRow from '../../../components/ui/FoodEntryRow';
import AsyncIconActionButton from '../../../components/ui/AsyncIconActionButton';
import { isAutoLoggedEntry } from '../../../domain/dailyLogs';

export default function DashboardEntriesSection({
  todayCount,
  logExpanded,
  onToggleExpanded,
  logSortOrder,
  onToggleSortOrder,
  todayEntriesLoading,
  sortedTodayEntries,
  deleteAction,
  onDeleteEntry,
}) {
  return (
    <div className="fm-entry-section-shell">
      <div className="fm-entry-section-eyebrow">ENTRIES</div>

      <EntrySectionCard
        title="Logs"
        count={todayCount}
        expanded={logExpanded}
        onToggle={onToggleExpanded}
        actions={[
          {
            key: 'sort-logs',
            icon: ArrowUpDown,
            onClick: onToggleSortOrder,
            title:
              logSortOrder === 'desc'
                ? 'Sort oldest first'
                : 'Sort newest first',
          },
        ]}
        loading={todayEntriesLoading && !sortedTodayEntries.length}
        loadingLabel="Loading logs..."
        isEmpty={sortedTodayEntries.length === 0}
        emptyTitle="No logs yet"
        emptyDescription="Use Quick Log."
      >
        <div className="fm-entry-list">
          {deleteAction.visibleItems.map((entry, index) => (
            <FoodEntryRow
              key={entry.id}
              compact
              name={entry.templateName}
              category={entry.category}
              loggedAt={entry.loggedAt}
              proteinG={entry.proteinG}
              carbsG={entry.carbsG}
              fatG={entry.fatG}
              kcal={entry.kcal}
              servings={entry.servings}
              leadingIndicator={
                isAutoLoggedEntry(entry) ? <AutoLogIndicator /> : null
              }
              swipeAction={() => onDeleteEntry(entry, index)}
              swipeActionLabel="Delete"
              swipeActionAriaLabel="Delete entry"
              action={
                <AsyncIconActionButton
                  state={
                    deleteAction.activeKey === entry.id
                      ? deleteAction.state
                      : 'idle'
                  }
                  idleIcon={Minus}
                  onClick={() => onDeleteEntry(entry, index)}
                  idleTitle="Delete entry"
                  loadingTitle="Deleting…"
                  successTitle="Deleted"
                  size={14}
                  strokeWidth={2.2}
                  disabled={
                    deleteAction.activeKey !== '' &&
                    deleteAction.activeKey !== entry.id
                  }
                />
              }
            />
          ))}
        </div>
      </EntrySectionCard>
    </div>
  );
}
