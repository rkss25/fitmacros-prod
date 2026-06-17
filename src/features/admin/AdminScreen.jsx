import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BriefcaseBusiness,
  CalendarDays,
  Cloud,
  CreditCard,
  Crown,
  Percent,
  RefreshCcw,
  Server,
  ShieldCheck,
  UserRound,
  Users,
  Wifi,
} from 'lucide-react';

import Button from '../../components/ui/Button';
import IconButton from '../../components/ui/IconButton';
import LogSectionCard from '../../components/ui/LogSectionCard';
import MiniStatCard from '../../components/ui/MiniStatCard';
import { SummaryFieldCard } from '../../components/ui/SummaryFieldSection';
import CustomRangeModal from '../../components/ui/CustomRangeModal';
import ChartCardFrame, {
  ChartTooltip,
  ChartTooltipLabel,
  ChartTooltipRow,
} from '../../components/ui/charts/ChartCardFrame';
import ChartFrame, { ChartSeriesLine } from '../../components/ui/charts/ChartFrame';
import { buildBalancedChartTicks } from '../../components/ui/chartMetricConfig';
import { appIcons } from '../../components/ui/appIcons';
import { ADMIN_PLAN_SIMULATION_MODES } from '../../lib/admin/adminTestingOverrides';
import { formatDateRangeDisplay } from '../../lib/utils/dateRange';
import {
  useAdminClaims,
  useAdminClaimsStatus,
  useAdminPlanSimulationMode,
  useRefreshAdminClaimsAction,
  useSetAdminPlanSimulationModeAction,
} from '../../stores/authStore.selectors';
import { useSetActiveTabAction } from '../../stores/uiStore.selectors';
import {
  adminGetAuditLogs,
  adminGetJobRuns,
  adminGetOverview,
  adminPreviewAutoBackfill,
  adminRunAutoBackfill,
} from './adminApi';
import styles from './AdminScreen.module.css';

const DEFAULT_CHART_RANGE = '7';
const CUSTOM_CHART_RANGE = 'custom';
const MAX_CUSTOM_PLACEHOLDER_DAYS = 31;

const EMPTY_ADMIN_DATA = {
  overview: null,
  auditLogs: [],
  jobRuns: [],
  error: '',
};

const ADMIN_SESSION_AUTO_REFRESH_KEY = 'fitmacros.admin.sessionAutoRefreshed.v2';
const ADMIN_SESSION_CACHE_KEY = 'fitmacros.admin.sessionCache.v2';

const ADMIN_CHART_COLORS = {
  totalUsers: 'var(--admin-total-users-color, #38BDF8)',
  premiumUsers: 'var(--premium)',
  freeUsers: 'var(--type-color-page-description)',
  activeUsers: 'var(--accent)',
};

const USER_TREND_SERIES = [
  { key: 'totalUsers', label: 'Total', color: ADMIN_CHART_COLORS.totalUsers },
  { key: 'premiumUsers', label: 'Premium', color: ADMIN_CHART_COLORS.premiumUsers },
  { key: 'freeUsers', label: 'Free', color: ADMIN_CHART_COLORS.freeUsers },
  { key: 'activeUsers', label: 'Active', color: ADMIN_CHART_COLORS.activeUsers },
];

function canUseSessionStorage() {
  return typeof window !== 'undefined' && typeof window.sessionStorage !== 'undefined';
}

function readStoredAdminData() {
  if (!canUseSessionStorage()) {
    return EMPTY_ADMIN_DATA;
  }

  try {
    const parsed = JSON.parse(window.sessionStorage.getItem(ADMIN_SESSION_CACHE_KEY) || 'null');
    if (!parsed || typeof parsed !== 'object') {
      return EMPTY_ADMIN_DATA;
    }

    return {
      overview: parsed.overview || null,
      auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : [],
      jobRuns: Array.isArray(parsed.jobRuns) ? parsed.jobRuns : [],
      error: String(parsed.error || ''),
    };
  } catch {
    return EMPTY_ADMIN_DATA;
  }
}

function writeStoredAdminData(data) {
  if (!canUseSessionStorage()) {
    return;
  }

  try {
    window.sessionStorage.setItem(ADMIN_SESSION_CACHE_KEY, JSON.stringify(data || EMPTY_ADMIN_DATA));
  } catch {
    // Session cache is an optional convenience only.
  }
}

