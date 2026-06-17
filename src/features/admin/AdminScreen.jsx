import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  BriefcaseBusiness,
  Crown,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';

import Button from '../../components/ui/Button';
import LogSectionCard from '../../components/ui/LogSectionCard';
import { SummaryFieldCard } from '../../components/ui/SummaryFieldSection';
import ChartFrame, { ChartSeriesLine } from '../../components/ui/charts/ChartFrame';
import { getPlanPresentation } from '../../domain/subscription';
import { useBillingSubscription, usePlanSummary } from '../../stores/billingStore.selectors';
import {
  useAdminClaims,
  useAdminClaimsStatus,
  useAdminPremiumOverrideEnabled,
  useAuthUser,
  useRefreshAdminClaimsAction,
  useSetAdminPremiumOverrideEnabledAction,
} from '../../stores/authStore.selectors';
import { useSetActiveTabAction } from '../../stores/uiStore.selectors';
import HistoryQuickFilterCard from '../history/components/HistoryQuickFilterCard';
import { HISTORY_PRIMARY_RANGE_OPTIONS } from '../history/lib/historyScreen.utils';
import { adminGetAuditLogs, adminGetJobRuns, adminGetOverview } from './adminApi';
import styles from './AdminScreen.module.css';

const ADMIN_RANGE_OPTIONS = HISTORY_PRIMARY_RANGE_OPTIONS.map((option) => ({
  ...option,
  locked: false,
}));

const TREND_METRICS = [
  { key: 'newUsers', label: 'New users' },
  { key: 'premiumUsers', label: 'Premium users' },
  { key: 'activeUsers', label: 'Active users' },
  { key: 'sessions', label: 'Sessions' },
];

const RANGE_POINT_COUNTS = {
  7: 7,
  30: 30,
  90: 90,
  '6m': 6,
  '1y': 12,
  custom: 14,
};

const RANGE_LABELS = {
  7: '1W',
  30: '1M',
  90: '3M',
  '6m': '6M',
  '1y': '1Y',
  custom: 'Custom',
};

function formatAdminRole(adminClaims) {
  if (!adminClaims?.admin) {
    return 'Not admin';
  }

  return adminClaims.adminRole || 'owner';
}

function formatListCount(items = [], emptyLabel = 'No records yet') {
  if (!Array.isArray(items) || items.length === 0) {
    return emptyLabel;
  }

  return `${items.length} record${items.length === 1 ? '' : 's'}`;
}

function formatLatestRecord(items = []) {
  if (!Array.isArray(items) || items.length === 0) {
    return 'None yet';
  }

  const latest = items[0] || {};
  return latest.summary || latest.action || latest.type || latest.status || latest.id || 'Latest record available';
}

function formatMetricValue(value, suffix = '') {
  if (value === null || value === undefined || value === '') {
    return '—';
  }

  if (typeof value === 'number' && Number.isFinite(value)) {
    return `${new Intl.NumberFormat(undefined, { maximumFractionDigits: suffix ? 1 : 0 }).format(value)}${suffix}`;
  }

  return String(value);
}

function formatShortDate(date) {
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(date);
}

function formatMonthDate(date) {
  return new Intl.DateTimeFormat(undefined, { month: 'short' }).format(date);
}

function buildEmptyTrendPoints(rangeKey) {
  const pointCount = RANGE_POINT_COUNTS[rangeKey] || RANGE_POINT_COUNTS[7];
  const today = new Date();

  if (rangeKey === '6m' || rangeKey === '1y') {
    return Array.from({ length: pointCount }, (_, index) => {
      const date = new Date(today.getFullYear(), today.getMonth() - (pointCount - 1 - index), 1);
      return {
        label: formatMonthDate(date),
        value: 0,
      };
    });
  }

  return Array.from({ length: pointCount }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (pointCount - 1 - index));
    return {
      label: formatShortDate(date),
      value: 0,
    };
  });
}

function normalizeTrendPoints(rawPoints, rangeKey) {
  if (!Array.isArray(rawPoints) || rawPoints.length === 0) {
    return buildEmptyTrendPoints(rangeKey);
  }

  return rawPoints.map((point, index) => ({
    label: String(point?.label || point?.date || `Point ${index + 1}`),
    value: Number(point?.value || point?.count || 0),
  }));
}

