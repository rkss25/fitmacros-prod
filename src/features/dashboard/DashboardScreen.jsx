import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { CalendarArrowDown, CalendarArrowUp, LoaderCircle, Trash2 } from 'lucide-react';

import Card from '../../components/ui/Card';
import DropdownSectionHeader from '../../components/ui/DropdownSectionHeader';
import EmptyState from '../../components/ui/EmptyState';
import AutoLogIndicator from '../../components/ui/AutoLogIndicator';
import FoodEntryRow from '../../components/ui/FoodEntryRow';
import HelperTooltip, {
  PRODUCT_INLINE_HELPER_TOOLTIP_PROPS,
} from '../../components/ui/HelperTooltip';
import IconActionGroup from '../../components/ui/IconActionGroup';
import InlineNotice from '../../components/ui/InlineNotice';
import { typography } from '../../styles/typography';
import AdSlot from '../../components/ads/AdSlot';
import {
  inlineNoticeInsetStyle,
  pageLayoutStyle,
  sectionEyebrowTextStyle,
  sectionHeaderCopyLayoutStyle,
  sectionHeaderRowLayoutStyle,
  sectionTitleTextStyle,
  sectionsLayoutStyle,
} from '../../components/layout/screenLayout';
import { SectionLoadingState } from '../../components/ui/SectionState';
import { formatValueWithUnit } from '../../lib/utils/format';
import { useAuthUser } from '../../stores/authStore.selectors';
import { useActiveTarget } from '../../stores/targetStore.selectors';
import {
  useActiveDeleteEntryId,
  useClearTodayErrorAction,
  useEntryDeleting,
  useRemoveDayEntryAction,
  useTodayEntries,
  useTodayEntriesLoading,
  useTodayError,
  useTodaySummaryLoading,
  useTodayTotals,
} from '../../stores/dailyLogStore.selectors';
import {
  useDashboardLogExpanded,
  useResolveFeedbackAction,
  useSetDashboardLogExpandedAction,
} from '../../stores/uiStore.selectors';
import { isAutoLoggedEntry } from '../../domain/dailyLogs';
import { getDashboardScreenModel } from './lib/dashboardViewModel';

