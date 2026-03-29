import { useEffect, useMemo, useRef, useState } from 'react';
import { Crown, FileDown } from 'lucide-react';
import { createTextStyle } from '../../styles/typography';
import { analyticsEvents } from '../../lib/observability/eventCatalog';
import useScreenViewEvent from '../../lib/hooks/useScreenViewEvent';
import {
  inlineNoticeInsetStyle,
  pageLayoutStyle,
  sectionBlockLayoutStyle,
  sectionDescriptionTextStyle,
  sectionEyebrowTextStyle,
  sectionHeaderCopyLayoutStyle,
  sectionHeaderRowLayoutStyle,
  sectionsLayoutStyle,
  sectionTitleTextStyle,
  stickyPanelLayoutStyle,
  stickyRegionLayoutStyle,
} from '../../components/layout/screenLayout';
import DateRangeControls from '../../components/ui/DateRangeControls';
import Card from '../../components/ui/Card';
import EmptyState from '../../components/ui/EmptyState';
import InlineNotice from '../../components/ui/InlineNotice';
import Button from '../../components/ui/Button';
import { SectionLoadingState } from '../../components/ui/SectionState';
import usePremiumPrompt from '../../components/premium/usePremiumPrompt';
import { FREE_HISTORY_DAYS, featureKeys } from '../../domain/features';
import {
  getDateRangeSummary,
  getInclusiveDayCount,
  getPresetDateRange,
  normalizeDateRange,
} from '../../lib/utils/dateRange';
import { useAuthUser } from '../../stores/authStore.selectors';
import { useFeatureAccess, useFeatureAllowed } from '../../stores/billingStore.selectors';
import {
  useHistoryDays,
  useHistoryError,
  useHistoryLoading,
  useLoadHistoryDaysAction,
} from '../../stores/dailyLogStore.selectors';
import { useActiveTarget } from '../../stores/targetStore.selectors';
import InsightsHero from './components/InsightsHero';
import InsightsCoreStatus from './components/InsightsCoreStatus';
import InsightsChartsCarousel from './components/InsightsChartsCarousel';
import InsightReportSheet from './components/InsightReportSheet';
import { getInsightsAnalytics } from './lib/insightsAnalytics';

const INSIGHTS_VIEW_PAYLOAD = Object.freeze({ pathname: '/insights' });

const PRIMARY_RANGE_OPTIONS = [
  { value: '7', label: '7D' },
  { value: '14', label: '14D' },
  { value: '30', label: '30D', locked: true },
  { value: '90', label: '90D', locked: true },
];

const MORE_RANGE_OPTIONS = [
  { value: '6m', label: '6M', locked: true },
  { value: '1y', label: '1Y', locked: true },
  { value: 'custom', label: 'Custom', locked: true },
];

