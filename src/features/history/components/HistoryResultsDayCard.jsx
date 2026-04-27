import { formatDateRangeDisplay } from '../../../lib/utils/dateRange';
import { formatValueWithUnit } from '../../../lib/utils/format';
import {
  ChevronDown,
  ChevronUp,
  Crown,
  Menu,
  Minus,
  Scale,
  SquarePen,
  Trash2,
} from 'lucide-react';
import AsyncIconActionButton from '../../../components/ui/AsyncIconActionButton';
import Button from '../../../components/ui/Button';
import IconButton from '../../../components/ui/IconButton';
import ActionMenu from '../../../components/ui/ActionMenu';
import AutoLogIndicator from '../../../components/ui/AutoLogIndicator';
import FoodEntryRow from '../../../components/ui/FoodEntryRow';
import {
  SectionEmptyState,
  SectionLoadingState,
} from '../../../components/ui/SectionState';
import { typography } from '../../../styles/typography';
import { compactSecondaryButtonStyle } from '../../../components/ui/sharedButtonStyles';
import {
  getDayEntryCount,
  isAutoLoggedEntry,
  normalizeDayTotals,
} from '../../../domain/dailyLogs';

export default function HistoryResultsDayCard({
  day,
  isExpanded,
  onToggle,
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
  expandedEntriesScrollRevealClassName,
  expandedEntriesMaxHeight,
}) {
  const totals = normalizeDayTotals(day?.totals || {});
  const dayId = day?.dayId;
  const entryCount = getDayEntryCount(day);
  const adjustmentEntry = adjustmentDeleteAction.visibleItems[0] || null;

  return (
    <div className="fm-history-day-card">
      <button
        type="button"
        data-no-press="true"
        onClick={() => onToggle(dayId)}
        className="fm-history-day-card__header"
        aria-expanded={isExpanded}
      >
        <div className="fm-history-day-card__header-content">
          <div className="fm-history-day-card__topline">
            <span style={dayDateStyle}>{formatHistoryDayHeaderDate(dayId)}</span>
            <span style={dayCountStyle}>
              {entryCount} item{entryCount === 1 ? '' : 's'}
            </span>
          </div>

          <HistoryDayMacroScroller totals={totals} />
        </div>

        <span className="fm-history-day-card__expand-icon">
          {isExpanded ? (
            <ChevronUp size={14} strokeWidth={2.2} />
          ) : (
            <ChevronDown size={14} strokeWidth={2.2} />
          )}
        </span>
      </button>

      {isExpanded ? (
        <div className="fm-history-day-card__expanded">
          <div style={expandedHeaderActionsRowStyle}>
            <div style={expandedHeaderInstructionStyle}>
              {expandedDayIsToday
                ? 'Adjustment is only available for past days. For today, continue logging or editing entries normally.'
                : expandedAdjustmentEntry
                  ? hasAdjustmentAccess
                    ? 'This day already has an adjustment entry. Edit or remove the adjustment entry to make changes. Individual food entries are locked while the day is adjusted.'
                    : 'History Adjustment is a Premium feature. Upgrade to manage adjustment entries.'
                  : hasAdjustmentAccess
                    ? 'Enter what you actually had for this day. We will add one adjustment for the difference.'
                    : 'History Adjustment is available on Premium for past days.'}
            </div>

            <Button
              variant="secondary"
              compact
              data-no-press="true"
              onClick={onAdjust}
              disabled={expandedDayIsToday || Boolean(expandedAdjustmentEntry)}
              style={adjustmentButtonStyle}
            >
              {hasAdjustmentAccess ? (
                <Scale size={14} strokeWidth={2.15} />
              ) : (
                <Crown size={12} strokeWidth={2.2} />
              )}
              <span>Adjust</span>
            </Button>
          </div>

          {expandedEntriesLoading ? (
            <SectionLoadingState label="Loading entries..." />
          ) : expandedEntries.length === 0 ? (
            <SectionEmptyState
              title="No visible entries"
              description="The day total exists, but no item rows were returned."
            />
          ) : (
            <div
              className={[
                'fm-history-day-card__entries',
                shouldScrollExpandedEntries
                  ? 'fm-history-day-card__entries--scrollable'
                  : '',
                getExpandedEntriesScrollClassName(
                  shouldScrollExpandedEntries
                    ? expandedEntriesScrollRevealClassName
                    : ''
                ),
              ]
                .filter(Boolean)
                .join(' ')}
              onScroll={onExpandedEntriesScroll}
              style={
                shouldScrollExpandedEntries
                  ? { maxHeight: `${expandedEntriesMaxHeight}px` }
                  : undefined
              }
            >
              <div className="fm-entry-list">
                {adjustmentEntry ? (
                  <AdjustmentEntryRow
                    entry={adjustmentEntry}
                    menuOpen={activeAdjustmentMenuDayId === dayId}
                    onMenuOpenChange={(open) =>
                      onActiveAdjustmentMenuDayIdChange(open ? dayId : '')
                    }
                    onEdit={onAdjustmentEdit}
                    onDelete={onAdjustmentDelete}
                    deleteState={adjustmentDeleteAction.state}
                  />
                ) : null}

                {mealDeleteAction.visibleItems.map((entry, index) => (
                  <FoodEntryRow
                    key={entry.id}
                    compact
                    truncate
                    titleText={entry.templateName}
                    name={entry.templateName}
                    category={entry.category}
                    loggedAt={entry.loggedAt}
                    leadingIndicator={
                      isAutoLoggedEntry(entry) ? <AutoLogIndicator /> : null
                    }
                    proteinG={entry.proteinG}
                    carbsG={entry.carbsG}
                    fatG={entry.fatG}
                    kcal={entry.kcal}
                    servings={entry.servings}
                    swipeAction={() => onMealDelete(entry, index)}
                    swipeActionLabel="Delete"
                    swipeActionAriaLabel="Delete entry"
                    action={
                      <AsyncIconActionButton
                        state={
                          mealDeleteAction.activeKey === entry.id
                            ? mealDeleteAction.state
                            : 'idle'
                        }
                        idleIcon={Minus}
                        onClick={() => onMealDelete(entry, index)}
                        idleTitle={
                          expandedAdjustmentEntry
                            ? 'Delete is unavailable while this day has an adjustment entry'
                            : 'Delete entry'
                        }
                        loadingTitle="Deleting…"
                        successTitle="Deleted"
                        size={14}
                        strokeWidth={2.2}
                        disabled={
                          Boolean(expandedAdjustmentEntry) ||
                          (mealDeleteAction.activeKey !== '' &&
                            mealDeleteAction.activeKey !== entry.id)
                        }
                      />
                    }
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}

function AdjustmentEntryRow({
  entry,
  menuOpen = false,
  onMenuOpenChange,
  onEdit,
  onDelete,
  deleteState = 'idle',
}) {
  return (
    <FoodEntryRow
      compact
      truncate
      titleText="Adjustment"
      name="Adjustment"
      loggedAt={entry?.loggedAt}
      proteinG={entry?.proteinG}
      carbsG={entry?.carbsG}
      fatG={entry?.fatG}
      kcal={entry?.kcal}
      servings={1}
      action={
        deleteState === 'idle' ? (
          <ActionMenu
            open={menuOpen}
            onOpenChange={onMenuOpenChange}
            triggerTitle="Open adjustment actions"
            renderTrigger={({ open, toggle, title }) => (
              <IconButton
                icon={Menu}
                onClick={toggle}
                active={open}
                title={title}
                size={14}
                strokeWidth={2.15}
                style={adjustmentRowMenuTriggerStyle}
              />
            )}
            items={[
              {
                key: 'edit-adjustment',
                icon: SquarePen,
                label: 'Edit',
                description: 'Update this day adjustment.',
                onSelect: onEdit,
              },
              {
                key: 'delete-adjustment',
                icon: Trash2,
                label: 'Delete',
                description: 'Remove this day adjustment.',
                tone: 'danger',
                onSelect: onDelete,
              },
            ]}
          />
        ) : (
          <AsyncIconActionButton
            state={deleteState}
            idleIcon={Minus}
            onClick={onDelete}
            idleTitle="Delete adjustment"
            loadingTitle="Deleting…"
            successTitle="Deleted"
            size={14}
            strokeWidth={2.2}
            disabled
          />
        )
      }
    />
  );
}

function HistoryDayMacroScroller({ totals }) {
  const macroItems = [
    `${formatValueWithUnit(totals.kcal, 'kcal')}`,
    `${formatValueWithUnit(totals.proteinG, 'g')} P`,
    `${formatValueWithUnit(totals.carbsG, 'g')} C`,
    `${formatValueWithUnit(totals.fatG, 'g')} F`,
  ];

  return (
    <div className="fm-history-day-card__macro-scroller">
      {macroItems.map((item) => (
        <span key={item} style={dayMacroItemStyle}>
          {item}
        </span>
      ))}
    </div>
  );
}

function formatHistoryDayHeaderDate(value) {
  return formatDateRangeDisplay(value);
}

const expandedHeaderActionsRowStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 10,
  padding: '0 0 10px',
};

const expandedHeaderInstructionStyle = {
  ...typography.helper,
  lineHeight: 'var(--line-height-snug)',
  color: 'var(--text-muted)',
  minWidth: 0,
  flex: 1,
  paddingRight: 6,
};

const adjustmentButtonStyle = {
  ...compactSecondaryButtonStyle,
  flexShrink: 0,
};

const adjustmentRowMenuTriggerStyle = {
  minWidth: 32,
  width: 32,
  height: 32,
  padding: 0,
  borderRadius: 999,
};

const dayDateStyle = {
  ...typography.rowTitle,
};

const dayCountStyle = {
  ...typography.rowMeta,
  flexShrink: 0,
};

const dayMacroItemStyle = {
  ...typography.rowMeta,
  flexShrink: 0,
};

const expandedEntriesListStyle = {
  display: 'grid',
  gap: 'var(--space-2)',
};
