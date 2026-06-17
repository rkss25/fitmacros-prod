import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  BriefcaseBusiness,
  Clock3,
  Crown,
  Percent,
  RefreshCcw,
  ShieldCheck,
  TrendingUp,
  UserRound,
  Users,
} from 'lucide-react';
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import Button from '../../components/ui/Button';
import IconButton from '../../components/ui/IconButton';
import LogSectionCard from '../../components/ui/LogSectionCard';
import MiniStatCard from '../../components/ui/MiniStatCard';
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

function formatCurrency(value) {
  const number = Number(value ?? 0);
  const safeNumber = Number.isFinite(number) ? number : 0;
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(safeNumber);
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
        newUsers: 0,
        premiumUsers: 0,
        freeUsers: 0,
        averageSessionMinutes: 0,
      };
    });
  }

  return Array.from({ length: pointCount }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (pointCount - 1 - index));
    return {
      label: formatShortDate(date),
      newUsers: 0,
      premiumUsers: 0,
      freeUsers: 0,
      averageSessionMinutes: 0,
    };
  });
}

function getPointLabel(point, index) {
  return String(point?.label || point?.date || point?.day || `Point ${index + 1}`);
}

function normalizeCombinedTrendPoints(overview, rangeKey) {
  const metricTrends = overview?.metrics?.trends || {};
  const fallbackPoints = buildEmptyTrendPoints(rangeKey);
  const newUsersPoints = metricTrends?.newUsers?.[rangeKey] || metricTrends?.newUsers || [];
  const premiumUsersPoints = metricTrends?.premiumUsers?.[rangeKey] || metricTrends?.premiumUsers || [];
  const freeUsersPoints = metricTrends?.freeUsers?.[rangeKey] || metricTrends?.freeUsers || [];
  const averageSessionPoints = metricTrends?.averageSessionMinutes?.[rangeKey] || metricTrends?.averageSessionMinutes || [];
  const maxLength = Math.max(
    fallbackPoints.length,
    newUsersPoints.length,
    premiumUsersPoints.length,
    freeUsersPoints.length,
    averageSessionPoints.length
  );

  return Array.from({ length: maxLength }, (_, index) => {
    const fallback = fallbackPoints[index] || fallbackPoints[fallbackPoints.length - 1] || {};
    const newUsers = newUsersPoints[index] || {};
    const premiumUsers = premiumUsersPoints[index] || {};
    const freeUsers = freeUsersPoints[index] || {};
    const averageSession = averageSessionPoints[index] || {};

    return {
      label: getPointLabel(newUsers, index) || fallback.label,
      newUsers: Number(newUsers.value ?? newUsers.count ?? fallback.newUsers ?? 0) || 0,
      premiumUsers: Number(premiumUsers.value ?? premiumUsers.count ?? fallback.premiumUsers ?? 0) || 0,
      freeUsers: Number(freeUsers.value ?? freeUsers.count ?? fallback.freeUsers ?? 0) || 0,
      averageSessionMinutes: Number(averageSession.value ?? averageSession.minutes ?? fallback.averageSessionMinutes ?? 0) || 0,
    };
  });
}

