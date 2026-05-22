import { formatDateRangeDisplay } from '../../../lib/utils/dateRange';
import { formatValueWithUnit } from '../../../lib/utils/format';
import { appIcons } from '../../../components/ui/appIcons';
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
import {
  getDayEntryCount,
  isAutoLoggedEntry,
  normalizeDayTotals,
} from '../../../domain/dailyLogs';

import styles from './HistoryResultsDayCard.module.css';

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
  templatesById = {},
  onTemplateFavoriteToggle,
  expandedEntriesScrollRevealClassName,
  expandedEntriesMaxHeight,
}) {
  const totals = normalizeDayTotals(day?.totals || {});
  const dayId = day?.dayId;
  const entryCount = getDayEntryCount(day);
  const adjustmentEntry = adjustmentDeleteAction.visibleItems[0] || null;
  const ExpandIcon = isExpanded ? appIcons.history.collapse : appIcons.history.expand;

  return (
    <div className={styles.card} data-expanded={isExpanded ? 'true' : 'false'}>
      <button
        type="button"
        data-no-press="true"
        onClick={() => onToggle(dayId)}
        className={styles.header}
        aria-expanded={isExpanded}
      >
        <div className={styles.headerContent}>
          <div className={styles.topline}>
            <span className={styles.toplineText}>{formatHistoryDayHeaderDate(dayId)}</span>
            <span className={styles.countText}>
              {entryCount} item{entryCount === 1 ? '' : 's'}
            </span>
          </div>

          <HistoryDayMacroScroller totals={totals} />
        </div>

        <span className={styles.expandIcon} aria-hidden="true">
          <ExpandIcon size={15} strokeWidth={2.25} />
        </span>
      </button>

      {isExpanded ? (
        <div className={styles.expanded}>
          <div className={styles.expandedHeaderActions}>
            <div className={styles.expandedInstruction}>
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
              className={styles.adjustmentButton}
            >
              {hasAdjustmentAccess ? (
                <appIcons.history.adjustment size={14} strokeWidth={2.15} />
              ) : (
                <appIcons.history.premium size={12} strokeWidth={2.2} />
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
                styles.entries,
                shouldScrollExpandedEntries ? styles.entriesScrollable : '',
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

                {mealDeleteAction.visibleItems.map((entry, index) => {
                  const template = entry?.templateId ? templatesById[entry.templateId] : null;

                  return (
                    <FoodEntryRow
                      key={entry.id}
                      titleText={entry.templateName}
                      name={entry.templateName}
                      category={entry.category}
                      foodIconId={entry.foodIconId || entry.templateSnapshot?.foodIconId || ''}
                      leadingIndicator={
                        isAutoLoggedEntry(entry) ? <AutoLogIndicator /> : null
                      }
                      proteinG={entry.proteinG}
                      carbsG={entry.carbsG}
                      fatG={entry.fatG}
                      kcal={entry.kcal}
                      servings={entry.servings}
                      favoriteActive={Boolean(template?.favorite)}
                      onFavoriteToggle={
                        template ? () => onTemplateFavoriteToggle?.(template) : undefined
                      }
                      favoriteToggleTitle={template?.favorite ? 'Unfavorite' : 'Favorite'}
                      action={
                        <AsyncIconActionButton
                          state={
                            mealDeleteAction.activeKey === entry.id
                              ? mealDeleteAction.state
                              : 'idle'
                          }
                          idleIcon={appIcons.history.remove}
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
                  );
                })}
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
                icon={appIcons.history.menu}
                onClick={toggle}
                active={open}
                title={title}
                size={14}
                strokeWidth={2.15}
                className={styles.menuTrigger}
              />
            )}
            items={[
              {
                key: 'edit-adjustment',
                icon: appIcons.history.edit,
                label: 'Edit',
                description: 'Update this day adjustment.',
                onSelect: onEdit,
              },
              {
                key: 'delete-adjustment',
                icon: appIcons.history.delete,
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
            idleIcon={appIcons.history.remove}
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
    {
      key: 'kcal',
      label: formatValueWithUnit(totals.kcal, 'kcal'),
    },
    {
      key: 'protein',
      label: `${formatValueWithUnit(totals.proteinG, 'g')} P`,
    },
    {
      key: 'carbs',
      label: `${formatValueWithUnit(totals.carbsG, 'g')} C`,
    },
    {
      key: 'fat',
      label: `${formatValueWithUnit(totals.fatG, 'g')} F`,
    },
  ];

  return (
    <div className={styles.macroScroller} aria-label="Day totals">
      {macroItems.map((item) => (
        <span key={item.key} className={styles.macroItem} data-kind={item.key}>
          {item.label}
        </span>
      ))}
    </div>
  );
}

function formatHistoryDayHeaderDate(value) {
  return formatDateRangeDisplay(value);
}