export default function DashboardScreen() {
  const logExpanded = useDashboardLogExpanded();
  const setDashboardLogExpanded = useSetDashboardLogExpandedAction();

  const user = useAuthUser();
  const activeTarget = useActiveTarget();
  const resolveFeedback = useResolveFeedbackAction();

  const todayTotals = useTodayTotals();
  const todayEntries = useTodayEntries();
  const todaySummaryLoading = useTodaySummaryLoading();
  const todayEntriesLoading = useTodayEntriesLoading();
  const todayError = useTodayError();
  const entryDeleting = useEntryDeleting();
  const activeDeleteEntryId = useActiveDeleteEntryId();

  const clearTodayError = useClearTodayErrorAction();
  const removeDayEntry = useRemoveDayEntryAction();

  const [logSortOrder, setLogSortOrder] = useState('desc');
  const previousEntryCountRef = useRef(todayEntries.length);

  const dashboardModel = getDashboardScreenModel({
    todayTotals,
    activeTarget,
    todayEntriesCount: todayEntries.length,
  });

  const { todayCount, remainingCalories, heroMetrics, macroCards } =
    dashboardModel;

  const targetKcal = Number(activeTarget?.kcal || 0);
  const actualKcal = Number(todayTotals?.kcal || 0);

  useEffect(() => {
    const previousCount = previousEntryCountRef.current;

    if (todayEntries.length > previousCount) {
      setDashboardLogExpanded(true);
    }

    previousEntryCountRef.current = todayEntries.length;
  }, [setDashboardLogExpanded, todayEntries.length]);

  const adherencePercent = useMemo(() => {
    if (!targetKcal || targetKcal <= 0) {
      return 0;
    }

    const deviationRatio = Math.abs(actualKcal - targetKcal) / targetKcal;
    return Math.max(0, Math.round(100 - deviationRatio * 100));
  }, [actualKcal, targetKcal]);

  const adherenceStatus = useMemo(() => {
    return getAdherenceStatus({
      current: actualKcal,
      target: targetKcal,
    });
  }, [actualKcal, targetKcal]);

  const metricStripItems = heroMetrics.map((metric) => {
    if (metric.label === 'Progress') {
      return {
        label: 'Adherence',
        value: `${adherencePercent}%`,
        accent: adherenceStatus.color,
        isAdherence: true,
      };
    }

    return {
      label: metric.label,
      value: metric.value,
      accent: 'var(--text)',
      isAdherence: false,
    };
  });

  const macroRows = macroCards.filter((card) => card.key !== 'kcal');

  const sortedTodayEntries = useMemo(() => {
    return [...todayEntries].sort((left, right) => {
      const leftTime = getDateTime(left?.loggedAt);
      const rightTime = getDateTime(right?.loggedAt);

      if (logSortOrder === 'asc') {
        return leftTime - rightTime;
      }

      return rightTime - leftTime;
    });
  }, [logSortOrder, todayEntries]);

  async function handleDeleteEntry(entry) {
    if (
      entryDeleting &&
      activeDeleteEntryId &&
      activeDeleteEntryId !== String(entry?.id || '')
    ) {
      return;
    }

    const removedEntryId = await removeDayEntry(user?.uid, entry);

    if (removedEntryId) {
      resolveFeedback({
        variant: 'success',
        message: 'Food entry removed.',
      });
      return;
    }

    clearTodayError();
    resolveFeedback({
      variant: 'error',
      message: 'Unable to remove this entry right now. Please try again.',
    });
  }

  const LogSortIcon =
    logSortOrder === 'desc' ? CalendarArrowDown : CalendarArrowUp;

  return (
    <section style={pageLayoutStyle}>
      {todayError ? (
        <InlineNotice
          variant="error"
          style={inlineNoticeInsetStyle}
          actions={
            <button
              type="button"
              onClick={clearTodayError}
              data-no-press="true"
              style={dismissButtonStyle}
            >
              Dismiss
            </button>
          }
        >
          {todayError}
        </InlineNotice>
      ) : null}

      <div style={sectionsLayoutStyle}>
        <Card variant="hero" style={summaryCardStyle}>
          <div style={summaryTopStyle}>
            <div style={summaryCopyStyle}>
              <div style={summaryLabelStyle}>CALORIES</div>
              <div
                style={{
                  ...summaryValueStyle,
                  color: adherenceStatus.color,
                }}
              >
                {formatValueWithUnit(remainingCalories, 'kcal')}
              </div>
              <div style={summaryMetaStyle}>remaining</div>
            </div>

            <div style={metricStripStyle}>
              {metricStripItems.map((metric) => (
                <SummaryMetric
                  key={metric.label}
                  label={metric.label}
                  value={metric.value}
                  accent={metric.accent}
                  isAdherence={metric.isAdherence}
                />
              ))}
            </div>
          </div>

          {todaySummaryLoading ? (
            <SectionLoadingState label="Refreshing today..." />
          ) : null}
        </Card>

        <Card variant="subtle" padding="12px">
          <div style={macroSectionStyle}>
            <SectionHeader
              eyebrow="MACROS"
              title={null}
              description="Current vs target with simple adherence guidance."
            />

            <div style={macroRowsWrapStyle}>
              {macroRows.map((card) => (
                <MacroRow
                  key={card.key}
                  label={card.label}
                  current={card.current}
                  target={card.target}
                  unit={card.unit}
                  barColor={card.color}
                />
              ))}
            </div>
          </div>
        </Card>

        <AdSlot placementKey="dashboardMain" />

        <Card variant="subtle" padding="0" style={logCardStyle}>
          <DropdownSectionHeader
            title="Logs"
            count={todayCount}
            expanded={logExpanded}
            onToggle={() => setDashboardLogExpanded(!logExpanded)}
            actions={[
              {
                key: 'sort-logs',
                icon: LogSortIcon,
                onClick: () =>
                  setLogSortOrder((current) =>
                    current === 'desc' ? 'asc' : 'desc'
                  ),
                title:
                  logSortOrder === 'desc'
                    ? 'Sort oldest first'
                    : 'Sort newest first',
              },
            ]}
          />

          {logExpanded ? <div style={logDividerStyle} /> : null}

          {logExpanded ? (
            <div style={logBodyStyle}>
              {todayEntriesLoading ? (
                <SectionLoadingState label="Loading logs..." />
              ) : sortedTodayEntries.length === 0 ? (
                <EmptyState title="No logs yet" description="Use Quick Log." />
              ) : (
                <div style={entriesListStyle}>
                  {sortedTodayEntries.map((entry) => (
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
                      action={
                        <IconActionGroup
                          actions={[
                            {
                              key: `delete-${entry.id}`,
                              icon:
                                activeDeleteEntryId === String(entry.id)
                                  ? LoaderCircle
                                  : Trash2,
                              title:
                                activeDeleteEntryId === String(entry.id)
                                  ? 'Removing entry...'
                                  : 'Delete entry',
                              onClick: () => handleDeleteEntry(entry),
                              disabled:
                                activeDeleteEntryId === String(entry.id),
                              size: 14,
                              style:
                                activeDeleteEntryId === String(entry.id)
                                  ? deletingEntryActionStyle
                                  : undefined,
                            },
                          ]}
                        />
                      }
                    />
                  ))}
                </div>
              )}
            </div>
          ) : null}
        </Card>
      </div>
    </section>
  );
}


