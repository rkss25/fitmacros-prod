import { useEffect, useMemo, useState } from 'react';

import { trackEvent } from '../../lib/observability/analytics';
import { analyticsEvents } from '../../lib/observability/eventCatalog';
import { appIcons } from '../../components/ui/appIcons';

import styles from './HistoryScreen.module.css';
import EmptyState from '../../components/ui/EmptyState';
import InlineNotice from '../../components/ui/InlineNotice';
import LogSectionCard from '../../components/ui/LogSectionCard';
import ActionMenu from '../../components/ui/ActionMenu';
import IconButton from '../../components/ui/IconButton';
import AdSlot from '../../components/ads/AdSlot';
import { SectionLoadingState } from '../../components/ui/SectionState';
import { featureKeys } from '../../domain/features';
import { VERTICAL_SCROLL_REVEAL_CLASS } from '../../lib/ui/scrollBehavior';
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
import HistoryCustomRangeModal from './components/HistoryCustomRangeModal';
import HistoryDashboardHeroCard from './components/HistoryDashboardHeroCard';
import HistoryQuickFilterCard from './components/HistoryQuickFilterCard';
import HistoryResultsDayCard from './components/HistoryResultsDayCard';

import { useHistoryScreenController } from './lib/useHistoryScreenController';

const HistoryIcon = appIcons.navigation.history;