function getTrendPoints(overview, metricKey, rangeKey) {
  const rawPoints = overview?.metrics?.trends?.[metricKey]?.[rangeKey] || overview?.metrics?.trends?.[metricKey] || [];
  return normalizeTrendPoints(rawPoints, rangeKey);
}

function getChartTicks(points) {
  const values = points.map((point) => Number(point.value || 0)).filter(Number.isFinite);
  const maxValue = Math.max(...values, 0);
  const safeMax = Math.max(1, Math.ceil(maxValue));

  if (safeMax <= 2) {
    return [0, 1, 2];
  }

  const mid = Math.ceil(safeMax / 2);
  return [0, mid, safeMax];
}

function AdminAccessMessage({ title, description, status = 'neutral' }) {
  const setActiveTab = useSetActiveTabAction();
  const refreshAdminClaims = useRefreshAdminClaimsAction();
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    if (typeof refreshAdminClaims !== 'function') {
      return;
    }

    setRefreshing(true);
    try {
      await refreshAdminClaims({ forceRefresh: true });
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <main className={styles.screen} aria-labelledby="admin-access-title">
      <section className={`${styles.accessCard} ${status === 'denied' ? styles.accessDenied : ''}`}>
        <span className={styles.accessIcon} aria-hidden="true">
          <ShieldCheck size={24} strokeWidth={1.95} />
        </span>
        <div className={styles.accessCopy}>
          <p className={styles.eyebrow}>Admin</p>
          <h1 id="admin-access-title">{title}</h1>
          <p>{description}</p>
        </div>
        <div className={styles.accessActions}>
          <Button
            type="button"
            variant="secondary"
            size="compact"
            onClick={handleRefresh}
            disabled={refreshing}
          >
            {refreshing ? 'Refreshing…' : 'Refresh Access'}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="compact"
            onClick={() => setActiveTab('dashboard')}
          >
            Return to Today
          </Button>
        </div>
      </section>
    </main>
  );
}

function AdminProfileStrip({
  email,
  role,
  premiumOverrideEnabled,
  onPremiumOverrideChange,
}) {
  return (
    <section className={styles.profileStrip} aria-label="Admin profile and testing controls">
      <div className={styles.profileIdentity}>
        <span className={styles.profileAvatar} aria-hidden="true">
          <ShieldCheck size={16} strokeWidth={2.2} />
        </span>
        <div>
          <p className={styles.profileEmail}>{email || 'Admin account'}</p>
          <p className={styles.profileRole}>Role: {role}</p>
        </div>
      </div>

      <button
        type="button"
        className={styles.compactToggle}
        onClick={() => onPremiumOverrideChange(!premiumOverrideEnabled)}
        role="switch"
        aria-checked={premiumOverrideEnabled}
      >
        <span>
          <span className={styles.compactToggleTitle}>Premium access</span>
          <span className={styles.compactToggleMeta}>{premiumOverrideEnabled ? 'Override on' : 'Override off'}</span>
        </span>
        <span className={`${styles.compactToggleTrack} ${premiumOverrideEnabled ? styles.compactToggleTrackActive : ''}`} aria-hidden="true">
          <span className={styles.compactToggleThumb} />
        </span>
      </button>
    </section>
  );
}

function MetricSelector({ selectedMetric, onSelect }) {
  return (
    <div className={styles.metricSelector} aria-label="Trend metric selector">
      {TREND_METRICS.map((metric) => (
        <button
          key={metric.key}
          type="button"
          className={`${styles.metricSelectorButton} ${selectedMetric === metric.key ? styles.metricSelectorButtonActive : ''}`}
          onClick={() => onSelect(metric.key)}
          aria-pressed={selectedMetric === metric.key}
        >
          {metric.label}
        </button>
      ))}
    </div>
  );
}

