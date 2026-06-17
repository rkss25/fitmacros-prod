import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  BriefcaseBusiness,
  Crown,
  Percent,
  RefreshCcw,
  ShieldCheck,
  TrendingUp,
  UserRound,
  Users,
} from 'lucide-react';
import { Legend } from 'recharts';

import Button from '../../components/ui/Button';
import IconButton from '../../components/ui/IconButton';
import LogSectionCard from '../../components/ui/LogSectionCard';
import OverviewSection from '../../components/ui/OverviewSection';
import { SummaryFieldCard } from '../../components/ui/SummaryFieldSection';
import ChartCardFrame, {
  ChartTooltip,
  ChartTooltipLabel,
  ChartTooltipRow,
} from '../../components/ui/charts/ChartCardFrame';
import ChartFrame, { ChartSeriesLine } from '../../components/ui/charts/ChartFrame';
import { buildBalancedChartTicks } from '../../components/ui/chartMetricConfig';
import { appIcons } from '../../components/ui/appIcons';
import {
  useAdminClaims,
  useAdminClaimsStatus,
  useAdminPremiumOverrideEnabled,
  useAuthUser,
  useRefreshAdminClaimsAction,
  useSetAdminPremiumOverrideEnabledAction,
} from '../../stores/authStore.selectors';
import { useSetActiveTabAction } from '../../stores/uiStore.selectors';
import HistoryCustomRangeModal from '../history/components/HistoryCustomRangeModal';
import HistoryQuickFilterCard from '../history/components/HistoryQuickFilterCard';
import { HISTORY_PRIMARY_RANGE_OPTIONS } from '../history/lib/historyScreen.utils';
import { adminGetAuditLogs, adminGetJobRuns, adminGetOverview } from './adminApi';
import styles from './AdminScreen.module.css';

const ADMIN_RANGE_OPTIONS = HISTORY_PRIMARY_RANGE_OPTIONS.map((option) => ({
  ...option,
  locked: false,
}));

const RANGE_POINT_COUNTS = {
  7: 7,
  30: 30,
  90: 90,
  '6m': 6,
  '1y': 12,
  custom: 14,
};

const ADMIN_CHART_COLORS = {
  totalUsers: 'var(--accent)',
  premiumUsers: 'var(--premium)',
  freeUsers: 'var(--type-color-page-description)',
  activeUsers: 'var(--success)',
};

function formatAdminRole(adminClaims) {
  if (!adminClaims?.admin) {
    return 'not admin';
  }

  return adminClaims.adminRole || 'owner';
}

function formatNumber(value, options = {}) {
  const number = Number(value ?? 0);
  const safeNumber = Number.isFinite(number) ? number : 0;
  return new Intl.NumberFormat(undefined, {
    maximumFractionDigits: options.maximumFractionDigits ?? 0,
    minimumFractionDigits: options.minimumFractionDigits ?? 0,
  }).format(safeNumber);
}

function formatPercent(value) {
  return `${formatNumber(value, { maximumFractionDigits: 1 })}%`;
}

function formatMinutes(value) {
  return `${formatNumber(value, { maximumFractionDigits: 1 })}m`;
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
        totalUsers: 0,
        premiumUsers: 0,
        freeUsers: 0,
        activeUsers: 0,
      };
    });
  }

  return Array.from({ length: pointCount }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (pointCount - 1 - index));
    return {
      label: formatShortDate(date),
      totalUsers: 0,
      premiumUsers: 0,
      freeUsers: 0,
      activeUsers: 0,
    };
  });
}

function getPointLabel(point, fallbackPoint, index) {
  return String(point?.label || point?.date || point?.day || fallbackPoint?.label || `Point ${index + 1}`);
}

