import { useEffect } from 'react';

import { trackEvent } from '../../lib/observability/analytics';
import { analyticsEvents } from '../../lib/observability/eventCatalog';
import {
  ArrowUpDown,
  Flame,
  PieChart,
  Target,
  TrendingUp,
} from 'lucide-react';

import {
  inlineNoticeInsetStyle,
  pageLayoutStyle,
  sectionBlockLayoutStyle,
  sectionsLayoutStyle,
  stickyPanelLayoutStyle,
  stickyRegionLayoutStyle,
} from '../../components/layout/screenLayout';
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
import { useEngineTargetState } from '../../stores/targetStore.selectors';
import usePremiumPrompt from '../../components/premium/usePremiumPrompt';
import HistoryAdjustmentEditor from './components/HistoryAdjustmentEditor';
import HistoryResultsDayCard from './components/HistoryResultsDayCard';
import {
  dismissButtonStyle,
  HISTORY_RESULTS_MAX_HEIGHT,
} from './lib/historyScreen.utils';
import { useHistoryScreenController } from './lib/useHistoryScreenController';

const SortIcon = ArrowUpDown;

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
    <section style={pageLayoutStyle}>
      {controller.historyError ? (
        <InlineNotice
          variant="error"
          style={inlineNoticeInsetStyle}
          actions={
            <button
              type="button"
              onClick={controller.clearHistoryError}
              data-no-press="true"
              style={dismissButtonStyle}
            >
              Dismiss
            </button>
          }
        >
          {controller.historyError}
        </InlineNotice>
      ) : null}

      <div style={stickyRegionLayoutStyle}>
        <div style={stickyPanelLayoutStyle}>
          <div style={sectionBlockLayoutStyle}>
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

      <div style={sectionsLayoutStyle}>
        <OverviewCard>
          <MiniStatCard
            icon={Flame}
            label="Total Kcal"
            value={formatValueWithUnit(controller.historyInsights.totalCalories, 'kcal')}
          />
          <MiniStatCard
            icon={TrendingUp}
            label="Avg Kcal"
            value={formatValueWithUnit(controller.historyInsights.averageCalories, 'kcal')}
          />
          <MiniStatCard
            icon={PieChart}
            label="Avg Macros"
            value={controller.formatAverageMacros()}
          />
          <MiniStatCard
            icon={Target}
            label="Adherence"
            value={`${controller.historyInsights.adherence}%`}
          />
        </OverviewCard>

        <AdSlot placementKey="historyMain" />

        <Card variant="subtle" padding="0" style={resultsCardStyle}>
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
                style: historySortButtonStyle,
              },
            ]}
            countLabelSingular="day"
            countLabelPlural="days"
          />

          {controller.resultsExpanded ? <div style={resultsDividerStyle} /> : null}

          {controller.resultsExpanded ? (
            <div style={resultsBodyStyle}>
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
                  className={controller.getResultsScrollClassName(
                    controller.shouldScrollResults
                      ? VERTICAL_SCROLL_REVEAL_CLASS
                      : ''
                  )}
                  onScroll={controller.handleResultsScroll}
                  style={{
                    ...resultsListWrapStyle,
                    ...(controller.shouldScrollResults ? scrollResultsStyle : null),
                  }}
                >
                  <div style={resultsListStyle}>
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