const deletingEntryActionStyle = {
  opacity: 0.7,
};

function SectionHeader({ eyebrow, title, description, trailing = null }) {
  return (
    <div style={sectionHeaderRowLayoutStyle}>
      <div style={sectionHeaderCopyLayoutStyle}>
        {eyebrow ? <div style={sectionEyebrowTextStyle}>{eyebrow}</div> : null}
        {title ? <div style={sectionTitleTextStyle}>{title}</div> : null}
        {description ? <div style={compactSectionDescriptionTextStyle}>{description}</div> : null}
      </div>
      {trailing ? (
        <div style={sectionHeaderTrailingStyle}>{trailing}</div>
      ) : null}
    </div>
  );
}

const SummaryMetric = memo(function SummaryMetric({
  label,
  value,
  accent = 'var(--text)',
  isAdherence = false,
}) {
  return (
    <div style={summaryMetricStyle}>
      <div style={summaryMetricHeaderStyle}>
        <div style={summaryMetricLabelStyle}>{label}</div>

        {isAdherence ? (
          <div style={metricInfoWrapStyle}>
            <HelperTooltip
              ariaLabel="Adherence color guide"
              content={<AdherenceTooltipContent />}
              {...PRODUCT_INLINE_HELPER_TOOLTIP_PROPS}
              maxWidth={210}
            />
          </div>
        ) : null}
      </div>

      <div style={{ ...summaryMetricValueStyle, color: accent }}>{value}</div>
    </div>
  );
});

function AdherenceTooltipContent() {
  return (
    <div style={adherenceTooltipWrapStyle}>
      <AdherenceTooltipRow color="var(--text)" text="No target set" />
      <AdherenceTooltipRow
        color="var(--success, #22c55e)"
        text="Green: within 5% of target"
      />
      <AdherenceTooltipRow
        color="var(--warning, #eab308)"
        text="Yellow: within 10% of target"
      />
      <AdherenceTooltipRow
        color="var(--orange, #f97316)"
        text="Orange: within 20% of target"
      />
      <AdherenceTooltipRow
        color="var(--danger-strong, #dc2626)"
        text="Red: more than 20% off target"
      />
    </div>
  );
}