export default function HistoryScreen() {
  const [customRangeOpen, setCustomRangeOpen] = useState(false);
  const [customRangeAnchorRect, setCustomRangeAnchorRect] = useState(null);
  const [logsActionMenuOpen, setLogsActionMenuOpen] = useState(false);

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
          <HistoryQuickFilterCard
            options={controller.primaryRangeOptions}
            selectedValue={controller.selectedRange}
            onSelect={controller.handleRangeSelect}
            calendarActive={customRangeOpen || controller.selectedRange === 'custom'}
            onCalendarClick={(trigger) => {
              setCustomRangeAnchorRect(trigger?.getBoundingClientRect?.() || null);
              setCustomRangeOpen(true);
            }}
            onLockedOptionClick={controller.handleLockedRangeSelect}
          />
        </div>
      </div>

      <div className={styles.sections}>
        <HistoryDashboardHeroCard
          title={getHistoryHeroTitle({
            selectedDayId: controller.selectedDayId,
            normalizedDateRange: controller.normalizedDateRange,
          })}
          summaryDays={controller.visibleHistoryDays}
          historyInsights={controller.historyInsights}
          normalizedDateRange={controller.normalizedDateRange}
        />

        <AdSlot placementKey="historyMain" />

        <LogSectionCard
          icon={HistoryIcon}
          iconClassName={styles.historyIcon}
          title={controller.selectedDayId === 'all' ? 'Logs' : 'Day logs'}
          statusText={`${controller.visibleHistoryDays.length} day${controller.visibleHistoryDays.length === 1 ? '' : 's'}`}
          metaText={controller.selectedDayId === 'all' ? 'Review logged days in this range.' : 'Review food entries for the selected day.'}
          headerExtras={
            <ActionMenu
              open={logsActionMenuOpen}
              onOpenChange={setLogsActionMenuOpen}
              triggerTitle="Open history actions"
              panelWidth={224}
              renderTrigger={({ open, toggle, title: triggerTitle }) => (
                <IconButton
                  icon={appIcons.history.menu}
                  onClick={toggle}
                  title={triggerTitle}
                  aria-label={triggerTitle}
                  size={18}
                  strokeWidth={2.2}
                  variant="plain"
                  noPressEffect
                  className={styles.logsMenuButton}
                />
              )}
              items={[
                {
                  key: 'adjust-history-day',
                  icon: appIcons.history.adjustment,
                  label: 'Adjust day',
                  description: controller.hasAdjustmentAccess
                    ? 'Choose a day inside this range and add or edit an adjustment.'
                    : 'History Adjustment is available on Premium.',
                  disabled:
                    !controller.hasAdjustmentAccess ||
                    controller.adjustmentDayOptions.length === 0,
                  onSelect: () => {
                    setLogsActionMenuOpen(false);
                    controller.openAdjustmentEditor('', featureKeys.historyAdjustment);
                  },
                },
                {
                  key: 'sort-history',
                  icon: appIcons.history.sort,
                  label: controller.sortOrder === 'desc' ? 'Oldest first' : 'Newest first',
                  description: 'Change the log order.',
                  onSelect: () => {
                    setLogsActionMenuOpen(false);
                    controller.handleSortToggle();
                  },
                },
              ]}
            />
          }
          expanded={controller.resultsExpanded}
          onToggle={() => controller.setResultsExpanded((current) => !current)}
          toggleTitle="Toggle history results"
          bodyClassName={styles.resultsBody}
        >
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
                  controller.shouldScrollResults ? VERTICAL_SCROLL_REVEAL_CLASS : ''
                ),
              ]
                .filter(Boolean)
                .join(' ')}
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
                          ? controller.openAdjustmentEditor(dayId, featureKeys.historyAdjustment)
                          : openPremiumPrompt(featureKeys.historyAdjustment)
                      }
                      expandedEntriesLoading={controller.expandedEntriesLoading}
                      expandedEntries={controller.expandedEntries}
                      shouldScrollExpandedEntries={controller.shouldScrollExpandedEntries}
                      getExpandedEntriesScrollClassName={
                        controller.getExpandedEntriesScrollClassName
                      }
                      onExpandedEntriesScroll={controller.handleExpandedEntriesScroll}
                      activeAdjustmentMenuDayId={controller.activeAdjustmentMenuDayId}
                      onActiveAdjustmentMenuDayIdChange={
                        controller.setActiveAdjustmentMenuDayId
                      }
                      onAdjustmentEdit={() =>
                        controller.openAdjustmentEditor(dayId, featureKeys.historyAdjustment)
                      }
                      onAdjustmentDelete={() => controller.handleAdjustmentDelete(dayId)}
                      adjustmentDeleteAction={controller.adjustmentDeleteAction}
                      mealDeleteAction={controller.mealDeleteAction}
                      onMealDelete={controller.handleMealDelete}
                      templatesById={templatesById}
                      onTemplateFavoriteToggle={handleTemplateFavoriteToggle}
                      expandedEntriesScrollRevealClassName={VERTICAL_SCROLL_REVEAL_CLASS}
                      expandedEntriesMaxHeight={
                        controller.getHistoryResultsExpandedEntriesMaxHeight()
                      }
                    />
                  );
                })}
              </div>
            </div>
          )}
        </LogSectionCard>
      </div>

      <HistoryCustomRangeModal
        open={customRangeOpen}
        range={controller.normalizedDateRange}
        onApply={controller.handleCustomRangeApply}
        anchorRect={customRangeAnchorRect}
        onClose={() => setCustomRangeOpen(false)}
      />

      {premiumPromptModal}

      {controller.adjustmentEditorDayId ? (
        <HistoryAdjustmentEditor
          dayId={controller.adjustmentEditorDayId}
          form={controller.adjustmentDraft}
          previewTotals={controller.adjustmentPreviewTotals}
          recommendedCalories={controller.recommendedAdjustmentCalories}
          dayOptions={controller.adjustmentDayOptions}
          loading={controller.adjustmentEditorEntriesLoading}
          disabled={controller.adjustmentSubmitting || controller.adjustmentEditorEntriesLoading}
          onDateChange={controller.handleAdjustmentDateSelect}
          onFieldChange={controller.handleAdjustmentFieldChange}
          onCancel={controller.closeAdjustmentEditor}
          onSave={controller.handleAdjustmentSave}
          submitState={controller.adjustmentSubmitState}
        />
      ) : null}
    </section>
  );
}


function getHistoryHeroTitle({ selectedDayId, normalizedDateRange }) {
  if (selectedDayId && selectedDayId !== 'all') {
    return formatHistoryRangeDate(selectedDayId);
  }

  const startDate = normalizedDateRange?.startDate;
  const endDate = normalizedDateRange?.endDate;

  if (!startDate || !endDate) {
    return 'No range selected';
  }

  if (startDate === endDate) {
    return formatHistoryRangeDate(startDate);
  }

  return `${formatHistoryRangeDate(startDate)} — ${formatHistoryRangeDate(endDate)}`;
}

function formatHistoryRangeDate(dayId) {
  const date = new Date(`${dayId}T00:00:00`);

  if (Number.isNaN(date.getTime())) {
    return String(dayId || '');
  }

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}
