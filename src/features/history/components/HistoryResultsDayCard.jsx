import { formatDateRangeDisplay } from '../../../lib/utils/dateRange';
import { formatValueWithUnit } from '../../../lib/utils/format';
import { appIcons } from '../../../components/ui/appIcons';
import AsyncIconActionButton from '../../../components/ui/AsyncIconActionButton';
import IconButton from '../../../components/ui/IconButton';
import ActionMenu from '../../../components/ui/ActionMenu';
import AutoLogIndicator from '../../../components/ui/AutoLogIndicator';
import CountPill from '../../../components/ui/CountPill';
import FoodEntryRow from '../../../components/ui/FoodEntryRow';
import TapFeedbackButton from '../../../components/ui/TapFeedbackButton';
import DisclosureMotion from '../../../components/ui/DisclosureMotion';
import FoodEntryListItem from '../../../components/ui/FoodEntryList';
import {
  LOG_SECTION_FOOD_ROW_ACTION_INSET,
  LOG_SECTION_FOOD_ROW_ACTION_WIDTH,
  multiDropdownFoodEntryCardClassName,
  multiDropdownFoodEntryListBodyClassName,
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
  expandedAdjustmentEntry,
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
  const safeExpandedEntries = Array.isArray(expandedEntries) ? expandedEntries : [];

  return (
    <article
      className={[styles.card, isExpanded ? styles.cardExpanded : '']
        .filter(Boolean)
        .join(' ')}
    >
      <TapFeedbackButton
        data-no-press="true"
        onClick={() => onToggle(dayId)}
        className={styles.header}
        aria-expanded={isExpanded}
      >
        <div className={styles.headerContent}>
          <div className={styles.titleRow}>
            <span className={styles.dateText}>{formatHistoryDayHeaderDate(dayId)}</span>
            <CountPill className={styles.countPill}>
              {entryCount} item{entryCount === 1 ? '' : 's'}
            </CountPill>
          </div>

          <HistoryDayMacroSummary totals={totals} />
        </div>

        <span className={styles.expandIcon} aria-hidden="true">
          <ToggleIcon size={16} strokeWidth={2.25} />
        </span>
      </TapFeedbackButton>

      <DisclosureMotion open={isExpanded} className={styles.expandedMotion}>
        <div className={styles.expanded}>
          {expandedEntriesLoading ? (
            <SectionLoadingState />
          ) : safeExpandedEntries.length === 0 ? (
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
              <div className={multiDropdownFoodEntryListBodyClassName}>
                {adjustmentEntry ? (
                  <FoodEntryListItem removing={adjustmentDeleteAction.removingKey === adjustmentEntry.id}>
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
                  const isRemoving = mealDeleteAction.removingKey === entry.id;

                  return (
                    <FoodEntryListItem key={entry.id} removing={isRemoving}>
                      <FoodEntryRow
                        className={multiDropdownFoodEntryCardClassName}
                        showServings={false}
                        actionInset={LOG_SECTION_FOOD_ROW_ACTION_INSET}
                        actionWidth={LOG_SECTION_FOOD_ROW_ACTION_WIDTH}
                        titleText={entry.templateName || entry.name}
                        name={entry.templateName || entry.name}
                        category={entry.category}
                        description={entry.description || entry.templateSnapshot?.description || template?.description || ''}
                        foodIconId={entry.foodIconId || entry.templateSnapshot?.foodIconId || ''}
                        foodImage={entry.foodImage || entry.templateSnapshot?.foodImage || null}
                        leadingIndicator={
                          isAutoLoggedEntry(entry) ? <AutoLogIndicator /> : null
                        }
                        proteinG={entry.proteinG}
                        carbsG={entry.carbsG}
                        fatG={entry.fatG}
                        kcal={entry.kcal}
                        servings={entry.servings}
                        loggedAt={entry.loggedAt}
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
                            variant="bordered"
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
      </DisclosureMotion>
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
      className={multiDropdownFoodEntryCardClassName}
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
            renderTrigger={({ open, toggle, title, triggerProps }) => (
              <IconButton
                {...triggerProps}
                icon={appIcons.actions.menu}
                onClick={toggle}
                title={title}
                size={18}
                strokeWidth={2.15}
                variant="bordered"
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
            variant="bordered"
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