function AdherenceTooltipRow({ color, text }) {
  return (
    <div style={adherenceTooltipRowStyle}>
      <span
        style={{
          ...adherenceTooltipDotStyle,
          background: color,
        }}
      />
      <span style={adherenceTooltipTextStyle}>{text}</span>
    </div>
  );
}

const MacroRow = memo(function MacroRow({
  label,
  current,
  target,
  unit,
  barColor,
}) {
  const safeCurrent = Number(current || 0);
  const safeTarget = Number(target || 0);
  const adherencePercent =
    safeTarget > 0
      ? Math.max(
          0,
          Math.round(
            100 - (Math.abs(safeCurrent - safeTarget) / safeTarget) * 100
          )
        )
      : 0;

  const adherenceStatus = getAdherenceStatus({
    current: safeCurrent,
    target: safeTarget,
  });

  const progressWidth =
    safeTarget > 0
      ? `${Math.min((safeCurrent / safeTarget) * 100, 100)}%`
      : '0%';

  return (
    <div style={macroRowBlockStyle}>
      <div style={macroRowStyle}>
        <div style={macroLabelStyle}>{label.toUpperCase()}</div>

        <div style={macroValueWrapStyle}>
          <span style={macroCurrentStyle}>
            {formatValueWithUnit(safeCurrent, unit)}
          </span>
          <span style={macroDividerStyle}>/</span>
          <span style={macroTargetStyle}>
            {formatValueWithUnit(safeTarget, unit)}
          </span>
          <span
            style={{
              ...macroPercentStyle,
              color: adherenceStatus.color,
            }}
          >
            {adherencePercent}%
          </span>
        </div>
      </div>

      <div style={macroTrackStyle}>
        <div
          style={{
            ...macroTrackFillStyle,
            width: progressWidth,
            background: barColor,
          }}
        />
      </div>
    </div>
  );
});

function getAdherenceStatus({ current, target }) {
  const safeCurrent = Number(current || 0);
  const safeTarget = Number(target || 0);

  if (!safeTarget || safeTarget <= 0) {
    return {
      tone: 'neutral',
      color: 'var(--text)',
    };
  }

  const deviationRatio = Math.abs(safeCurrent - safeTarget) / safeTarget;

  if (deviationRatio <= 0.05) {
    return {
      tone: 'green',
      color: 'var(--success, #22c55e)',
    };
  }

  if (deviationRatio <= 0.1) {
    return {
      tone: 'yellow',
      color: 'var(--warning, #eab308)',
    };
  }

  if (deviationRatio <= 0.2) {
    return {
      tone: 'orange',
      color: 'var(--orange, #f97316)',
    };
  }

  return {
    tone: 'red',
    color: 'var(--danger-strong, #dc2626)',
  };
}

function getDateTime(value) {
  if (!value) {
    return 0;
  }

  if (typeof value?.toDate === 'function') {
    return value.toDate().getTime();
  }

  if (value instanceof Date) {
    return value.getTime();
  }

  if (typeof value === 'object' && typeof value.seconds === 'number') {
    const seconds = value.seconds * 1000;
    const nanos = Math.floor((value.nanoseconds || 0) / 1000000);
    return seconds + nanos;
  }

  if (typeof value === 'string' || typeof value === 'number') {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? 0 : parsed.getTime();
  }

  return 0;
}

const dismissButtonStyle = {
  border: 'none',
  background: 'transparent',
  color: 'inherit',
  cursor: 'pointer',
  fontSize: 'var(--font-label)',
  fontWeight: 500,
  padding: 0,
};

const summaryCardStyle = {
  display: 'grid',
  gap: 'var(--space-3)',
};

const summaryTopStyle = {
  display: 'grid',
  gap: 'var(--space-3)',
};

const summaryCopyStyle = {
  display: 'grid',
  gap: 2,
};