function normalizeTrendPoints(overview, rangeKey) {
  const metricTrends = overview?.metrics?.trends || {};
  const fallbackPoints = buildEmptyTrendPoints(rangeKey);
  const totalUsersPoints = metricTrends?.totalUsers?.[rangeKey] || metricTrends?.totalUsers || [];
  const premiumUsersPoints = metricTrends?.premiumUsers?.[rangeKey] || metricTrends?.premiumUsers || [];
  const freeUsersPoints = metricTrends?.freeUsers?.[rangeKey] || metricTrends?.freeUsers || [];
  const activeUsersPoints = metricTrends?.activeUsers?.[rangeKey] || metricTrends?.activeUsers || [];
  const maxLength = Math.max(
    fallbackPoints.length,
    totalUsersPoints.length,
    premiumUsersPoints.length,
    freeUsersPoints.length,
    activeUsersPoints.length
  );

  return Array.from({ length: maxLength }, (_, index) => {
    const fallback = fallbackPoints[index] || fallbackPoints[fallbackPoints.length - 1] || {};
    const totalUsers = totalUsersPoints[index] || {};
    const premiumUsers = premiumUsersPoints[index] || {};
    const freeUsers = freeUsersPoints[index] || {};
    const activeUsers = activeUsersPoints[index] || {};

    return {
      label: getPointLabel(totalUsers, fallback, index),
      totalUsers: Number(totalUsers.value ?? totalUsers.count ?? fallback.totalUsers ?? 0) || 0,
      premiumUsers: Number(premiumUsers.value ?? premiumUsers.count ?? fallback.premiumUsers ?? 0) || 0,
      freeUsers: Number(freeUsers.value ?? freeUsers.count ?? fallback.freeUsers ?? 0) || 0,
      activeUsers: Number(activeUsers.value ?? activeUsers.count ?? fallback.activeUsers ?? 0) || 0,
    };
  });
}

function chartHasConnectedData(overview) {
  const trends = overview?.metrics?.trends || {};
  return Boolean(trends.totalUsers || trends.premiumUsers || trends.freeUsers || trends.activeUsers);
}

function getSystemHealthState({ overview, loading, error }) {
  if (error) {
    return { label: 'Degraded', tone: 'warning' };
  }

  if (loading || !overview) {
    return { label: 'Pending', tone: 'neutral' };
  }

  const system = overview.system || {};
  const backendEnabled = system.backendAdminApis === 'enabled';
  const auditEnabled = system.adminAuditLogs === 'enabled';
  const jobsEnabled = system.adminJobRuns === 'enabled';

  if (backendEnabled && auditEnabled && jobsEnabled) {
    return { label: 'Operational', tone: 'success' };
  }

  return { label: 'Degraded', tone: 'warning' };
}

