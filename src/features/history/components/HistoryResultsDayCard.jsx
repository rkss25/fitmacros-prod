import { formatDateRangeDisplay } from '../../../lib/utils/dateRange';
import { formatValueWithUnit } from '../../../lib/utils/format';
import { appIcons } from '../../../components/ui/appIcons';
import AsyncIconActionButton from '../../../components/ui/AsyncIconActionButton';
import Button from '../../../components/ui/Button';
import IconButton from '../../../components/ui/IconButton';
import ActionMenu from '../../../components/ui/ActionMenu';
import AutoLogIndicator from '../../../components/ui/AutoLogIndicator';
import FoodEntryRow from '../../../components/ui/FoodEntryRow';
import FoodEntryListItem from '../../../components/ui/FoodEntryList';
import {
  LOG_SECTION_FOOD_ROW_ACTION_INSET,
  LOG_SECTION_FOOD_ROW_ACTION_WIDTH,
  logSectionFoodEntryCardClassName,
  logSectionFoodEntryListBodyClassName,
} from '../../../components/ui/FoodEntryList.constants';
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
  const ToggleIcon = isExpanded ? appIcons.history.collapse : appIcons.history.expand;

  return (
    <article className={styles.card}>
      <button
        type="button"
        data-no-press="true"
        onClick={() => onToggle(dayId)}
        className={styles.header}
        aria-expanded={isExpanded}
      >
        <div className={styles.headerContent}>
          <div className={styles.titleRow}>
            <span className={styles.dateText}>{formatHistoryDayHeaderDate(dayId)}</span>
            <span className={styles.countPill}>
              {entryCount} item{entryCount === 1 ? '' : 's'}
            </span>
          </div>

          <HistoryDayMacroSummary totals={totals} />
        </div>

        <span className={styles.expandIcon} aria-hidden="true">
          <ToggleIcon size={16} strokeWidth={2.25} />
        </span>
      </button>

      {isExpanded ? (
        <div className={styles.expanded}>
          <div className={styles.adjustmentRow}>
            <p className={styles.adjustmentText}>
              {expandedDayIsToday
                ? 'For today, continue logging or editing entries normally.'
                : expandedAdjustmentEntry
                  ? hasAdjustmentAccess
                    ? 'This day already has an adjustment entry. Edit or remove it to make changes.'
                    : 'History Adjustment is a Premium feature.'
                  : hasAdjustmentAccess
                    ? 'Add one adjustment entry for what you actually had this day.'
                    : 'History Adjustment is available on Premium.'}
            </p>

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
                  shouldScrollExpandedEntries ? expandedEntriesScrollRevealClassName : ''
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
              <div className={logSectionFoodEntryListBodyClassName}>
                {adjustmentEntry ? (
                  <FoodEntryListItem>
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
                  </FoodEntryListItem>
                ) : null}

                {mealDeleteAction.visibleItems.map((entry, index) => {
                  const template = entry?.templateId ? templatesById[entry.templateId] : null;
                  const isRemoving =
                    mealDeleteAction.activeKey === entry.id &&
                    mealDeleteAction.state === 'success';

                  return (
                    <FoodEntryListItem key={entry.id} removing={isRemoving}>
                      <FoodEntryRow
                        className={logSectionFoodEntryCardClassName}
                        showServings={false}
                        actionInset={LOG_SECTION_FOOD_ROW_ACTION_INSET}
                        actionWidth={LOG_SECTION_FOOD_ROW_ACTION_WIDTH}
                        titleText={entry.templateName || entry.name}
                        name={entry.templateName || entry.name}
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
                            idleIcon={appIcons.actions.remove}
                            onClick={() => onMealDelete(entry, index)}
                            idleTitle={
                              expandedAdjustmentEntry
                                ? 'Delete is unavailable while this day has an adjustment entry'
                                : 'Delete entry'
                            }
                            loadingTitle="Deleting…"
                            successTitle="Deleted"
                            errorTitle="Delete failed"
                            size={18}
                            strokeWidth={2.2}
                            surface="always"
                            highlight="hover"
                            loadingHighlight
                            resultFeedback="solid"
                            disabled={
                              Boolean(expandedAdjustmentEntry) ||
                              (mealDeleteAction.activeKey !== '' &&
                                mealDeleteAction.activeKey !== entry.id)
                            }
                          />
                        }
                      />
                    </FoodEntryListItem>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      ) : null}
    </article>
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
      className={logSectionFoodEntryCardClassName}
      showServings={false}
      actionInset={LOG_SECTION_FOOD_ROW_ACTION_INSET}
      actionWidth={LOG_SECTION_FOOD_ROW_ACTION_WIDTH}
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
                icon={appIcons.actions.menu}
                onClick={toggle}
                active={open}
                title={title}
                size={18}
                strokeWidth={2.15}
                surface="always"
                highlight="hover"
                className={styles.menuTrigger}
              />
            )}
            items={[
              {
                key: 'edit-adjustment',
                icon: appIcons.actions.edit,
                label: 'Edit',
                description: 'Update this day adjustment.',
                onSelect: onEdit,
              },
              {
                key: 'delete-adjustment',
                icon: appIcons.actions.delete,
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
            idleIcon={appIcons.actions.remove}
            onClick={onDelete}
            idleTitle="Delete adjustment"
            loadingTitle="Deleting…"
            successTitle="Deleted"
            errorTitle="Delete failed"
            size={18}
            strokeWidth={2.2}
            surface="always"
            highlight="hover"
            resultFeedback="solid"
            disabled
          />
        )
      }
    />
  );
}

function HistoryDayMacroSummary({ totals }) {
  const macroItems = [
    `${formatValueWithUnit(totals.kcal, 'kcal')}`,
    `${formatValueWithUnit(totals.proteinG, 'g')} P`,
    `${formatValueWithUnit(totals.carbsG, 'g')} C`,
    `${formatValueWithUnit(totals.fatG, 'g')} F`,
  ];

  return (
    <div className={styles.macroSummary} aria-label="Day totals">
      {macroItems.map((item) => (
        <span key={item} className={styles.macroItem}>
          {item}
        </span>
      ))}
    </div>
  );
}

function formatHistoryDayHeaderDate(value) {
  return formatDateRangeDisplay(value);
}