function hasAutoRefreshedThisSession() {
  if (!canUseSessionStorage()) {
    return false;
  }

  return window.sessionStorage.getItem(ADMIN_SESSION_AUTO_REFRESH_KEY) === 'true';
}

function markAutoRefreshedThisSession() {
  if (!canUseSessionStorage()) {
    return;
  }

  try {
    window.sessionStorage.setItem(ADMIN_SESSION_AUTO_REFRESH_KEY, 'true');
  } catch {
    // Session flag is an optional convenience only.
  }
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

function formatMinuteValue(value) {
  return formatNumber(value, { maximumFractionDigits: 1 });
}

function formatIsoDateForDisplay(value) {
  const formatted = formatDateRangeDisplay(value);
  return formatted || String(value || '');
}

function formatRangeLabel(startDate, endDate) {
  if (!startDate || !endDate) {
    return 'Custom range';
  }

  if (startDate === endDate) {
    return formatIsoDateForDisplay(startDate);
  }

  return `${formatIsoDateForDisplay(startDate)} — ${formatIsoDateForDisplay(endDate)}`;
}

function formatShortDate(date) {
  return formatIsoDateForDisplay(formatIsoDayKey(date));
}

function parseDateInput(value) {
  const rawValue = String(value || '').trim();
  if (!rawValue) return null;
  const date = new Date(`${rawValue}T12:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatIsoDayKey(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    return '';
  }

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getDefaultChartDateRange() {
  const endDate = new Date();
  const startDate = new Date(endDate);
  startDate.setDate(endDate.getDate() - 6);

  return {
    startDate: formatIsoDayKey(startDate),
    endDate: formatIsoDayKey(endDate),
  };
}

function getInclusiveDayCount(startDate, endDate) {
  if (!startDate || !endDate) return 0;
  const msPerDay = 24 * 60 * 60 * 1000;
  const diff = Math.round((endDate.getTime() - startDate.getTime()) / msPerDay);
  return Math.max(1, diff + 1);
}

function buildEmptyTrendPoints(rangeKey, customRange) {
  const today = new Date();
  const startDate = parseDateInput(customRange?.startDate);
  const endDate = parseDateInput(customRange?.endDate);
  const customDayCount = getInclusiveDayCount(startDate, endDate);
  const pointCount = rangeKey === CUSTOM_CHART_RANGE && customDayCount
    ? Math.min(customDayCount, MAX_CUSTOM_PLACEHOLDER_DAYS)
    : 7;
  const lastDate = rangeKey === CUSTOM_CHART_RANGE && endDate ? endDate : today;

  return Array.from({ length: pointCount }, (_, index) => {
    const date = new Date(lastDate);
    date.setDate(lastDate.getDate() - (pointCount - 1 - index));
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
  const label = point?.label || point?.date || point?.day || point?.dayKey || fallbackPoint?.label || `Point ${index + 1}`;
  return /^\d{4}-\d{2}-\d{2}$/.test(String(label || '')) ? formatIsoDateForDisplay(label) : String(label || '');
}

function getTrendValue(point, fallbackValue) {
  const value = Number(point?.value ?? point?.count ?? fallbackValue ?? 0);
  return Number.isFinite(value) ? value : 0;
}

function normalizeTrendPoints(overview, rangeKey, customRange) {
  const metricTrends = overview?.metrics?.trends || {};
  const fallbackPoints = buildEmptyTrendPoints(rangeKey, customRange);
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
      totalUsers: getTrendValue(totalUsers, fallback.totalUsers),
      premiumUsers: getTrendValue(premiumUsers, fallback.premiumUsers),
      freeUsers: getTrendValue(freeUsers, fallback.freeUsers),
      activeUsers: getTrendValue(activeUsers, fallback.activeUsers),
    };
  });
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

function getOnlineLabel(isOnline) {
  return isOnline ? 'Online' : 'Offline';
}

function getClientPaddleConfigured() {
  const env = import.meta.env || {};
  return Boolean(
    String(env.VITE_PADDLE_CLIENT_TOKEN || '').trim() &&
    String(env.VITE_PADDLE_PREMIUM_MONTHLY_PRICE_ID || '').trim() &&
    String(env.VITE_PADDLE_PREMIUM_ANNUAL_PRICE_ID || '').trim()
  );
}

function getSystemHealthItems({ browserOnline, overview, adminClaimsStatus, adminError }) {
  const system = overview?.system || {};
  const firebaseOnline = adminClaimsStatus === 'loaded' && !adminError;
  const paddleOnline = system.paddleBilling === 'enabled' || getClientPaddleConfigured();
  const adminApiOnline = Boolean(overview && !adminError);

  return [
    { key: 'internet', icon: Wifi, label: 'Internet', value: getOnlineLabel(browserOnline), online: browserOnline },
    { key: 'firebase', icon: Cloud, label: 'Firebase', value: getOnlineLabel(firebaseOnline), online: firebaseOnline },
    { key: 'paddle', icon: CreditCard, label: 'Paddle', value: getOnlineLabel(paddleOnline), online: paddleOnline },
    { key: 'admin-api', icon: Server, label: 'Admin API', value: getOnlineLabel(adminApiOnline), online: adminApiOnline },
  ];
}

function RefreshIconButton({ refreshing, onClick, title = 'Refresh' }) {
  return (
    <IconButton
      icon={RefreshCcw}
      onClick={onClick}
      title={title}
      aria-label={title}
      size={17}
      strokeWidth={2.2}
      noPressEffect
      variant="plain"
      className={`${styles.refreshButton} ${refreshing ? styles.refreshButtonLoading : ''}`}
      disabled={refreshing}
    />
  );
}

function PlanSimulator({ value, onChange }) {
  const options = [
    { value: ADMIN_PLAN_SIMULATION_MODES.ACTUAL, label: 'Actual' },
    { value: ADMIN_PLAN_SIMULATION_MODES.FREE, label: 'Free' },
    { value: ADMIN_PLAN_SIMULATION_MODES.PREMIUM, label: 'Premium' },
  ];

  return (
    <div className={styles.planSimulator} role="group" aria-label="Plan simulator">
      {options.map((option) => {
        const selected = value === option.value;

        return (
          <Button
            key={option.value}
            type="button"
            variant={selected ? 'primary' : 'secondary'}
            size="compact"
            fullWidth
            className={styles.planButton}
            aria-pressed={selected}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </Button>
        );
      })}
    </div>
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

function ChartLegend() {
  return (
    <div className={styles.chartLegend} aria-label="User trends legend">
      {USER_TREND_SERIES.map((item) => (
        <span key={item.key} className={styles.legendItem}>
          <span className={styles.legendDot} style={{ '--admin-chart-series-color': item.color }} />
          {item.label}
        </span>
      ))}
    </div>
  );
}

function buildLatestLabelOffsets(data = [], chartMax = 1) {
  const latestPoint = data[data.length - 1] || {};
  const minValueGap = Math.max(1, chartMax * 0.08);
  const closeGroups = [];

  USER_TREND_SERIES
    .map((item) => ({
      key: item.key,
      value: Number(latestPoint[item.key] || 0),
    }))
    .sort((a, b) => b.value - a.value)
    .forEach((item) => {
      const group = closeGroups.find((candidate) => Math.abs(candidate.anchor - item.value) <= minValueGap);
      if (group) {
        group.items.push(item);
        return;
      }

      closeGroups.push({ anchor: item.value, items: [item] });
    });

  return closeGroups.reduce((offsets, group) => {
    if (group.items.length === 1) {
      offsets[group.items[0].key] = 0;
      return offsets;
    }

    const center = (group.items.length - 1) / 2;
    group.items.forEach((item, index) => {
      offsets[item.key] = (index - center) * 12;
    });

    return offsets;
  }, {});
}

function renderLatestPointLabel(color, dataLength, seriesKey, labelOffsets = {}) {
  return function LatestPointLabel({ x, y, value, index }) {
    if (index !== dataLength - 1) {
      return null;
    }

    const offset = Number(labelOffsets[seriesKey] || 0);
    const labelY = y + 3 + offset;
    const labelX = x + 10;

    return (
      <g className={styles.latestValueMarker}>
        {offset ? (
          <line
            x1={x + 2}
            y1={y}
            x2={labelX - 2}
            y2={labelY - 3}
            stroke={color}
            className={styles.latestValueLeader}
          />
        ) : null}
        <text
          x={labelX}
          y={labelY}
          textAnchor="start"
          fill={color}
          className={styles.latestValueLabel}
        >
          {formatNumber(value)}
        </text>
      </g>
    );
  };
}

function buildAdminMetricsRequest(rangeKey, customRange = {}, options = {}) {
  const request = {
    range: rangeKey === CUSTOM_CHART_RANGE ? CUSTOM_CHART_RANGE : DEFAULT_CHART_RANGE,
    forceRefresh: Boolean(options.forceRefresh),
  };

  if (rangeKey === CUSTOM_CHART_RANGE && customRange.startDate && customRange.endDate) {
    request.startDate = customRange.startDate;
    request.endDate = customRange.endDate;
  }

  return request;
}

function mergeOverviewPayload(currentOverview, nextOverview, mode = 'all') {
  if (!nextOverview) {
    return currentOverview || null;
  }

  if (mode === 'all' || !currentOverview) {
    return nextOverview;
  }

  const currentMetrics = currentOverview.metrics || {};
  const nextMetrics = nextOverview.metrics || {};
  const currentSummary = currentMetrics.summary || {};
  const nextSummary = nextMetrics.summary || {};

  if (mode === 'chart') {
    return {
      ...currentOverview,
      ...nextOverview,
      metrics: {
        ...currentMetrics,
        ...nextMetrics,
        summary: {
          ...nextSummary,
          totalUsers: currentSummary.totalUsers ?? nextSummary.totalUsers,
          premiumUsers: currentSummary.premiumUsers ?? nextSummary.premiumUsers,
          freeUsers: currentSummary.freeUsers ?? nextSummary.freeUsers,
          conversionRate: currentSummary.conversionRate ?? nextSummary.conversionRate,
        },
      },
    };
  }

  if (mode === 'overview') {
    return {
      ...currentOverview,
      ...nextOverview,
      metrics: {
        ...nextMetrics,
        trends: currentMetrics.trends || nextMetrics.trends,
        range: currentMetrics.range || nextMetrics.range,
        summary: {
          ...currentSummary,
          ...nextSummary,
        },
      },
    };
  }

  return nextOverview;
}

function AdminAccessMessage({ title, description, status = 'neutral' }) {
  const setActiveTab = useSetActiveTabAction();
  const refreshAdminClaims = useRefreshAdminClaimsAction();
  const [refreshing, setRefreshing] = useState(false);

  async function handleRefreshClaims() {
    setRefreshing(true);
    try {
      await refreshAdminClaims();
    } finally {
      setRefreshing(false);
    }
  }

  return (
    <main className={styles.screen} aria-label="Admin">
      <section className={`${styles.accessCard} ${status === 'denied' ? styles.accessDenied : ''}`}>
        <div className={styles.accessIcon} aria-hidden="true">
          <ShieldCheck size={18} strokeWidth={2.35} />
        </div>
        <div className={styles.accessCopy}>
          <p className={styles.eyebrow}>Admin</p>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
        <div className={styles.accessActions}>
          <Button type="button" variant="secondary" size="compact" onClick={() => setActiveTab('dashboard')}>
            Back to Today
          </Button>
          <Button type="button" variant="primary" size="compact" onClick={handleRefreshClaims} disabled={refreshing}>
            Refresh access
          </Button>
        </div>
      </section>
    </main>
  );
}

export default function AdminScreen() {
  const adminClaims = useAdminClaims();
  const adminClaimsStatus = useAdminClaimsStatus();
  const adminPlanSimulationMode = useAdminPlanSimulationMode();
  const setAdminPlanSimulationMode = useSetAdminPlanSimulationModeAction();
  const [adminData, setAdminData] = useState(() => readStoredAdminData());
  const [browserOnline, setBrowserOnline] = useState(() => (
    typeof navigator === 'undefined' ? true : navigator.onLine !== false
  ));
  const [overviewExpanded, setOverviewExpanded] = useState(true);
  const [jobsExpanded, setJobsExpanded] = useState(true);
  const [chartRange, setChartRange] = useState(DEFAULT_CHART_RANGE);
  const [customRange, setCustomRange] = useState(() => getDefaultChartDateRange());
  const [customRangeOpen, setCustomRangeOpen] = useState(false);
  const [customRangeAnchorRect, setCustomRangeAnchorRect] = useState(null);
  const [overviewRefreshing, setOverviewRefreshing] = useState(false);
  const [chartRefreshing, setChartRefreshing] = useState(false);
  const [jobsRefreshing, setJobsRefreshing] = useState(false);
  const [jobActionRunning, setJobActionRunning] = useState('');

  const updateAdminData = useCallback((updater) => {
    setAdminData((current) => {
      const next = typeof updater === 'function' ? updater(current) : { ...current, ...updater };
      writeStoredAdminData(next);
      return next;
    });
  }, []);

  const refreshOverviewData = useCallback(async (options = {}) => {
    const overviewResult = await adminGetOverview(buildAdminMetricsRequest(
      options.rangeKey || DEFAULT_CHART_RANGE,
      options.customRange || { startDate: '', endDate: '' },
      { forceRefresh: options.forceRefresh }
    ));

    updateAdminData((current) => ({
      ...current,
      overview: overviewResult.ok
        ? mergeOverviewPayload(current.overview, overviewResult.payload, options.mergeMode || 'all')
        : current.overview,
      error: overviewResult.ok ? '' : overviewResult.error || 'Unable to load admin overview.',
    }));
  }, [updateAdminData]);

  const refreshBackfillData = useCallback(async () => {
    const [auditLogsResult, jobRunsResult] = await Promise.all([
      adminGetAuditLogs(12),
      adminGetJobRuns(8),
    ]);

    updateAdminData((current) => ({
      ...current,
      auditLogs: auditLogsResult.ok ? auditLogsResult.payload?.logs || [] : current.auditLogs,
      jobRuns: jobRunsResult.ok ? jobRunsResult.payload?.jobs || [] : current.jobRuns,
    }));
  }, [updateAdminData]);

  const refreshAdminSessionData = useCallback(async () => {
    await Promise.all([
      refreshOverviewData({ forceRefresh: true, mergeMode: 'all' }),
      refreshBackfillData(),
    ]);
  }, [refreshBackfillData, refreshOverviewData]);

  useEffect(() => {
    function syncOnlineState() {
      setBrowserOnline(typeof navigator === 'undefined' ? true : navigator.onLine !== false);
    }

    window.addEventListener('online', syncOnlineState);
    window.addEventListener('offline', syncOnlineState);
    return () => {
      window.removeEventListener('online', syncOnlineState);
      window.removeEventListener('offline', syncOnlineState);
    };
  }, []);

  useEffect(() => {
    if (adminClaimsStatus !== 'loaded' || !adminClaims?.admin) {
      return;
    }

    if (hasAutoRefreshedThisSession()) {
      return;
    }

    markAutoRefreshedThisSession();
    refreshAdminSessionData();
  }, [adminClaims?.admin, adminClaimsStatus, refreshAdminSessionData]);

  async function handleOverviewRefresh() {
    setOverviewRefreshing(true);
    try {
      await refreshOverviewData({ forceRefresh: true, mergeMode: 'overview' });
    } finally {
      setOverviewRefreshing(false);
    }
  }

  async function handleBackfillRefresh() {
    setJobsRefreshing(true);
    try {
      await Promise.all([
        refreshBackfillData(),
        refreshOverviewData({ forceRefresh: true, mergeMode: 'overview' }),
      ]);
    } finally {
      setJobsRefreshing(false);
    }
  }

  function mergeAutoBackfillResult(result) {
    if (!result?.ok) {
      updateAdminData((current) => ({
        ...current,
        error: result?.error || 'Unable to update auto-backfill job.',
      }));
      return;
    }

    const autoBackfill = result.payload?.autoBackfill || null;
    if (!autoBackfill) {
      return;
    }

    updateAdminData((current) => ({
      ...current,
      overview: {
        ...(current.overview || {}),
        jobs: {
          ...(current.overview?.jobs || {}),
          autoBackfill,
        },
      },
      error: '',
    }));
  }

  async function handleDryRunBackfill() {
    setJobActionRunning('dry_run');
    try {
      mergeAutoBackfillResult(await adminPreviewAutoBackfill());
      await refreshBackfillData();
    } finally {
      setJobActionRunning('');
    }
  }

  async function handleRunBackfill() {
    setJobActionRunning('execute');
    try {
      mergeAutoBackfillResult(await adminRunAutoBackfill());
      await refreshBackfillData();
    } finally {
      setJobActionRunning('');
    }
  }

  async function handleChartRefresh() {
    const defaultRange = getDefaultChartDateRange();

    setChartRange(DEFAULT_CHART_RANGE);
    setCustomRange(defaultRange);
    setChartRefreshing(true);
    try {
      await refreshOverviewData({ rangeKey: DEFAULT_CHART_RANGE, customRange: defaultRange, forceRefresh: true, mergeMode: 'chart' });
    } finally {
      setChartRefreshing(false);
    }
  }

  function handleCustomRangeClick(event) {
    setCustomRangeAnchorRect(event.currentTarget?.getBoundingClientRect?.() || null);
    setCustomRangeOpen(true);
  }

  function handleApplyCustomRange(range) {
    setCustomRange(range);
    setChartRange(CUSTOM_CHART_RANGE);
    refreshOverviewData({ rangeKey: CUSTOM_CHART_RANGE, customRange: range, forceRefresh: true, mergeMode: 'chart' });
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

  const overview = adminData.overview;
  const summary = overview?.metrics?.summary || {};
  const systemHealthItems = getSystemHealthItems({
    browserOnline,
    overview,
    adminClaimsStatus,
    adminError: adminData.error,
  });
  const chartData = normalizeTrendPoints(overview, chartRange, customRange);
  const chartTicks = getChartTicks(chartData);
  const chartMax = chartTicks[chartTicks.length - 1] || 1;
  const latestLabelOffsets = buildLatestLabelOffsets(chartData, chartMax);
  const xAxisTicks = chartData.length > 1
    ? [chartData[0].label, chartData[chartData.length - 1].label]
    : chartData.map((point) => point.label);
  const chartRangeLabel = chartRange === CUSTOM_CHART_RANGE && customRange.startDate && customRange.endDate
    ? formatRangeLabel(customRange.startDate, customRange.endDate)
    : 'Last 7 days';
  const selectedCalendarRange = chartRange === CUSTOM_CHART_RANGE ? customRange : getDefaultChartDateRange();
  const jobSummary = overview?.jobs?.autoBackfill || {};

  const userMetricItems = [
    { key: 'total-users', icon: Users, label: 'Total Users', value: formatNumber(summary.totalUsers) },
    { key: 'total-premium', icon: Crown, label: 'Total Premium', value: formatNumber(summary.premiumUsers) },
    { key: 'total-free', icon: UserRound, label: 'Total Free', value: formatNumber(summary.freeUsers) },
    { key: 'conversion-rate', icon: Percent, label: 'Conversion Rate', value: formatPercent(summary.conversionRate) },
  ];

  const chartFooterItems = [
    {
      key: 'avg-time-spent',
      label: 'Avg Time Spent',
      value: formatMinuteValue(summary.averageSessionMinutes ?? summary.averageTimeSpentMinutes),
      unit: 'm',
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
    { key: 'backfill-preview', label: 'Backfill Preview', value: jobSummary.previewStatus || 'Ready for dry run' },
    { key: 'users-needed', label: 'Users Needing Backfill', value: formatNumber(jobSummary.usersNeedingBackfill) },
    { key: 'entries-needed', label: 'Missing Entries Estimate', value: formatNumber(jobSummary.missingEntries) },
    { key: 'running-lock', label: 'Running Job Lock', value: jobSummary.running ? 'Running' : 'Not running' },
    { key: 'job-records', label: 'Job Records Loaded', value: formatNumber(adminData.jobRuns.length) },
    { key: 'last-job', label: 'Last Job', value: jobSummary.summary || adminData.jobRuns[0]?.summary || 'None yet' },
  ];

  const jobControlsDisabled = jobsRefreshing || Boolean(jobActionRunning) || Boolean(jobSummary.running);

  return (
    <main className={styles.screen} aria-label="Admin">
      <LogSectionCard
        icon={appIcons.templates.overview}
        iconColor="var(--accent)"
        title="Overview"
        expanded={overviewExpanded}
        onToggle={() => setOverviewExpanded((current) => !current)}
        headerActions={[{
          key: 'refresh-overview',
          icon: RefreshCcw,
          title: 'Refresh overview',
          onClick: handleOverviewRefresh,
          disabled: overviewRefreshing,
          className: overviewRefreshing ? styles.refreshButtonLoading : '',
        }]}
        className={styles.overviewSection}
        bodyClassName={styles.overviewBody}
      >
        <section className={styles.overviewSubsection} aria-labelledby="admin-system-health-title">
          <h2 id="admin-system-health-title" className={styles.subsectionTitle}>System Health</h2>
          <div className={styles.miniCardGrid}>
            {systemHealthItems.map((item) => (
              <MiniStatCard
                key={item.key}
                icon={item.icon}
                label={item.label}
                value={item.value}
                className={item.online ? styles.healthOnline : styles.healthOffline}
              />
            ))}
          </div>
        </section>

        <section className={styles.overviewSubsection} aria-labelledby="admin-user-metrics-title">
          <h2 id="admin-user-metrics-title" className={styles.subsectionTitle}>User Metrics</h2>
          <div className={styles.miniCardGrid}>
            {userMetricItems.map((item) => (
              <MiniStatCard key={item.key} icon={item.icon} label={item.label} value={item.value} />
            ))}
          </div>
        </section>

        <section className={styles.overviewSubsection} aria-labelledby="admin-plan-simulator-title">
          <h2 id="admin-plan-simulator-title" className={styles.subsectionTitle}>Plan Simulator</h2>
          <PlanSimulator value={adminPlanSimulationMode} onChange={setAdminPlanSimulationMode} />
        </section>
      </LogSectionCard>

      <CustomRangeModal
        open={customRangeOpen}
        range={selectedCalendarRange}
        anchorRect={customRangeAnchorRect}
        onApply={handleApplyCustomRange}
        onClose={() => setCustomRangeOpen(false)}
        ariaLabel="Choose custom user trend range"
        startDateId="admin-trends-custom-start-date"
        endDateId="admin-trends-custom-end-date"
      />

      <ChartCardFrame
        title="Users Trends"
        description={chartRangeLabel}
        footerItems={chartFooterItems}
        className={styles.chartCard}
        actions={(
          <div className={styles.chartActions}>
            <RefreshIconButton refreshing={chartRefreshing} onClick={handleChartRefresh} title="Refresh user trends" />
            <IconButton
              icon={CalendarDays}
              onClick={handleCustomRangeClick}
              title="Choose custom range"
              aria-label="Choose custom range"
              size={17}
              strokeWidth={2.2}
              noPressEffect
              variant="plain"
              className={styles.chartRangeButton}
            />
          </div>
        )}
      >
        <ChartLegend />
        <ChartFrame
          animationKey={`${chartRange}-${customRange.startDate}-${customRange.endDate}`}
          data={chartData}
          ticks={chartTicks}
          domain={[0, chartMax]}
          tooltip={<AdminUsersTooltip />}
          height={184}
          xAxisInterval={0}
          xAxisTicks={xAxisTicks}
          xAxisMinTickGap={0}
          xAxisTickMargin={6}
        >
          {USER_TREND_SERIES.map((item) => (
            <ChartSeriesLine
              key={item.key}
              dataKey={item.key}
              color={item.color}
              label={renderLatestPointLabel(item.color, chartData.length, item.key, latestLabelOffsets)}
            />
          ))}
        </ChartFrame>
      </ChartCardFrame>

      <LogSectionCard
        icon={BriefcaseBusiness}
        iconColor="var(--accent)"
        title="Auto-backfill Job"
        expanded={jobsExpanded}
        onToggle={() => setJobsExpanded((current) => !current)}
        headerActions={[{
          key: 'refresh-backfill',
          icon: RefreshCcw,
          title: 'Refresh auto-backfill job',
          onClick: handleBackfillRefresh,
          disabled: jobsRefreshing,
          className: jobsRefreshing ? styles.refreshButtonLoading : '',
        }]}
        className={styles.jobSection}
        bodyClassName={styles.jobBody}
      >
        <div className={styles.jobGrid}>
          {jobStats.map((stat) => (
            <SummaryFieldCard key={stat.key} label={stat.label} value={stat.value} />
          ))}
        </div>
        <div className={styles.jobActionGroup}>
          <div className={styles.jobActionsInBody}>
            <Button type="button" variant="secondary" size="compact" onClick={handleDryRunBackfill} disabled={jobControlsDisabled}>
              {jobActionRunning === 'dry_run' ? 'Checking…' : 'Dry Run'}
            </Button>
            <Button type="button" variant="primary" size="compact" onClick={handleRunBackfill} disabled={jobControlsDisabled}>
              {jobActionRunning === 'execute' ? 'Running…' : 'Run Job'}
            </Button>
          </div>
          <p className={styles.jobHelper}>Dry Run previews missing entries. Run Job creates them.</p>
        </div>
      </LogSectionCard>
    </main>
  );
}