function getChartTicks(data) {
  const maxValue = Math.max(
    ...data.flatMap((point) => [
      Number(point.totalUsers || 0),
      Number(point.premiumUsers || 0),
      Number(point.freeUsers || 0),
      Number(point.activeUsers || 0),
    ]),
    0
  );
  const step = maxValue <= 6 ? 1 : maxValue <= 30 ? 10 : 50;
  return buildBalancedChartTicks(maxValue * 1.15, step);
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
          <ShieldCheck size={22} strokeWidth={1.95} />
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

function SystemControlCard({ label, value, tone = 'neutral', children = null }) {
  return (
    <div className={styles.systemControlCard} data-tone={tone}>
      <span className={styles.systemControlLabel}>{label}</span>
      {children || <span className={styles.systemControlValue}>{value}</span>}
    </div>
  );
}

function PremiumToggle({ enabled, onChange }) {
  return (
    <button
      type="button"
      className={styles.premiumToggle}
      onClick={() => onChange(!enabled)}
      role="switch"
      aria-label="Premium"
      aria-checked={enabled}
    >
      <span className={styles.systemControlValue}>{enabled ? 'Override on' : 'Override off'}</span>
      <span className={`${styles.toggleTrack} ${enabled ? styles.toggleTrackActive : ''}`} aria-hidden="true">
        <span className={styles.toggleThumb} />
      </span>
    </button>
  );
}

function RefreshIconButton({ refreshing, onClick }) {
  return (
    <IconButton
      icon={RefreshCcw}
      onClick={onClick}
      title="Refresh admin data"
      aria-label="Refresh admin data"
      size={17}
      strokeWidth={2.2}
      noPressEffect
      variant="plain"
      className={`${styles.refreshButton} ${refreshing ? styles.refreshButtonLoading : ''}`}
      disabled={refreshing}
    />
  );
}

function AdminUsersTooltip({ active, payload }) {
  if (!active || !payload?.length) {
    return null;
  }

  const point = payload[0]?.payload;

  return (
    <ChartTooltip>
      <ChartTooltipLabel>{point?.label || 'Trend'}</ChartTooltipLabel>
      <ChartTooltipRow color={ADMIN_CHART_COLORS.totalUsers} label="Total" value={formatNumber(point?.totalUsers)} />
      <ChartTooltipRow color={ADMIN_CHART_COLORS.premiumUsers} label="Premium" value={formatNumber(point?.premiumUsers)} />
      <ChartTooltipRow color={ADMIN_CHART_COLORS.freeUsers} label="Free" value={formatNumber(point?.freeUsers)} />
      <ChartTooltipRow color={ADMIN_CHART_COLORS.activeUsers} label="Active" value={formatNumber(point?.activeUsers)} />
    </ChartTooltip>
  );
}

export default function AdminScreen() {
  const user = useAuthUser();
  const adminClaims = useAdminClaims();
  const adminClaimsStatus = useAdminClaimsStatus();
  const adminPremiumOverrideEnabled = useAdminPremiumOverrideEnabled();
  const setAdminPremiumOverrideEnabled = useSetAdminPremiumOverrideEnabledAction();
  const refreshAdminClaims = useRefreshAdminClaimsAction();
  const [selectedRange, setSelectedRange] = useState('7');
  const [customRangeOpen, setCustomRangeOpen] = useState(false);
  const [customRangeAnchorRect, setCustomRangeAnchorRect] = useState(null);
  const [customRange, setCustomRange] = useState({ startDate: '', endDate: '' });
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
  const chartData = useMemo(
    () => normalizeTrendPoints(adminData.overview, selectedRange),
    [adminData.overview, selectedRange]
  );
  const chartTicks = useMemo(() => getChartTicks(chartData), [chartData]);
  const chartMax = chartTicks[chartTicks.length - 1] || 3;
  const hasMetrics = chartHasConnectedData(adminData.overview);
  const summary = adminData.overview?.metrics?.summary || {};
  const jobSummary = adminData.overview?.jobs?.autoLogBackfill || {};
  const systemHealth = getSystemHealthState({
    overview: adminData.overview,
    loading: adminData.loading,
    error: adminData.error,
  });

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

  function handleCustomRangeClick(anchor) {
    setCustomRangeAnchorRect(anchor?.getBoundingClientRect?.() || null);
    setCustomRangeOpen(true);
  }

  function handleApplyCustomRange(range) {
    setCustomRange(range);
    setSelectedRange('custom');
  }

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

  const overviewItems = [
    { key: 'total-users', icon: Users, label: 'Total Users', value: formatNumber(summary.totalUsers) },
    { key: 'total-premium', icon: Crown, label: 'Total Premium', value: formatNumber(summary.premiumUsers) },
    { key: 'total-free', icon: UserRound, label: 'Total Free', value: formatNumber(summary.freeUsers) },
    { key: 'conversion-rate', icon: Percent, label: 'Conversion Rate', value: formatPercent(summary.conversionRate) },
  ];

  const chartFooterItems = [
    {
      key: 'avg-time-spent',
      label: 'Avg Time Spent',
      value: formatMinutes(summary.averageSessionMinutes ?? summary.averageTimeSpentMinutes),
    },
    {
      key: 'avg-active-users',
      label: 'Avg Active Users',
      value: formatNumber(summary.averageActiveUsers),
    },
    {
      key: 'avg-conversion-rate',
      label: 'Avg Conversion Rate',
      value: formatPercent(summary.averageConversionRate ?? summary.conversionRate),
    },
  ];

  const jobStats = [
    { key: 'backfill-preview', label: 'Backfill Preview', value: jobSummary.previewStatus || 'Needs backend dry run' },
    { key: 'users-needed', label: 'Users Needing Backfill', value: formatNumber(jobSummary.usersNeedingBackfill) },
    { key: 'entries-needed', label: 'Missing Entries Estimate', value: formatNumber(jobSummary.missingEntries) },
    { key: 'running-lock', label: 'Running Job Lock', value: jobSummary.running ? 'Running' : 'Not running' },
    { key: 'job-records', label: 'Job Records Loaded', value: formatNumber(adminData.jobRuns.length) },
    { key: 'last-job', label: 'Last Job', value: adminData.jobRuns[0]?.summary || 'None yet' },
  ];

  return (
    <main className={styles.screen} aria-label="Admin">
      <HistoryQuickFilterCard
        options={ADMIN_RANGE_OPTIONS}
        selectedValue={selectedRange}
        onSelect={setSelectedRange}
        calendarActive={selectedRange === 'custom'}
        onCalendarClick={handleCustomRangeClick}
      />

      <HistoryCustomRangeModal
        open={customRangeOpen}
        range={customRange}
        anchorRect={customRangeAnchorRect}
        onApply={handleApplyCustomRange}
        onClose={() => setCustomRangeOpen(false)}
      />

      <section className={styles.systemControls} aria-label="Admin system controls">
        <SystemControlCard label="System Health" value={systemHealth.label} tone={systemHealth.tone} />
        <SystemControlCard label="Premium" tone="accent">
          <PremiumToggle enabled={adminPremiumOverrideEnabled} onChange={setAdminPremiumOverrideEnabled} />
        </SystemControlCard>
        <SystemControlCard label="Refresh" tone={refreshing ? 'accent' : 'neutral'}>
          <RefreshIconButton refreshing={refreshing} onClick={handleRefresh} />
        </SystemControlCard>
      </section>

      <OverviewSection
        icon={appIcons.templates.overview}
        title="Overview"
        metaText="Admin range summary. Backend metrics will replace zero placeholders as aggregation is connected."
        expanded
        items={overviewItems}
      />

      <ChartCardFrame
        title="User trends"
        description={hasMetrics ? 'Admin user metrics from backend aggregation.' : 'Waiting for backend metrics aggregation.'}
        footerItems={chartFooterItems}
        className={styles.chartCard}
      >
        <ChartFrame
          animationKey={selectedRange}
          data={chartData}
          ticks={chartTicks}
          domain={[0, chartMax]}
          tooltip={<AdminUsersTooltip />}
          height={178}
          xAxisInterval={Math.max(0, Math.ceil(chartData.length / 5) - 1)}
        >
          <Legend verticalAlign="top" align="left" wrapperStyle={{ fontSize: 10, color: 'var(--type-color-page-description)' }} />
          <ChartSeriesLine dataKey="totalUsers" color={ADMIN_CHART_COLORS.totalUsers} />
          <ChartSeriesLine dataKey="premiumUsers" color={ADMIN_CHART_COLORS.premiumUsers} />
          <ChartSeriesLine dataKey="freeUsers" color={ADMIN_CHART_COLORS.freeUsers} />
          <ChartSeriesLine dataKey="activeUsers" color={ADMIN_CHART_COLORS.activeUsers} />
        </ChartFrame>
      </ChartCardFrame>

      <LogSectionCard
        icon={BriefcaseBusiness}
        iconColor="var(--accent)"
        title="Auto-backfill Job"
        metaText="One admin job for auto-log backfills. The refresh control also refreshes this section."
        expanded={jobsExpanded}
        onToggle={() => setJobsExpanded((current) => !current)}
        className={styles.jobSection}
        bodyClassName={styles.jobBody}
      >
        <div className={styles.jobGrid}>
          {jobStats.map((stat) => (
            <SummaryFieldCard key={stat.key} label={stat.label} value={stat.value} />
          ))}
        </div>
        <div className={styles.jobActionsInBody}>
          <Button type="button" variant="secondary" size="compact" disabled>Dry Run</Button>
          <Button type="button" variant="secondary" size="compact" disabled>Run Job</Button>
        </div>
      </LogSectionCard>
    </main>
  );
}
