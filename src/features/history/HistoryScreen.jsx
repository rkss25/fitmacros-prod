import { useEffect, useMemo } from 'react';

import { trackEvent } from '../../lib/observability/analytics';
import { analyticsEvents } from '../../lib/observability/eventCatalog';
import { appIcons } from '../../components/ui/appIcons';

import styles from './HistoryScreen.module.css';
import Card from '../../components/ui/Card';
import DateRangeControls from '../../components/ui/DateRangeControls';
import DropdownSectionHeader from '../../components/ui/DropdownSectionHeader';
import EmptyState from '../../components/ui/EmptyState';
import InlineNotice from '../../components/ui/InlineNotice';
import MiniStatCard from '../../components/ui/MiniStatCard';
import OverviewCard from '../../components/ui/OverviewCard';
import AdSlot from '../../components/ads/AdSlot';
import { SectionLoadingState } from '../../components/ui/SectionState';
import { featureKeys } from '../../domain/features';
import { VERTICAL_SCROLL_REVEAL_CLASS } from '../../lib/ui/scrollBehavior';
import { formatValueWithUnit } from '../../lib/utils/format';
import { useAuthUser } from '../../stores/authStore.selectors';
import {
  useFeatureAccess,
  useFeatureAllowed,
} from '../../stores/billingStore.selectors';
import { useResolveFeedbackAction } from '../../stores/uiStore.selectors';
import {
  useClearHistoryErrorAction,
  useHistoryDays,
  useHistoryEntriesByDay,
  useHistoryEntriesLoadingByDay,
  useHistoryError,
  useHistoryLoading,
  useLoadHistoryDaysAction,
  useLoadHistoryEntriesAction,
  useRemoveDayEntryAction,
  useSaveDayAdjustmentAction,
} from '../../stores/dailyLogStore.selectors';
import {
  useSetTemplateFavoriteAction,
  useTemplates,
} from '../../stores/templateStore.selectors';
import { useEngineTargetState } from '../../stores/targetStore.selectors';
import usePremiumPrompt from '../../components/premium/usePremiumPrompt';
import HistoryAdjustmentEditor from './components/HistoryAdjustmentEditor';
import HistoryResultsDayCard from './components/HistoryResultsDayCard';
import { useHistoryScreenController } from './lib/useHistoryScreenController';

const SortIcon = appIcons.history.sort;