function chartHasConnectedData(overview) {
  const trends = overview?.metrics?.trends || {};
  return Boolean(trends.newUsers || trends.premiumUsers || trends.freeUsers || trends.averageSessionMinutes);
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

function PremiumToggle({ enabled, onChange }) {
  return (
    <button
      type="button"
      className={styles.premiumToggle}
      onClick={() => onChange(!enabled)}
      role="switch"
      aria-checked={enabled}
    >
      <span>
        <span className={styles.heroMetaLabel}>Premium access</span>
        <span className={styles.heroMetaValue}>{enabled ? 'Override on' : 'Override off'}</span>
      </span>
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

function AdminTrendTooltip({ active, payload, label }) {
  if (!active || !payload?.length) {
    return null;
  }

  return (
    <div className={styles.tooltip}>
      <div className={styles.tooltipLabel}>{label}</div>
      {payload.map((item) => (
        <div className={styles.tooltipRow} key={item.dataKey}>
          <span>{item.name}</span>
          <strong>{formatNumber(item.value, { maximumFractionDigits: item.dataKey === 'averageSessionMinutes' ? 1 : 0 })}{item.dataKey === 'averageSessionMinutes' ? 'm' : ''}</strong>
        </div>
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
  const actualPlanSummary = useMemo(() => getPlanPresentation(billingSubscription), [billingSubscription]);
  const chartData = useMemo(
    () => normalizeCombinedTrendPoints(adminData.overview, selectedRange),
    [adminData.overview, selectedRange]
  );
  const hasMetrics = chartHasConnectedData(adminData.overview);
  const summary = adminData.overview?.metrics?.summary || {};
  const jobSummary = adminData.overview?.jobs?.autoLogBackfill || {};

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

  const heroStats = [
    { key: 'total-users', icon: Users, label: 'Total Users', value: formatNumber(summary.totalUsers) },
    { key: 'total-premium', icon: Crown, label: 'Total Premium', value: formatNumber(summary.premiumUsers) },
    { key: 'total-free', icon: UserRound, label: 'Total Free', value: formatNumber(summary.freeUsers) },
    { key: 'conversion-rate', icon: Percent, label: 'Conversion Rate', value: formatPercent(summary.conversionRate) },
  ];

  const additionalStats = [
    { key: 'active-users', icon: Activity, label: 'Current Active Users', value: formatNumber(summary.activeUsers) },
    { key: 'profitability', icon: TrendingUp, label: 'Profitability', value: formatCurrency(summary.monthlyRevenueEstimate) },
  ];

  const jobStats = [
    { key: 'backfill-preview', icon: BriefcaseBusiness, label: 'Backfill Preview', value: jobSummary.previewStatus || 'Needs backend dry run' },
    { key: 'users-needed', icon: Users, label: 'Users Needing Backfill', value: formatNumber(jobSummary.usersNeedingBackfill) },
    { key: 'entries-needed', icon: Activity, label: 'Missing Entries Estimate', value: formatNumber(jobSummary.missingEntries) },
    { key: 'running-lock', icon: Clock3, label: 'Running Job Lock', value: jobSummary.running ? 'Running' : 'Not running' },
    { key: 'job-records', icon: BriefcaseBusiness, label: 'Job Records Loaded', value: formatNumber(adminData.jobRuns.length) },
    { key: 'last-job', icon: Activity, label: 'Last Job', value: adminData.jobRuns[0]?.summary || 'None yet' },
  ];

  return (
    <main className={styles.screen} aria-labelledby="admin-title">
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

      <section className={styles.heroCard} aria-label="Admin overview">
        <div className={styles.heroTopGrid}>
          <div className={styles.heroMetaBlock}>
            <span className={styles.heroMetaLabel}>System Health</span>
            <span className={styles.heroMetaValue}>{hasMetrics ? 'Metrics connected' : 'Metrics pending'}</span>
          </div>
          <div className={styles.heroMetaBlock}>
            <span className={styles.heroMetaLabel}>{user?.email || 'Admin account'}</span>
            <span className={styles.heroMetaValue}>Role: {adminRole}</span>
          </div>
          <PremiumToggle enabled={adminPremiumOverrideEnabled} onChange={setAdminPremiumOverrideEnabled} />
          <div className={styles.refreshSlot}>
            <RefreshIconButton refreshing={refreshing} onClick={handleRefresh} />
          </div>
        </div>

        <div className={styles.heroTitleRow}>
          <div>
            <p className={styles.eyebrow}>Admin</p>
            <h1 id="admin-title" className={styles.title}>Trends, premium access, and auto-log jobs</h1>
          </div>
          <span className={styles.rangePill}>{RANGE_LABELS[selectedRange] || 'Custom'}</span>
        </div>

        <div className={styles.heroStatGrid}>
          {heroStats.map((stat) => (
            <MiniStatCard key={stat.key} icon={stat.icon} label={stat.label} value={stat.value} />
          ))}
        </div>

        <div className={styles.chartBlock}>
          <div className={styles.chartHeader}>
            <div>
              <h2>Trend</h2>
              <p>New, premium, and free users as lines; average time spent as bars.</p>
            </div>
            <span>{hasMetrics ? 'Live' : 'Waiting for metrics'}</span>
          </div>
          <div className={styles.chartWrap}>
            <ResponsiveContainer width="100%" height={220} minWidth={1} minHeight={1}>
              <ComposedChart data={chartData} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
                <CartesianGrid vertical={false} stroke="var(--divider)" strokeOpacity={0.35} />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  interval={Math.max(0, Math.ceil(chartData.length / 5) - 1)}
                  tick={{ fill: 'var(--text-muted)', fontSize: 10 }}
                  tickMargin={6}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: 'var(--text-muted)', fontSize: 10 }}
                  width={34}
                  allowDecimals={false}
                />
                <Tooltip content={<AdminTrendTooltip />} cursor={{ stroke: 'var(--divider)', strokeWidth: 1 }} />
                <Bar dataKey="averageSessionMinutes" name="Avg Time" fill="var(--text-muted)" radius={[4, 4, 0, 0]} barSize={10} />
                <Line type="monotone" dataKey="newUsers" name="New Users" stroke="var(--accent)" strokeWidth={2} dot={false} activeDot={{ r: 3 }} />
                <Line type="monotone" dataKey="premiumUsers" name="Premium Users" stroke="var(--premium)" strokeWidth={2} dot={false} activeDot={{ r: 3 }} />
                <Line type="monotone" dataKey="freeUsers" name="Free Users" stroke="var(--type-color-page-description)" strokeWidth={1.8} dot={false} activeDot={{ r: 3 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className={styles.additionalGrid}>
          {additionalStats.map((stat) => (
            <MiniStatCard key={stat.key} icon={stat.icon} label={stat.label} value={stat.value} />
          ))}
        </div>

        <div className={styles.heroFooterNote}>
          <span>Actual plan: {actualPlanSummary?.isPremium ? actualPlanSummary.label : 'Free plan'}</span>
          <span>Effective access: {planSummary?.isAdminOverride ? 'Admin premium override' : planSummary?.label || 'Free plan'}</span>
          {adminData.loading ? <span>Refreshing…</span> : null}
          {adminData.error ? <span className={styles.errorText}>{adminData.error}</span> : null}
        </div>
      </section>

      <LogSectionCard
        icon={BriefcaseBusiness}
        title="Auto-backfill Job"
        metaText="One admin job for auto-log backfills. Refresh in the hero also refreshes this section."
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
        <div className={styles.jobGrid}>
          {jobStats.map((stat) => (
            <MiniStatCard key={stat.key} icon={stat.icon} label={stat.label} value={stat.value} />
          ))}
        </div>
      </LogSectionCard>
    </main>
  );
}