export default function AdminScreen() {
  const user = useAuthUser();
  const adminClaims = useAdminClaims();
  const adminClaimsStatus = useAdminClaimsStatus();
  const adminPremiumOverrideEnabled = useAdminPremiumOverrideEnabled();
  const setAdminPremiumOverrideEnabled = useSetAdminPremiumOverrideEnabledAction();
  const refreshAdminClaims = useRefreshAdminClaimsAction();
  const billingSubscription = useBillingSubscription();
  const planSummary = usePlanSummary();
  const [selectedRange, setSelectedRange] = useState('7');
  const [selectedMetric, setSelectedMetric] = useState('newUsers');
  const [trendsExpanded, setTrendsExpanded] = useState(true);
  const [jobsExpanded, setJobsExpanded] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [adminData, setAdminData] = useState({
    loading: false,
    error: '',
    overview: null,
    auditLogs: [],
    jobRuns: [],
  });

  const adminRole = formatAdminRole(adminClaims);
  const actualPlanSummary = useMemo(() => getPlanPresentation(billingSubscription), [billingSubscription]);
  const metricLabel = TREND_METRICS.find((metric) => metric.key === selectedMetric)?.label || 'New users';
  const chartPoints = useMemo(
    () => getTrendPoints(adminData.overview, selectedMetric, selectedRange),
    [adminData.overview, selectedMetric, selectedRange]
  );
  const chartTicks = useMemo(() => getChartTicks(chartPoints), [chartPoints]);
  const chartHasConnectedData = Boolean(adminData.overview?.metrics?.trends?.[selectedMetric]);
  const summary = adminData.overview?.metrics?.summary || {};

  const loadAdminBackendData = async () => {
    setAdminData((current) => ({ ...current, loading: true, error: '' }));

    const [overviewResult, auditResult, jobsResult] = await Promise.all([
      adminGetOverview(),
      adminGetAuditLogs(8),
      adminGetJobRuns(8),
    ]);

    if (!overviewResult.ok) {
      setAdminData((current) => ({
        ...current,
        loading: false,
        error: overviewResult.error,
      }));
      return;
    }

    setAdminData({
      loading: false,
      error: auditResult.error || jobsResult.error || '',
      overview: overviewResult.payload || null,
      auditLogs: auditResult.ok ? auditResult.payload?.logs || [] : [],
      jobRuns: jobsResult.ok ? jobsResult.payload?.jobs || [] : [],
    });
  };

  useEffect(() => {
    if (!adminClaims?.admin || adminClaimsStatus !== 'loaded') {
      return undefined;
    }

    let cancelled = false;

    async function load() {
      setAdminData((current) => ({ ...current, loading: true, error: '' }));

      const [overviewResult, auditResult, jobsResult] = await Promise.all([
        adminGetOverview(),
        adminGetAuditLogs(8),
        adminGetJobRuns(8),
      ]);

      if (cancelled) {
        return;
      }

      if (!overviewResult.ok) {
        setAdminData((current) => ({
          ...current,
          loading: false,
          error: overviewResult.error,
        }));
        return;
      }

      setAdminData({
        loading: false,
        error: auditResult.error || jobsResult.error || '',
        overview: overviewResult.payload || null,
        auditLogs: auditResult.ok ? auditResult.payload?.logs || [] : [],
        jobRuns: jobsResult.ok ? jobsResult.payload?.jobs || [] : [],
      });
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, [adminClaims?.admin, adminClaimsStatus]);

  const handleRefresh = async () => {
    if (typeof refreshAdminClaims !== 'function') {
      return;
    }

    setRefreshing(true);
    try {
      await refreshAdminClaims({ forceRefresh: true });
      await loadAdminBackendData();
    } finally {
      setRefreshing(false);
    }
  };

  if (adminClaimsStatus === 'loading') {
    return (
      <AdminAccessMessage
        title="Checking admin access"
        description="fitmacros is verifying your server-issued admin claim before opening Admin."
      />
    );
  }

  if (adminClaimsStatus === 'failed') {
    return (
      <AdminAccessMessage
        title="Admin access could not be verified"
        description="Refresh your access after the admin claim is set, or return to Today."
        status="denied"
      />
    );
  }

  if (!adminClaims?.admin) {
    return (
      <AdminAccessMessage
        title="Access denied"
        description="This area is limited to fitmacros admin accounts with server-issued custom claims."
        status="denied"
      />
    );
  }

  const heroMetrics = [
    { key: 'totalUsers', label: 'Total users', value: formatMetricValue(summary.totalUsers) },
    { key: 'activeUsers', label: 'Active recently', value: formatMetricValue(summary.activeUsers), muted: !summary.activeUsers },
    { key: 'newUsers', label: `New users ${RANGE_LABELS[selectedRange] || ''}`.trim(), value: formatMetricValue(summary.newUsers), muted: !summary.newUsers },
    { key: 'freeUsers', label: 'Free users', value: formatMetricValue(summary.freeUsers), muted: summary.freeUsers === undefined },
    { key: 'premiumUsers', label: 'Premium users', value: formatMetricValue(summary.premiumUsers), muted: summary.premiumUsers === undefined },
    { key: 'conversionRate', label: 'Conversion', value: formatMetricValue(summary.conversionRate, '%'), muted: summary.conversionRate === undefined },
  ];

  const trendFields = [
    { key: 'new-user-trend', label: 'New User Trend', value: chartHasConnectedData ? 'Connected' : 'Needs metrics endpoint', muted: !chartHasConnectedData },
    { key: 'premium-trend', label: 'Premium Subscription Trend', value: adminData.overview?.metrics?.trends?.premiumUsers ? 'Connected' : 'Needs metrics endpoint', muted: !adminData.overview?.metrics?.trends?.premiumUsers },
    { key: 'free-pro-breakdown', label: 'Free / Premium Breakdown', value: `${formatMetricValue(summary.freeUsers)} / ${formatMetricValue(summary.premiumUsers)}`, muted: summary.freeUsers === undefined && summary.premiumUsers === undefined },
    { key: 'avg-time', label: 'Average Time Spent', value: formatMetricValue(summary.averageSessionMinutes, 'm'), muted: summary.averageSessionMinutes === undefined },
  ];

  const jobFields = [
    { key: 'backfill-preview', label: 'Backfill Preview', value: adminData.overview?.jobs?.autoLogBackfill?.previewStatus || 'Needs backend dry run', muted: true },
    { key: 'users-needed', label: 'Users Needing Backfill', value: formatMetricValue(adminData.overview?.jobs?.autoLogBackfill?.usersNeedingBackfill), muted: adminData.overview?.jobs?.autoLogBackfill?.usersNeedingBackfill === undefined },
    { key: 'entries-needed', label: 'Missing Entries Estimate', value: formatMetricValue(adminData.overview?.jobs?.autoLogBackfill?.missingEntries), muted: adminData.overview?.jobs?.autoLogBackfill?.missingEntries === undefined },
    { key: 'running-lock', label: 'Running Job Lock', value: adminData.overview?.jobs?.autoLogBackfill?.running ? 'Running' : 'Not connected', muted: !adminData.overview?.jobs?.autoLogBackfill?.running },
    { key: 'job-records', label: 'Job Records Loaded', value: formatListCount(adminData.jobRuns), muted: !adminData.jobRuns.length },
    { key: 'last-job', label: 'Last Job', value: formatLatestRecord(adminData.jobRuns), muted: !adminData.jobRuns.length },
  ];

  return (
    <main className={styles.screen} aria-labelledby="admin-title">
      <AdminProfileStrip
        email={user?.email || ''}
        role={adminRole}
        premiumOverrideEnabled={adminPremiumOverrideEnabled}
        onPremiumOverrideChange={setAdminPremiumOverrideEnabled}
      />

      <section className={styles.heroCard} aria-label="Admin overview">
        <div className={styles.heroHeader}>
          <div>
            <p className={styles.eyebrow}>Admin</p>
            <h1 id="admin-title" className={styles.title}>Trends & Jobs</h1>
            <p className={styles.description}>
              Compact admin view for growth trends, premium access health, and auto-log maintenance jobs.
            </p>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="compact"
            onClick={handleRefresh}
            disabled={refreshing}
          >
            {refreshing ? 'Refreshing…' : 'Refresh'}
          </Button>
        </div>

        <HistoryQuickFilterCard
          options={ADMIN_RANGE_OPTIONS}
          selectedValue={selectedRange}
          onSelect={setSelectedRange}
          calendarActive={selectedRange === 'custom'}
          onCalendarClick={() => setSelectedRange('custom')}
        />

        <MetricSelector selectedMetric={selectedMetric} onSelect={setSelectedMetric} />

        <div className={styles.chartPanel}>
          <div className={styles.chartHeader}>
            <div>
              <h2>{metricLabel}</h2>
              <p>{chartHasConnectedData ? `Showing ${RANGE_LABELS[selectedRange] || selectedRange} admin trend data.` : 'Backend metrics are not connected yet, so the chart is waiting for real admin trend data.'}</p>
            </div>
            <span className={styles.chartStatus}>{chartHasConnectedData ? 'Live' : 'Not connected'}</span>
          </div>
          <div className={styles.chartFrameWrap}>
            <ChartFrame
              data={chartPoints}
              ticks={chartTicks}
              domain={[0, Math.max(...chartTicks)]}
              height={260}
              xAxisDataKey="label"
              xAxisInterval={Math.max(0, Math.ceil(chartPoints.length / 6) - 1)}
              yAxisWidth={34}
            >
              <ChartSeriesLine dataKey="value" color="var(--accent)" strokeWidth={2.4} />
            </ChartFrame>
            {!chartHasConnectedData ? (
              <div className={styles.chartOverlay}>
                <span>Metrics endpoint needed</span>
              </div>
            ) : null}
          </div>
        </div>

        <div className={styles.heroMetricGrid}>
          {heroMetrics.map((metric) => (
            <SummaryFieldCard key={metric.key} label={metric.label} value={metric.value} muted={metric.muted} />
          ))}
        </div>

        <div className={styles.heroFooterNote}>
          <span>Actual plan: {actualPlanSummary?.isPremium ? actualPlanSummary.label : 'Free plan'}</span>
          <span>Effective access: {planSummary?.isAdminOverride ? 'Admin premium override' : planSummary?.label || 'Free plan'}</span>
          {adminData.loading ? <span>Loading backend status…</span> : null}
          {adminData.error ? <span className={styles.errorText}>{adminData.error}</span> : null}
        </div>
      </section>

      <LogSectionCard
        icon={TrendingUp}
        title="Trends"
        metaText="Use the same range filter pattern as History. Metrics stay honest until backend aggregation is connected."
        expanded={trendsExpanded}
        onToggle={() => setTrendsExpanded((current) => !current)}
        className={styles.sectionCard}
        bodyClassName={styles.sectionBody}
      >
        <div className={styles.fieldGrid}>
          {trendFields.map((field) => (
            <SummaryFieldCard key={field.key} label={field.label} value={field.value} muted={field.muted} />
          ))}
        </div>
      </LogSectionCard>

      <LogSectionCard
        icon={BriefcaseBusiness}
        title="Jobs"
        metaText="Auto-log admin backfill tools belong here. Dry run and execute stay disabled until backend locking and duplicate protection exist."
        expanded={jobsExpanded}
        onToggle={() => setJobsExpanded((current) => !current)}
        className={styles.sectionCard}
        bodyClassName={styles.sectionBody}
        headerExtras={(
          <div className={styles.jobActions}>
            <Button type="button" variant="secondary" size="compact" disabled>Dry Run</Button>
            <Button type="button" variant="secondary" size="compact" disabled>Run Job</Button>
          </div>
        )}
      >
        <div className={styles.fieldGrid}>
          {jobFields.map((field) => (
            <SummaryFieldCard key={field.key} label={field.label} value={field.value} muted={field.muted} />
          ))}
        </div>
        <div className={styles.jobNote}>
          <Activity size={15} strokeWidth={2.1} aria-hidden="true" />
          <p>
            Next backend step: add a server-side auto-log backfill preview and runner with a job lock so admin jobs cannot overlap each other or duplicate user-created/client-created logs.
          </p>
        </div>
      </LogSectionCard>
    </main>
  );
}