export default function HistoryScreen() {
  useEffect(() => {
    trackEvent(analyticsEvents.historyViewed, {
      pathname: '/history',
    });
  }, []);

  const user = useAuthUser();
  const targetState = useEngineTargetState();
  const historyAccess = useFeatureAccess(featureKeys.unlimitedHistory);
  const hasAdjustmentAccess = useFeatureAllowed(featureKeys.historyAdjustment);
  const { openPremiumPrompt, premiumPromptModal } = usePremiumPrompt('history');

  const historyDays = useHistoryDays();
  const historyLoading = useHistoryLoading();
  const historyError = useHistoryError();
  const historyEntriesByDay = useHistoryEntriesByDay();
  const historyEntriesLoadingByDay = useHistoryEntriesLoadingByDay();

  const clearHistoryError = useClearHistoryErrorAction();
  const loadHistoryDays = useLoadHistoryDaysAction();
  const loadHistoryEntries = useLoadHistoryEntriesAction();
  const removeDayEntry = useRemoveDayEntryAction();
  const saveDayAdjustment = useSaveDayAdjustmentAction();
  const resolveFeedback = useResolveFeedbackAction();
  const templates = useTemplates();
  const setTemplateFavorite = useSetTemplateFavoriteAction();

  const templatesById = useMemo(
    () =>
      templates.reduce((accumulator, template) => {
        if (template?.id) {
          accumulator[template.id] = template;
        }

        return accumulator;
      }, {}),
    [templates]
  );

  async function handleTemplateFavoriteToggle(template) {
    if (!template?.id || !user?.uid) {
      return;
    }

    const nextFavorite = template.favorite !== true;
    const updated = await setTemplateFavorite(user.uid, template.id, nextFavorite);

    resolveFeedback({
      variant: updated ? 'success' : 'error',
      message: updated
        ? nextFavorite
          ? 'Added to Favorites'
          : 'Removed from Favorites'
        : 'Favorite update failed',
    });
  }

  const controller = useHistoryScreenController({
    user,
    targetState,
    historyAccess,
    hasAdjustmentAccess,
    historyDays,
    historyLoading,
    historyError,
    historyEntriesByDay,
    historyEntriesLoadingByDay,
    clearHistoryError,
    loadHistoryDays,
    loadHistoryEntries,
    removeDayEntry,
    saveDayAdjustment,
    resolveFeedback,
    openPremiumPrompt,
  });

  return (
    <section className={styles.page}>
      {controller.historyError ? (
        <InlineNotice
          variant="error"
          className={styles.inlineNoticeInset}
          actions={
            <button
              type="button"
              onClick={controller.clearHistoryError}
              data-no-press="true"
              className={styles.dismissButton}
            >
              Dismiss
            </button>
          }
        >
          {controller.historyError}
        </InlineNotice>
      ) : null}

      <div className={styles.stickyRegion}>
        <div className={styles.stickyPanel}>
          <div className={styles.sectionBlock}>
            <DateRangeControls
              primaryOptions={controller.primaryRangeOptions}
              moreOptions={controller.moreRangeOptions}
              selectedValue={controller.selectedRange}
              startDate={controller.normalizedDateRange.startDate}
              endDate={controller.normalizedDateRange.endDate}
              onSelect={controller.handleRangeSelect}
              onApplyCustomRange={controller.handleCustomRangeApply}
              lockedSummary="is available on Premium"
              onLockedOptionClick={controller.handleLockedRangeSelect}
            />
          </div>
        </div>
      </div>

      <div className={styles.sections}>
        <OverviewCard className={styles.overviewCard} minItemWidth={118}>
          <MiniStatCard
            icon={appIcons.history.calories}
            label="Total Kcal"
            value={formatValueWithUnit(controller.historyInsights.totalCalories, 'kcal')}
            iconTone="kcal"
          />
          <MiniStatCard
            icon={appIcons.history.trend}
            label="Avg Kcal"
            value={formatValueWithUnit(controller.historyInsights.averageCalories, 'kcal')}
            iconTone="kcal"
          />
          <MiniStatCard
            icon={appIcons.history.macros}
            label="Avg Macros"
            value={controller.formatAverageMacros()}
          />
          <MiniStatCard
            icon={appIcons.history.target}
            label="Adherence"
            value={`${controller.historyInsights.adherence}%`}
          />
        </OverviewCard>

        <AdSlot placementKey="historyMain" />

        <Card variant="subtle" padding="0" className={styles.resultsCard}>
          <DropdownSectionHeader
            title="Results"
            count={controller.visibleHistoryDays.length}
            expanded={controller.resultsExpanded}
            onToggle={() => controller.setResultsExpanded((current) => !current)}
            actions={[
              {
                key: 'sort-results',
                icon: SortIcon,
                onClick: controller.handleSortToggle,
                title:
                  controller.sortOrder === 'desc'
                    ? 'Sort oldest first'
                    : 'Sort newest first',
              },
            ]}
            countLabelSingular="day"
            countLabelPlural="days"
          />

          {controller.resultsExpanded ? <div className={styles.resultsDivider} /> : null}

          {controller.resultsExpanded ? (
            <div className={styles.resultsBody}>
              {(controller.historyLoading || !controller.historyLoadAttempted) &&
              !controller.visibleHistoryDays.length ? (
                <SectionLoadingState label="Loading history..." />
              ) : controller.visibleHistoryDays.length === 0 ? (
                <EmptyState
                  title="No history yet"
                  description="Your logged days will appear here."
                />
              ) : (
                <div
                  className={[
                    styles.resultsListWrap,
                    controller.shouldScrollResults ? styles.resultsListWrapScrollable : '',
                    controller.getResultsScrollClassName(
                      controller.shouldScrollResults
                        ? VERTICAL_SCROLL_REVEAL_CLASS
                        : ''
                    ),
                  ].filter(Boolean).join(' ')}
                  onScroll={controller.handleResultsScroll}
                >
                  <div className={styles.resultsList}>
                    {controller.visibleHistoryDays.map((day) => {
                      const dayId = day.dayId;

                      return (
                        <HistoryResultsDayCard
                          key={dayId}
                          day={day}
                          isExpanded={controller.expandedDayId === dayId}
                          onToggle={controller.handleToggleDay}
                          expandedDayIsToday={controller.expandedDayIsToday}
                          expandedAdjustmentEntry={controller.expandedAdjustmentEntry}
                          hasAdjustmentAccess={controller.hasAdjustmentAccess}
                          onAdjust={() =>
                            controller.hasAdjustmentAccess
                              ? controller.openAdjustmentEditor(
                                  dayId,
                                  featureKeys.historyAdjustment
                                )
                              : openPremiumPrompt(featureKeys.historyAdjustment)
                          }
                          expandedEntriesLoading={controller.expandedEntriesLoading}
                          expandedEntries={controller.expandedEntries}
                          shouldScrollExpandedEntries={
                            controller.shouldScrollExpandedEntries
                          }
                          getExpandedEntriesScrollClassName={
                            controller.getExpandedEntriesScrollClassName
                          }
                          onExpandedEntriesScroll={
                            controller.handleExpandedEntriesScroll
                          }
                          activeAdjustmentMenuDayId={
                            controller.activeAdjustmentMenuDayId
                          }
                          onActiveAdjustmentMenuDayIdChange={
                            controller.setActiveAdjustmentMenuDayId
                          }
                          onAdjustmentEdit={() =>
                            controller.openAdjustmentEditor(
                              dayId,
                              featureKeys.historyAdjustment
                            )
                          }
                          onAdjustmentDelete={() =>
                            controller.handleAdjustmentDelete(dayId)
                          }
                          adjustmentDeleteAction={controller.adjustmentDeleteAction}
                          mealDeleteAction={controller.mealDeleteAction}
                          onMealDelete={controller.handleMealDelete}
                          templatesById={templatesById}
                          onTemplateFavoriteToggle={handleTemplateFavoriteToggle}
                          expandedEntriesScrollRevealClassName={
                            VERTICAL_SCROLL_REVEAL_CLASS
                          }
                          expandedEntriesMaxHeight={
                            controller.getHistoryResultsExpandedEntriesMaxHeight()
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
      </div>

      {premiumPromptModal}

      {controller.adjustmentEditorDayId ? (
        <HistoryAdjustmentEditor
          dayId={controller.adjustmentEditorDayId}
          form={controller.adjustmentDraft}
          previewTotals={controller.adjustmentPreviewTotals}
          recommendedCalories={controller.recommendedAdjustmentCalories}
          disabled={controller.adjustmentSubmitting}
          onFieldChange={controller.handleAdjustmentFieldChange}
          onCancel={controller.closeAdjustmentEditor}
          onSave={controller.handleAdjustmentSave}
          submitState={controller.adjustmentSubmitState}
        />
      ) : null}
    </section>
  );
}

// FILE: /src/features/history/HistoryScreen.jsx
