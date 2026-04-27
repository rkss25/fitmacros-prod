import { ArrowUpDown } from 'lucide-react';

import Card from '../../../components/ui/Card';
import DropdownSectionHeader from '../../../components/ui/DropdownSectionHeader';
import EmptyState from '../../../components/ui/EmptyState';
import { SectionLoadingState } from '../../../components/ui/SectionState';
import HistoryResultsDayCard from './HistoryResultsDayCard';
import { VERTICAL_SCROLL_REVEAL_CLASS } from '../../../lib/ui/scrollBehavior';
import {
  getHistoryResultsExpandedEntriesMaxHeight,
  getHistoryResultsScrollClassName,
  HISTORY_RESULTS_MAX_HEIGHT,
} from '../lib/historyScreen.utils';

export default function HistoryResultsSection({
  visibleHistoryDays,
  expanded,
  onToggleExpanded,
  sortOrder,
  onToggleSort,
  historyLoading,
  historyLoadAttempted,
  shouldScrollResults,
  onResultsScroll,
  resultsScrollRevealClassName,
  expandedDayId,
  onToggleDay,
  expandedDayIsToday,
  expandedAdjustmentEntry,
  hasAdjustmentAccess,
  onAdjust,
  expandedEntriesLoading,
  expandedEntries,
  shouldScrollExpandedEntries,
  getExpandedEntriesScrollClassName,
  onExpandedEntriesScroll,
  activeAdjustmentMenuDayId,
  onActiveAdjustmentMenuDayIdChange,
  onAdjustmentEdit,
  onAdjustmentDelete,
  adjustmentDeleteAction,
  mealDeleteAction,
  onMealDelete,
}) {
  return (
    <Card variant="subtle" padding="0" style={resultsCardStyle}>
      <DropdownSectionHeader
        title="Results"
        count={visibleHistoryDays.length}
        expanded={expanded}
        onToggle={onToggleExpanded}
        actions={[
          {
            key: 'sort-results',
            icon: ArrowUpDown,
            onClick: onToggleSort,
            title:
              sortOrder === 'desc' ? 'Sort oldest first' : 'Sort newest first',
            style: historySortButtonStyle,
          },
        ]}
        countLabelSingular="day"
        countLabelPlural="days"
      />

      {expanded ? <div style={resultsDividerStyle} /> : null}

      {expanded ? (
        <div style={resultsBodyStyle}>
          {(historyLoading || !historyLoadAttempted) && !visibleHistoryDays.length ? (
            <SectionLoadingState label="Loading history..." />
          ) : visibleHistoryDays.length === 0 ? (
            <EmptyState
              title="No history yet"
              description="Your logged days will appear here."
            />
          ) : (
            <div
              className={getHistoryResultsScrollClassName(
                shouldScrollResults,
                resultsScrollRevealClassName
              )}
              onScroll={onResultsScroll}
              style={{
                ...resultsListWrapStyle,
                ...(shouldScrollResults ? scrollResultsStyle : null),
              }}
            >
              <div style={resultsListStyle}>
                {visibleHistoryDays.map((day) => {
                  const dayId = day.dayId;

                  return (
                    <HistoryResultsDayCard
                      key={dayId}
                      day={day}
                      isExpanded={expandedDayId === dayId}
                      onToggle={onToggleDay}
                      expandedDayIsToday={expandedDayIsToday}
                      expandedAdjustmentEntry={expandedAdjustmentEntry}
                      hasAdjustmentAccess={hasAdjustmentAccess}
                      onAdjust={() => onAdjust(dayId)}
                      expandedEntriesLoading={expandedEntriesLoading}
                      expandedEntries={expandedEntries}
                      shouldScrollExpandedEntries={shouldScrollExpandedEntries}
                      getExpandedEntriesScrollClassName={
                        getExpandedEntriesScrollClassName
                      }
                      onExpandedEntriesScroll={onExpandedEntriesScroll}
                      activeAdjustmentMenuDayId={activeAdjustmentMenuDayId}
                      onActiveAdjustmentMenuDayIdChange={
                        onActiveAdjustmentMenuDayIdChange
                      }
                      onAdjustmentEdit={() => onAdjustmentEdit(dayId)}
                      onAdjustmentDelete={() => onAdjustmentDelete(dayId)}
                      adjustmentDeleteAction={adjustmentDeleteAction}
                      mealDeleteAction={mealDeleteAction}
                      onMealDelete={onMealDelete}
                      expandedEntriesScrollRevealClassName={
                        VERTICAL_SCROLL_REVEAL_CLASS
                      }
                      expandedEntriesMaxHeight={
                        getHistoryResultsExpandedEntriesMaxHeight()
                      }
                    />
                  );
                })}
              </div>
            </div>
          )}
        </div>
      ) : null}
    </Card>
  );
}

const resultsCardStyle = {
  overflow: 'hidden',
};

const resultsDividerStyle = {
  height: 1,
  background: 'var(--divider)',
};

const resultsBodyStyle = {
  padding: '12px',
  display: 'grid',
  gap: 'var(--space-2)',
};

const historySortButtonStyle = {};

const resultsListWrapStyle = {
  minHeight: 0,
  overflow: 'hidden',
};

const scrollResultsStyle = {
  maxHeight: `${HISTORY_RESULTS_MAX_HEIGHT}px`,
  overflowY: 'auto',
  overflowX: 'hidden',
  paddingRight: 4,
  WebkitOverflowScrolling: 'touch',
  overscrollBehavior: 'contain',
  touchAction: 'pan-y',
};

const resultsListStyle = {
  display: 'grid',
  gap: 'var(--space-2)',
};