export default function InsightsScreen() {
  useScreenViewEvent({
    eventName: analyticsEvents.insightsOpened,
    payload: INSIGHTS_VIEW_PAYLOAD,
    dedupeKey: '/insights',
  });

  const user = useAuthUser();
  const activeTarget = useActiveTarget();
  const historyAccess = useFeatureAccess(featureKeys.unlimitedHistory);
  const hasUnlimitedHistory = historyAccess.allowed;
  const hasChartsAccess = useFeatureAllowed(featureKeys.charts);
  const { openPremiumPrompt, premiumPromptModal } = usePremiumPrompt('insights');

  const historyDays = useHistoryDays();
  const historyLoading = useHistoryLoading();
  const historyError = useHistoryError();
  const loadHistoryDays = useLoadHistoryDaysAction();

  const [selectedRange, setSelectedRange] = useState('14');
  const [dateRange, setDateRange] = useState({ startDate: '', endDate: '' });
  const [activeReportChart, setActiveReportChart] = useState(null);
  const initializedRangeRef = useRef(false);

  useEffect(() => {
    if (!user?.uid) return;
    loadHistoryDays(user.uid, hasUnlimitedHistory ? undefined : FREE_HISTORY_DAYS);
  }, [hasUnlimitedHistory, loadHistoryDays, user?.uid]);

  useEffect(() => {
    if (initializedRangeRef.current || !historyDays.length) return;
    setDateRange(getPresetDateRange(selectedRange, historyDays));
    initializedRangeRef.current = true;
  }, [historyDays, selectedRange]);

  const normalizedDateRange = useMemo(() => normalizeDateRange(dateRange.startDate, dateRange.endDate, historyDays), [dateRange, historyDays]);

  const filteredHistoryDays = useMemo(() => {
    const { startDate, endDate } = normalizedDateRange;
    if (!startDate || !endDate) return historyDays;
    return historyDays.filter((day) => String(day?.dayId || '') >= startDate && String(day?.dayId || '') <= endDate);
  }, [historyDays, normalizedDateRange]);

  const selectedPeriodDays = useMemo(() => {
    const { startDate, endDate } = normalizedDateRange;
    if (!startDate || !endDate) return Math.max(filteredHistoryDays.length, 1);
    return getInclusiveDayCount(startDate, endDate);
  }, [filteredHistoryDays.length, normalizedDateRange]);

  const analytics = useMemo(() => {
    return getInsightsAnalytics({
      historyDays: filteredHistoryDays,
      activeTarget,
      selectedPeriodDays,
    });
  }, [activeTarget, filteredHistoryDays, selectedPeriodDays]);

  const rangeSummary = useMemo(() => getDateRangeSummary(normalizedDateRange.startDate, normalizedDateRange.endDate), [normalizedDateRange]);

  function handleLockedRangeSelect(option) {
    openPremiumPrompt(featureKeys.unlimitedHistory, {
      title: `${option.label} insights`,
      description: 'Free users can review 7D and 14D. Premium unlocks longer trend windows and custom ranges.',
    });
  }

  function handleRangeSelect(value) {
    setSelectedRange(value);
    if (value !== 'custom') {
      setDateRange(getPresetDateRange(value, historyDays));
    }
  }

  return (
    <section style={pageLayoutStyle}>
      {historyError ? <InlineNotice variant="error" style={inlineNoticeInsetStyle}>{historyError}</InlineNotice> : null}

      <div style={stickyRegionLayoutStyle}>
        <div style={stickyPanelLayoutStyle}>
          <DateRangeControls
            primaryOptions={PRIMARY_RANGE_OPTIONS.map((option) => ({ ...option, locked: Boolean(option.locked) && !hasUnlimitedHistory }))}
            moreOptions={MORE_RANGE_OPTIONS.map((option) => ({ ...option, locked: Boolean(option.locked) && !hasUnlimitedHistory }))}
            selectedValue={selectedRange}
            startDate={normalizedDateRange.startDate}
            endDate={normalizedDateRange.endDate}
            onSelect={handleRangeSelect}
            onApplyCustomRange={(nextRange) => {
              setSelectedRange('custom');
              setDateRange(nextRange);
            }}
            onLockedOptionClick={handleLockedRangeSelect}
            lockedSummary="is available on Premium"
          />
        </div>
      </div>

      {historyLoading ? (
        <SectionLoadingState label="Loading your trends..." />
      ) : filteredHistoryDays.length === 0 ? (
        <Card>
          <EmptyState title="No insight data for this range" description="Keep logging meals and body data so the insight system has something real to read." />
        </Card>
      ) : (
        <div style={sectionsLayoutStyle}>
          <div style={sectionBlockLayoutStyle}>
            <SectionHeader eyebrow="Coach view" title="What matters most" description={rangeSummary} />
            <InsightsHero hero={analytics.hero} />
          </div>

          <div style={sectionBlockLayoutStyle}>
            <SectionHeader eyebrow="Core status" title="Daily execution" description="These four cards stay compact so the chart layer can carry the visual weight." />
            <InsightsCoreStatus items={analytics.coreStatus} />
          </div>

          <div style={sectionBlockLayoutStyle}>
            <SectionHeader eyebrow="Supporting charts" title="Visual proof" description="Garmin-style cards: fast to scan on screen, with deeper explanation moved into the report surface." />
            <div style={chartGateWrapStyle}>
              <div style={!hasChartsAccess ? blurredChartsStyle : undefined}>
                <InsightsChartsCarousel charts={analytics.charts} onOpenReport={setActiveReportChart} />
              </div>
              {!hasChartsAccess ? (
                <div style={chartsOverlayStyle}>
                  <div style={premiumBadgeStyle}>
                    <Crown size={13} strokeWidth={2.2} />
                    <span>Premium</span>
                  </div>
                  <div style={chartsOverlayTitleStyle}>Full charts are on Premium</div>
                  <div style={chartsOverlayDescriptionStyle}>Coach view and core status stay free. Upgrade when you want the full visual system and report layer.</div>
                  <Button variant="premium" onClick={() => openPremiumPrompt(featureKeys.charts)} noPressEffect>
                    Unlock charts
                  </Button>
                </div>
              ) : null}
            </div>
          </div>

          <div style={sectionBlockLayoutStyle}>
            <Card style={actionCardStyle}>
              <div style={actionHeaderStyle}>
                <div>
                  <div style={createTextStyle('eyebrow', { color: 'var(--text-soft-ui)' })}>Action strip</div>
                  <div style={createTextStyle('sectionTitle', { fontSize: '1rem' })}>{analytics.hero?.action}</div>
                </div>
                <Button variant="secondary" compact onClick={() => analytics.charts[0] && setActiveReportChart(analytics.charts[0])}>
                  <FileDown size={15} />
                  Open report
                </Button>
              </div>
            </Card>
          </div>
        </div>
      )}

      <InsightReportSheet chart={activeReportChart} onClose={() => setActiveReportChart(null)} />
      {premiumPromptModal}
    </section>
  );
}

function SectionHeader({ eyebrow, title, description }) {
  return (
    <div style={sectionHeaderRowLayoutStyle}>
      <div style={sectionHeaderCopyLayoutStyle}>
        <div style={sectionEyebrowTextStyle}>{eyebrow}</div>
        <div style={sectionTitleTextStyle}>{title}</div>
        {description ? <div style={sectionDescriptionTextStyle}>{description}</div> : null}
      </div>
    </div>
  );
}

const chartGateWrapStyle = { position: 'relative' };
const blurredChartsStyle = { filter: 'blur(5px)', opacity: 0.55, pointerEvents: 'none', userSelect: 'none' };
const chartsOverlayStyle = { position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', alignContent: 'center', gap: 8, padding: 18 };
const premiumBadgeStyle = { display: 'inline-flex', alignItems: 'center', gap: 6, minHeight: 24, padding: '0 10px', borderRadius: 999, background: 'rgba(17, 24, 39, 0.78)', color: '#f8fafc', border: '1px solid rgba(255,255,255,0.12)' };
const chartsOverlayTitleStyle = createTextStyle('sectionTitle', { textAlign: 'center' });
const chartsOverlayDescriptionStyle = createTextStyle('body', { textAlign: 'center', maxWidth: 340, color: 'var(--text-secondary)' });
const actionCardStyle = { padding: 14 };
const actionHeaderStyle = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' };