const summaryLabelStyle = {
  ...typography.miniCardLabel,
};

const summaryValueStyle = {
  fontSize: 'clamp(30px, 8vw, 42px)',
  lineHeight: 0.95,
  letterSpacing: '-0.04em',
  fontWeight: 700,
};

const summaryMetaStyle = {
  fontSize: 'var(--font-label)',
  color: 'var(--text-muted)',
};

const metricStripStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
  gap: 'var(--space-2)',
};


const compactSectionDescriptionTextStyle = {
  ...typography.compactCardDescription,
  maxWidth: 680,
};

const summaryMetricStyle = {
  position: 'relative',
  display: 'grid',
  gap: 4,
  padding: '10px 10px',
  borderRadius: 'var(--radius-md)',
  background: 'color-mix(in srgb, var(--surface) 72%, transparent)',
};

const summaryMetricHeaderStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: 4,
};

const summaryMetricLabelStyle = {
  ...typography.miniCardLabel,
};

const summaryMetricValueStyle = {
  ...typography.miniCardBody,
  fontWeight: 'var(--font-weight-medium)',
};

const metricInfoWrapStyle = {
  position: 'relative',
  display: 'inline-flex',
  alignItems: 'center',
};

const adherenceTooltipWrapStyle = {
  display: 'grid',
  gap: 6,
};

const adherenceTooltipRowStyle = {
  display: 'flex',
  alignItems: 'flex-start',
  gap: 7,
};

const adherenceTooltipDotStyle = {
  width: 8,
  height: 8,
  borderRadius: 999,
  flexShrink: 0,
  marginTop: 3,
};

const adherenceTooltipTextStyle = {
  fontSize: '11px',
  lineHeight: 1.3,
  color: 'var(--text-muted)',
};

const macroSectionStyle = {
  display: 'grid',
  gap: 'var(--space-3)',
};

const macroSectionHelperStyle = {
  ...typography.compactCardDescription,
  whiteSpace: 'nowrap',
};

const macroRowsWrapStyle = {
  display: 'grid',
  gap: 'var(--space-2)',
};

const macroRowBlockStyle = {
  display: 'grid',
  gap: 6,
};

const macroRowStyle = {
  display: 'flex',
  alignItems: 'baseline',
  justifyContent: 'space-between',
  gap: 10,
};

const macroLabelStyle = {
  ...typography.miniCardLabel,
};

const macroValueWrapStyle = {
  display: 'flex',
  alignItems: 'baseline',
  gap: 4,
  flexWrap: 'wrap',
  justifyContent: 'flex-end',
};

const macroCurrentStyle = {
  ...typography.miniCardBody,
};

const macroDividerStyle = {
  ...typography.rowMeta,
  fontSize: 'var(--type-size-label)',
};

const macroTargetStyle = {
  ...typography.miniCardBody,
};

const macroPercentStyle = {
  ...typography.miniCardBody,
  marginLeft: 4,
};

const macroTrackStyle = {
  width: '100%',
  height: 8,
  borderRadius: 999,
  background: 'var(--surface-strong)',
  overflow: 'hidden',
};

const macroTrackFillStyle = {
  height: '100%',
  borderRadius: 999,
  transition: 'width 160ms ease',
};

const logCardStyle = {
  overflow: 'hidden',
};

const logDividerStyle = {
  height: 1,
  background: 'var(--divider)',
};

const logBodyStyle = {
  padding: '12px',
  display: 'grid',
  gap: 'var(--space-3)',
};

const entriesListStyle = {
  display: 'grid',
  gap: 'var(--space-2)',
};

const sectionHeaderTrailingStyle = {
  display: 'inline-flex',
  alignItems: 'flex-start',
  justifyContent: 'flex-end',
  minHeight: '100%',
  flexShrink: 0,
};

// FILE: /src/features/dashboard/DashboardScreen.jsx
