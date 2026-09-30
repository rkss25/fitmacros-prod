import { useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import Button from '../../components/ui/Button';
import IconButton from '../../components/ui/IconButton';
import Spinner from '../../components/ui/Spinner';
import LogSectionCard from '../../components/ui/LogSectionCard';
import MiniStatCard from '../../components/ui/MiniStatCard';
import { SummaryFieldCard } from '../../components/ui/SummaryFieldSection';
import { SelectEntryControl, SharedFieldBlock } from '../../components/ui/SharedFormControls';
import CustomRangeModal from '../../components/ui/CustomRangeModal';
import OnboardingFlowScreen from '../profile/OnboardingFlowScreen';
import { ADMIN_ONBOARDING_SIMULATION_MODES } from '../profile/onboarding/adminOnboardingSimulation';
import { readClientEnvironment } from '../../runtime/config/clientEnvironment';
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
import { useShowFeedbackToastAction } from '../../stores/uiStore.selectors';
import { useProtectedNavigation } from '../../navigation/protected/ProtectedNavigationContext';
import {
  adminGetDailyUserMovement,
  adminGetServerJobsOverview,
  adminGetJobRuns,
  adminGetOverviewSummary,
  adminRebuildMetricsAggregates,
  adminPreviewServerJob,
  adminRunServerJob,
} from './adminApi';
import styles from './AdminScreen.module.css';

const DEFAULT_CHART_RANGE = '7';
const CUSTOM_CHART_RANGE = 'custom';
const MAX_CUSTOM_PLACEHOLDER_DAYS = 31;

const EMPTY_ADMIN_DATA = {
  overview: null,
  auditLogs: [],
  jobRuns: [],
  jobRunsByType: {},
  jobRunsFetchedAtByType: {},
  refreshedAt: {
    overview: '',
    chart: '',
    autoBackfill: '',
    serverJobs: '',
  },
  error: '',
};

const ADMIN_SESSION_AUTO_REFRESH_KEY = 'fitmacros.admin.sessionAutoRefreshed.v5';
const ADMIN_SESSION_CACHE_KEY = 'fitmacros.admin.sessionCache.v5';

const ADMIN_CHART_COLORS = {
  newUsers: 'var(--accent)',
  newFreeUsers: 'var(--type-color-page-description)',
  premiumStarts: 'var(--premium)',
  premiumEnds: 'var(--danger)',
};

const USER_TREND_SERIES = [
  { key: 'newUsers', label: 'New Users', color: ADMIN_CHART_COLORS.newUsers },
  { key: 'newFreeUsers', label: 'New Free', color: ADMIN_CHART_COLORS.newFreeUsers },
  { key: 'premiumStarts', label: 'Premium Starts', color: ADMIN_CHART_COLORS.premiumStarts },
  { key: 'premiumEnds', label: 'Premium Ends', color: ADMIN_CHART_COLORS.premiumEnds },
];

const SERVER_JOB_OPTIONS = [
  { key: 'autoBackfill', label: 'Auto-log Backfill', type: 'auto_backfill', logLimit: 48 },
  { key: 'premiumBillingReconciliation', label: 'Premium Billing Reconciliation', type: 'premium_billing_reconciliation', logLimit: 10 },
  { key: 'templateAccessReconciliation', label: 'Template Access Reconciliation', type: 'template_access_reconciliation', logLimit: 10 },
];

const ONBOARDING_SIMULATOR_OPTIONS = [
  { value: ADMIN_ONBOARDING_SIMULATION_MODES.SAVE, label: 'Save' },
  { value: ADMIN_ONBOARDING_SIMULATION_MODES.PREVIEW, label: "Don't Save" },
];

function getServerJobType(jobKeyOrType) {
  const selectedOption = SERVER_JOB_OPTIONS.find((item) => item.key === jobKeyOrType || item.type === jobKeyOrType);
  return selectedOption?.type || SERVER_JOB_OPTIONS[0].type;
}

function normalizeJobRunsByType(source = {}, legacyJobRuns = []) {
  const normalized = {};

  if (source && typeof source === 'object') {
    Object.entries(source).forEach(([type, runs]) => {
      if (Array.isArray(runs)) {
        normalized[getServerJobType(type)] = runs;
      }
    });
  }

  if (Object.keys(normalized).length === 0 && Array.isArray(legacyJobRuns) && legacyJobRuns.length > 0) {
    legacyJobRuns.forEach((job) => {
      const type = getServerJobType(job?.type);
      if (!Array.isArray(normalized[type])) {
        normalized[type] = [];
      }
      normalized[type].push(job);
    });
  }

  return normalized;
}

function normalizeJobRunsFetchedAtByType(source = {}, jobRunsByType = {}) {
  const normalized = {};

  if (source && typeof source === 'object') {
    Object.entries(source).forEach(([type, value]) => {
      const timestamp = String(value || '').trim();
      if (timestamp) {
        normalized[getServerJobType(type)] = timestamp;
      }
    });
  }

  Object.entries(jobRunsByType || {}).forEach(([type, runs]) => {
    if (Array.isArray(runs) && !normalized[type]) {
      normalized[type] = new Date(0).toISOString();
    }
  });

  return normalized;
}

function getCachedJobRunsForType(adminData = {}, type = SERVER_JOB_OPTIONS[0].type) {
  const runs = adminData.jobRunsByType?.[type];
  if (Array.isArray(runs)) {
    return runs;
  }

  return Array.isArray(adminData.jobRuns)
    ? adminData.jobRuns.filter((job) => getServerJobType(job?.type) === type)
    : [];
}

function hasFetchedJobRunsForType(adminData = {}, type = SERVER_JOB_OPTIONS[0].type) {
  return Boolean(adminData.jobRunsFetchedAtByType?.[type]);
}

function mergeJobRunsCache(adminData = {}, type = SERVER_JOB_OPTIONS[0].type, jobs = [], fetchedAt = new Date().toISOString()) {
  return {
    ...adminData,
    jobRuns: jobs,
    jobRunsByType: {
      ...(adminData.jobRunsByType || {}),
      [type]: jobs,
    },
    jobRunsFetchedAtByType: {
      ...(adminData.jobRunsFetchedAtByType || {}),
      [type]: fetchedAt,
    },
  };
}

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

    const legacyJobRuns = Array.isArray(parsed.jobRuns) ? parsed.jobRuns : [];
    const storedJobRunsByType = parsed.jobRunsByType && typeof parsed.jobRunsByType === 'object'
      ? parsed.jobRunsByType
      : {};
    const jobRunsByType = normalizeJobRunsByType(storedJobRunsByType, legacyJobRuns);

    return {
      overview: parsed.overview || null,
      auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : [],
      jobRuns: legacyJobRuns,
      jobRunsByType,
      jobRunsFetchedAtByType: normalizeJobRunsFetchedAtByType(parsed.jobRunsFetchedAtByType, jobRunsByType),
      refreshedAt: {
        overview: String(parsed.refreshedAt?.overview || ''),
        chart: String(parsed.refreshedAt?.chart || ''),
        autoBackfill: String(parsed.refreshedAt?.autoBackfill || ''),
        serverJobs: String(parsed.refreshedAt?.serverJobs || ''),
      },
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

function formatDateTimeForDisplay(value) {
  const rawValue = String(value || '').trim();
  if (!rawValue) return '—';
  const date = new Date(rawValue);
  if (Number.isNaN(date.getTime())) return rawValue;

  const monthLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const day = String(date.getDate()).padStart(2, '0');
  const month = monthLabels[date.getMonth()] || 'Jan';
  const year = date.getFullYear();
  const hours24 = date.getHours();
  const hour12 = hours24 % 12 || 12;
  const hour = String(hour12).padStart(2, '0');
  const minute = String(date.getMinutes()).padStart(2, '0');
  const period = hours24 >= 12 ? 'PM' : 'AM';

  return `${day}-${month}-${year} ${hour}:${minute} ${period}`;
}

const REFRESH_MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatRefreshTimestamp(value) {
  const rawValue = String(value || '').trim();
  if (!rawValue) return '—';
  const date = new Date(rawValue);
  if (Number.isNaN(date.getTime())) return '—';

  const day = String(date.getDate()).padStart(2, '0');
  const month = REFRESH_MONTH_LABELS[date.getMonth()] || 'Jan';
  const year = date.getFullYear();
  const hours = date.getHours();
  const hour12 = hours % 12 || 12;
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const suffix = hours >= 12 ? 'PM' : 'AM';

  return `${day}-${month}-${year} ${String(hour12).padStart(2, '0')}:${minutes} ${suffix}`;
}

function getSectionRefreshPatch(sectionKey) {
  return {
    refreshedAt: {
      [sectionKey]: new Date().toISOString(),
    },
  };
}

function mergeRefreshState(current = {}, patch = {}) {
  return {
    overview: String(current.overview || ''),
    chart: String(current.chart || ''),
    autoBackfill: String(current.autoBackfill || ''),
    serverJobs: String(current.serverJobs || ''),
    ...(patch || {}),
  };
}

function getJobRunMetric(job, key) {
  const value = Number(job?.resultSummary?.[key] ?? 0);
  return Number.isFinite(value) ? value : 0;
}

function getJobRunMetricAny(job, keys = []) {
  const match = keys.find((key) => Number.isFinite(Number(job?.resultSummary?.[key])));
  return match ? getJobRunMetric(job, match) : 0;
}

function getSelectedServerJobOption(jobKey) {
  return SERVER_JOB_OPTIONS.find((item) => item.key === jobKey) || SERVER_JOB_OPTIONS[0];
}

function escapeCsvValue(value) {
  const text = String(value ?? '');
  return text.includes(',') || text.includes('\n') || text.includes('"')
    ? `"${text.replace(/"/g, '""')}"`
    : text;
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
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    return '';
  }

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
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
    const dayKey = formatIsoDayKey(date);

    return {
      dayKey,
      label: formatShortDate(date),
      tooltipLabel: formatIsoDateForDisplay(dayKey),
      newUsers: 0,
      newFreeUsers: 0,
      premiumStarts: 0,
      premiumEnds: 0,
    };
  });
}

function getPointDayKey(point, fallbackPoint) {
  const dayKey = String(point?.dayKey || point?.date || point?.day || fallbackPoint?.dayKey || '').trim();
  return /^\d{4}-\d{2}-\d{2}$/.test(dayKey) ? dayKey : '';
}

function buildAdminAxisTicks(data = []) {
  const dayKeys = data
    .map((point) => String(point?.dayKey || '').trim())
    .filter(Boolean);
  const uniqueDayKeys = [...new Set(dayKeys)];
  const totalDays = uniqueDayKeys.length;

  if (totalDays <= 7) {
    return uniqueDayKeys;
  }

  return Array.from({ length: 7 }, (_, index) => {
    const dayIndex = Math.round((index * (totalDays - 1)) / 6);
    return uniqueDayKeys[dayIndex];
  }).filter(Boolean);
}

function formatAdminAxisTick(value) {
  const parsedDate = parseDateInput(value);
  return parsedDate ? formatShortDate(parsedDate) : String(value || '');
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
  const newUsersPoints = metricTrends?.newUsers?.[rangeKey] || metricTrends?.newUsers || [];
  const newFreeUsersPoints = metricTrends?.newFreeUsers?.[rangeKey] || metricTrends?.newFreeUsers || [];
  const premiumStartsPoints = metricTrends?.premiumStarts?.[rangeKey] || metricTrends?.premiumStarts || [];
  const premiumEndsPoints = metricTrends?.premiumEnds?.[rangeKey] || metricTrends?.premiumEnds || [];
  const maxLength = Math.max(
    fallbackPoints.length,
    newUsersPoints.length,
    newFreeUsersPoints.length,
    premiumStartsPoints.length,
    premiumEndsPoints.length
  );

  return Array.from({ length: maxLength }, (_, index) => {
    const fallback = fallbackPoints[index] || fallbackPoints[fallbackPoints.length - 1] || {};
    const newUsers = newUsersPoints[index] || {};
    const newFreeUsers = newFreeUsersPoints[index] || {};
    const premiumStarts = premiumStartsPoints[index] || {};
    const premiumEnds = premiumEndsPoints[index] || {};
    const dayKey = getPointDayKey(newUsers, fallback);

    return {
      dayKey,
      label: getPointLabel(newUsers, fallback, index),
      tooltipLabel: dayKey ? formatIsoDateForDisplay(dayKey) : getPointLabel(newUsers, fallback, index),
      newUsers: getTrendValue(newUsers, fallback.newUsers),
      newFreeUsers: getTrendValue(newFreeUsers, fallback.newFreeUsers),
      premiumStarts: getTrendValue(premiumStarts, fallback.premiumStarts),
      premiumEnds: getTrendValue(premiumEnds, fallback.premiumEnds),
    };
  });
}

function getChartTicks(data) {
  const maxValue = Math.max(
    ...data.flatMap((point) => [
      Number(point.newUsers || 0),
      Number(point.newFreeUsers || 0),
      Number(point.premiumStarts || 0),
      Number(point.premiumEnds || 0),
    ]),
    0
  );
  const step = maxValue <= 6 ? 1 : maxValue <= 30 ? 10 : 50;
  return buildBalancedChartTicks(maxValue * 1.15, step);
}

function getHealthStatusLabel(status) {
  if (status === 'online') return 'Online';
  if (status === 'offline') return 'Offline';
  return 'Checking';
}

function resolveOverviewHealthStatus({ overview, adminError, enabled }) {
  if (enabled) return 'online';
  if (adminError) return 'offline';
  return overview ? 'offline' : 'checking';
}

function getClientPaddleConfigured() {
  const env = readClientEnvironment();
  return Boolean(
    String(env.VITE_PADDLE_CLIENT_TOKEN || '').trim() &&
    String(env.VITE_PADDLE_PREMIUM_MONTHLY_PRICE_ID || '').trim() &&
    String(env.VITE_PADDLE_PREMIUM_ANNUAL_PRICE_ID || '').trim()
  );
}

function getSystemHealthItems({ overview, adminError }) {
  const system = overview?.system || {};
  const adminApiStatus = adminError ? 'offline' : overview ? 'online' : 'checking';
  const databaseStatus = resolveOverviewHealthStatus({
    overview,
    adminError,
    enabled: Boolean(overview?.metrics?.summary),
  });
  const billingStatus = resolveOverviewHealthStatus({
    overview,
    adminError,
    enabled: system.paddleBilling === 'enabled' || getClientPaddleConfigured(),
  });
  const serverJobsStatus = resolveOverviewHealthStatus({
    overview,
    adminError,
    enabled: system.autoLogMaintenance === 'enabled' || Boolean(overview?.jobs),
  });

  return [
    { key: 'database', icon: appIcons.admin.database, label: 'Database', value: getHealthStatusLabel(databaseStatus), status: databaseStatus },
    { key: 'billing', icon: appIcons.admin.billing, label: 'Billing', value: getHealthStatusLabel(billingStatus), status: billingStatus },
    { key: 'admin-api', icon: appIcons.admin.api, label: 'API', value: getHealthStatusLabel(adminApiStatus), status: adminApiStatus },
    { key: 'server-jobs', icon: appIcons.admin.serverJobs, label: 'Server Jobs', value: getHealthStatusLabel(serverJobsStatus), status: serverJobsStatus },
  ];
}

function formatServerJobStatus(jobSummary = {}) {
  if (jobSummary.running) return 'Running';

  const status = String(jobSummary.status || '').trim().toLowerCase();
  if (status === 'warning') return 'Warning';
  if (status === 'error' || status === 'failed') return 'Error';

  return 'Ready';
}

function getServerJobDueCount(jobSummary = {}) {
  return Number(jobSummary.due ?? jobSummary.dueQueueDocs ?? jobSummary.dueSchedules ?? 0);
}

function getServerJobFailureCount(jobSummary = {}) {
  return Number(jobSummary.failures ?? 0);
}

function formatServerJobLastRun(jobSummary = {}) {
  return formatDateTimeForDisplay(jobSummary.lastRunAt || jobSummary.lastGeneratedAt || '');
}

function formatServerJobSchedule(schedule = '') {
  const value = String(schedule || '').trim();
  if (!value) return '';

  return `${value.charAt(0).toUpperCase()}${value.slice(1)}`;
}


function SharedSpinnerIcon(props) {
  const { size = 17, width, height, strokeWidth = 2, style, ...rest } = props;
  const resolvedSize = width || height || size;

  return (
    <Spinner
      {...rest}
      size={resolvedSize}
      borderWidth={Math.max(1.5, Number(strokeWidth) || 2)}
      style={style}
    />
  );
}

function RefreshIconButton({ refreshing, onClick, title = 'Refresh' }) {
  return (
    <IconButton
      icon={refreshing ? SharedSpinnerIcon : appIcons.admin.refresh}
      onClick={onClick}
      title={title}
      aria-label={title}
      size={17}
      strokeWidth={2.2}
      noPressEffect
      variant="plain"
      className={styles.refreshButton}
      disabled={refreshing}
    />
  );
}

function PlanSimulator({ value, onChange }) {
  const options = [
    { value: ADMIN_PLAN_SIMULATION_MODES.ACTUAL, label: 'Admin' },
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
            size="small"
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

function ModernizationLauncher({ onOpen }) {
  const options = [
    { value: 'login', label: 'Login' },
    { value: 'onboarding', label: 'Onboarding' },
    { value: 'main', label: 'Main' },
  ];

  return (
    <div className={styles.planSimulator} role="group" aria-label="Modernization Preview entry point">
      {options.map((option) => (
        <Button
          key={option.value}
          type="button"
          variant="secondary"
          size="small"
          fullWidth
          className={styles.planButton}
          disabled={!onOpen}
          onClick={() => onOpen?.(option.value)}
        >
          {option.label}
        </Button>
      ))}
    </div>
  );
}

function OnboardingSimulator({ value, onChange, onInitiate }) {
  return (
    <div className={styles.onboardingSimulator} role="group" aria-label="Onboarding simulator">
      <Button
        type="button"
        variant="primary"
        size="small"
        fullWidth
        className={styles.planButton}
        onClick={onInitiate}
      >
        Initiate
      </Button>
      {ONBOARDING_SIMULATOR_OPTIONS.map((option) => {
        const selected = value === option.value;

        return (
          <Button
            key={option.value}
            type="button"
            variant="secondary"
            size="small"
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

function AdminOnboardingSimulatorShell({ mode, onExit }) {
  const content = (
    <div className={styles.onboardingSimulatorShell} role="presentation">
      <IconButton
        icon={appIcons.actions.close}
        variant="bordered"
        className={styles.onboardingSimulatorExit}
        aria-label="Exit onboarding simulator"
        title="Exit onboarding simulator"
        size={18}
        strokeWidth={2.2}
        onClick={onExit}
      />
      <OnboardingFlowScreen
        adminSimulationMode={mode}
        onAdminSimulationExit={onExit}
      />
    </div>
  );

  if (typeof document === 'undefined') {
    return content;
  }

  return createPortal(content, document.body);
}

function AdminUsersTooltip({ active, payload }) {
  if (!active || !payload?.length) {
    return null;
  }

  const point = payload[0]?.payload;

  return (
    <ChartTooltip>
      <ChartTooltipLabel>{point?.tooltipLabel || point?.label || 'Trend'}</ChartTooltipLabel>
      <ChartTooltipRow color={ADMIN_CHART_COLORS.newUsers} label="New Users" value={formatNumber(point?.newUsers)} />
      <ChartTooltipRow color={ADMIN_CHART_COLORS.newFreeUsers} label="New Free" value={formatNumber(point?.newFreeUsers)} />
      <ChartTooltipRow color={ADMIN_CHART_COLORS.premiumStarts} label="Premium Starts" value={formatNumber(point?.premiumStarts)} />
      <ChartTooltipRow color={ADMIN_CHART_COLORS.premiumEnds} label="Premium Ends" value={formatNumber(point?.premiumEnds)} />
    </ChartTooltip>
  );
}

function ChartLegend() {
  return (
    <div className={styles.chartLegend} aria-label="Daily user movement legend">
      {USER_TREND_SERIES.map((item) => (
        <span key={item.key} className={styles.legendItem}>
          <span className={styles.legendDot} style={{ '--admin-chart-series-color': item.color }} />
          {item.label}
        </span>
      ))}
    </div>
  );
}


function JobRunsTable({ jobs = [], onDownload }) {
  return (
    <section className={styles.jobLogSection} aria-labelledby="admin-server-job-log-title">
      <div className={styles.jobLogHeader}>
        <h2 id="admin-server-job-log-title" className={styles.subsectionTitle}>Logs</h2>
        <IconButton
          icon={appIcons.admin.download}
          onClick={onDownload}
          title="Download job logs CSV"
          aria-label="Download job logs CSV"
          className={styles.jobLogDownloadButton}
          disabled={!jobs.length}
        />
      </div>
      {!jobs.length ? (
        <div className={styles.jobLogEmpty}>No job logs yet.</div>
      ) : (
      <div className={styles.jobLogTableWrap}>
        <table className={styles.jobLogTable}>
          <thead>
            <tr>
              <th scope="col">When (Local)</th>
              <th scope="col">Mode</th>
              <th scope="col">Status</th>
              <th scope="col">Due</th>
              <th scope="col">Checked</th>
              <th scope="col">Work</th>
              <th scope="col">Current</th>
              <th scope="col">Completed</th>
              <th scope="col">Released</th>
              <th scope="col">Failures</th>
              <th scope="col">Runtime</th>
              <th scope="col">Remarks</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job.id || `${job.createdAt}-${job.mode}`}>
                <td>{formatDateTimeForDisplay(job.createdAt)}</td>
                <td>{job.mode || '—'}</td>
                <td>{job.status || '—'}</td>
                <td>{formatNumber(getJobRunMetricAny(job, ['dueSchedules', 'dueQueueDocs']))}</td>
                <td>{formatNumber(getJobRunMetricAny(job, ['schedulesChecked', 'queueDocsChecked', 'templatesChecked']))}</td>
                <td>{formatNumber(getJobRunMetricAny(job, ['missingEntries', 'usersReconciled']))}</td>
                <td>{formatNumber(getJobRunMetricAny(job, ['existingEntries', 'activeAfterSync', 'freeUsersCapped']))}</td>
                <td>{formatNumber(getJobRunMetricAny(job, ['createdEntries', 'reconciled', 'templatesLocked']))}</td>
                <td>{formatNumber(getJobRunMetricAny(job, ['skippedDeleted', 'templatesUnlocked']))}</td>
                <td>{formatNumber(getJobRunMetric(job, 'failures'))}</td>
                <td>{formatNumber(getJobRunMetric(job, 'durationMs') / 1000, { maximumFractionDigits: 1 })}s</td>
                <td className={styles.jobLogRemarksCell}>{job.remarks || ''}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      )}
    </section>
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

    group.items.forEach((item, index) => {
      offsets[item.key] = index * -12;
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
    const labelY = Math.max(10, y - 8 + offset);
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

function mergeOverviewSectionPayload(currentOverview, nextOverview) {
  if (!nextOverview) return currentOverview || null;
  const currentMetrics = currentOverview?.metrics || {};
  const nextMetrics = nextOverview.metrics || {};
  const currentSummary = currentMetrics.summary || {};
  const nextSummary = nextMetrics.summary || {};

  return {
    ...(currentOverview || {}),
    ...nextOverview,
    metrics: {
      ...currentMetrics,
      ...nextMetrics,
      trends: currentMetrics.trends,
      range: currentMetrics.range,
      summary: {
        ...currentSummary,
        ...nextSummary,
      },
    },
    jobs: currentOverview?.jobs,
  };
}

function mergeDailyMovementPayload(currentOverview, nextOverview) {
  if (!nextOverview) return currentOverview || null;
  const currentMetrics = currentOverview?.metrics || {};
  const nextMetrics = nextOverview.metrics || {};
  const currentSummary = currentMetrics.summary || {};
  const nextSummary = nextMetrics.summary || {};

  return {
    ...(currentOverview || {}),
    metrics: {
      ...currentMetrics,
      trends: nextMetrics.trends || currentMetrics.trends,
      range: nextMetrics.range || currentMetrics.range,
      summary: {
        ...currentSummary,
        ...nextSummary,
      },
    },
  };
}

function mergeAutoBackfillPayload(currentOverview, nextPayload) {
  if (!nextPayload) return currentOverview || null;

  return {
    ...(currentOverview || {}),
    jobs: {
      ...(currentOverview?.jobs || {}),
      ...(nextPayload.jobs || {}),
    },
  };
}

function AdminAccessMessage({ title, description, status = 'neutral' }) {
  const { navigateToTab } = useProtectedNavigation();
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
          <appIcons.admin.access size={18} strokeWidth={2.35} />
        </div>
        <div className={styles.accessCopy}>
          <p className={styles.eyebrow}>Admin</p>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
        <div className={styles.accessActions}>
          <Button type="button" variant="secondary" size="small" onClick={() => navigateToTab('dashboard')}>
            Back to Today
          </Button>
          <Button type="button" variant="primary" size="small" onClick={handleRefreshClaims} disabled={refreshing}>
            Refresh access
          </Button>
        </div>
      </section>
    </main>
  );
}

export default function AdminScreen({ onOpenModernization }) {
  const adminClaims = useAdminClaims();
  const adminClaimsStatus = useAdminClaimsStatus();
  const adminPlanSimulationMode = useAdminPlanSimulationMode();
  const setAdminPlanSimulationMode = useSetAdminPlanSimulationModeAction();
  const showFeedbackToast = useShowFeedbackToastAction();
  const [adminData, setAdminData] = useState(() => readStoredAdminData());
  const [overviewExpanded, setOverviewExpanded] = useState(true);
  const [jobsExpanded, setJobsExpanded] = useState(true);
  const [chartRange, setChartRange] = useState(DEFAULT_CHART_RANGE);
  const [customRange, setCustomRange] = useState(() => getDefaultChartDateRange());
  const [customRangeOpen, setCustomRangeOpen] = useState(false);
  const [customRangeAnchorRect, setCustomRangeAnchorRect] = useState(null);
  const [overviewRefreshing, setOverviewRefreshing] = useState(false);
  const [metricsRebuilding, setMetricsRebuilding] = useState(false);
  const [metricsRebuildConfirming, setMetricsRebuildConfirming] = useState(false);
  const [chartRefreshing, setChartRefreshing] = useState(false);
  const [jobsRefreshing, setJobsRefreshing] = useState(false);
  const [jobActionRunning, setJobActionRunning] = useState('');
  const [selectedServerJobKey, setSelectedServerJobKey] = useState('autoBackfill');
  const [onboardingSimulatorMode, setOnboardingSimulatorMode] = useState(ADMIN_ONBOARDING_SIMULATION_MODES.PREVIEW);
  const [onboardingSimulatorActive, setOnboardingSimulatorActive] = useState(false);

  const updateAdminData = useCallback((updater) => {
    setAdminData((current) => {
      const next = typeof updater === 'function' ? updater(current) : { ...current, ...updater };
      writeStoredAdminData(next);
      return next;
    });
  }, []);

  const refreshOverviewData = useCallback(async () => {
    const overviewResult = await adminGetOverviewSummary();

    updateAdminData((current) => ({
      ...current,
      overview: overviewResult.ok
        ? mergeOverviewSectionPayload(current.overview, overviewResult.payload)
        : current.overview,
      refreshedAt: overviewResult.ok
        ? mergeRefreshState(current.refreshedAt, getSectionRefreshPatch('overview').refreshedAt)
        : mergeRefreshState(current.refreshedAt),
      error: overviewResult.ok ? '' : overviewResult.error || 'Unable to load admin overview.',
    }));

    return Boolean(overviewResult.ok);
  }, [updateAdminData]);

  const refreshChartData = useCallback(async (options = {}) => {
    const chartResult = await adminGetDailyUserMovement(buildAdminMetricsRequest(
      options.rangeKey || DEFAULT_CHART_RANGE,
      options.customRange || { startDate: '', endDate: '' },
      { forceRefresh: options.forceRefresh }
    ));

    updateAdminData((current) => ({
      ...current,
      overview: chartResult.ok
        ? mergeDailyMovementPayload(current.overview, chartResult.payload)
        : current.overview,
      refreshedAt: chartResult.ok
        ? mergeRefreshState(current.refreshedAt, getSectionRefreshPatch('chart').refreshedAt)
        : mergeRefreshState(current.refreshedAt),
      error: chartResult.ok ? '' : chartResult.error || 'Unable to load daily user movement.',
    }));

    return Boolean(chartResult.ok);
  }, [updateAdminData]);

  const refreshBackfillData = useCallback(async (jobKey = selectedServerJobKey) => {
    const selectedOption = getSelectedServerJobOption(jobKey);
    const [backfillResult, jobRunsResult] = await Promise.all([
      adminGetServerJobsOverview(),
      adminGetJobRuns({ type: selectedOption.type, limit: selectedOption.logLimit }),
    ]);
    const ok = backfillResult.ok && jobRunsResult.ok;

    updateAdminData((current) => {
      const next = {
        ...current,
        overview: backfillResult.ok
          ? mergeAutoBackfillPayload(current.overview, backfillResult.payload)
          : current.overview,
        refreshedAt: ok
          ? mergeRefreshState(current.refreshedAt, getSectionRefreshPatch('serverJobs').refreshedAt)
          : mergeRefreshState(current.refreshedAt),
        error: ok ? '' : backfillResult.error || jobRunsResult.error || 'Unable to load server jobs.',
      };

      return jobRunsResult.ok
        ? mergeJobRunsCache(next, selectedOption.type, jobRunsResult.payload?.jobs || [])
        : next;
    });

    return Boolean(ok);
  }, [selectedServerJobKey, updateAdminData]);

  const refreshJobRunsData = useCallback(async (jobKey = selectedServerJobKey) => {
    const selectedOption = getSelectedServerJobOption(jobKey);
    const jobRunsResult = await adminGetJobRuns({ type: selectedOption.type, limit: selectedOption.logLimit });

    updateAdminData((current) => {
      const next = {
        ...current,
        refreshedAt: mergeRefreshState(current.refreshedAt),
        error: jobRunsResult.ok ? '' : jobRunsResult.error || 'Unable to load job logs.',
      };

      return jobRunsResult.ok
        ? mergeJobRunsCache(next, selectedOption.type, jobRunsResult.payload?.jobs || [])
        : next;
    });

    return Boolean(jobRunsResult.ok);
  }, [selectedServerJobKey, updateAdminData]);

  const refreshAdminSessionData = useCallback(async () => {
    await Promise.all([
      refreshOverviewData(),
      refreshChartData({ rangeKey: chartRange, customRange }),
      refreshBackfillData(),
    ]);
  }, [chartRange, customRange, refreshBackfillData, refreshChartData, refreshOverviewData]);

  useEffect(() => {
    if (adminClaimsStatus !== 'loaded' || !adminClaims?.admin) {
      return;
    }

    if (hasAutoRefreshedThisSession() && adminData.overview) {
      return;
    }

    markAutoRefreshedThisSession();
    refreshAdminSessionData();
  }, [adminClaims?.admin, adminClaimsStatus, adminData.overview, refreshAdminSessionData]);

  async function handleOverviewRefresh() {
    setOverviewRefreshing(true);
    try {
      const ok = await refreshOverviewData();
      showFeedbackToast({ variant: ok ? 'success' : 'error', message: ok ? 'Overview refreshed.' : 'Overview refresh failed.' });
    } finally {
      setOverviewRefreshing(false);
    }
  }

  async function handleBackfillRefresh() {
    setJobsRefreshing(true);
    try {
      const ok = await refreshBackfillData();
      showFeedbackToast({ variant: ok ? 'success' : 'error', message: ok ? 'Jobs refreshed.' : 'Job refresh failed.' });
    } finally {
      setJobsRefreshing(false);
    }
  }

  async function handleServerJobChange(event) {
    const nextJobKey = event.target.value;
    const nextOption = getSelectedServerJobOption(nextJobKey);
    setSelectedServerJobKey(nextJobKey);

    if (hasFetchedJobRunsForType(adminData, nextOption.type)) {
      return;
    }

    await refreshJobRunsData(nextJobKey);
  }

  function mergeServerJobResult(result) {
    if (!result?.ok) {
      updateAdminData((current) => ({
        ...current,
        error: result?.error || 'Unable to update server job.',
      }));
      return;
    }

    const jobs = result.payload?.jobs || null;
    if (!jobs) {
      return;
    }

    updateAdminData((current) => ({
      ...current,
      overview: {
        ...(current.overview || {}),
        jobs: {
          ...(current.overview?.jobs || {}),
          ...jobs,
        },
      },
      refreshedAt: mergeRefreshState(current.refreshedAt, getSectionRefreshPatch('serverJobs').refreshedAt),
      error: '',
    }));
  }

  async function handleDryRunServerJob() {
    const selectedOption = getSelectedServerJobOption(selectedServerJobKey);
    setJobActionRunning('dry_run');
    try {
      const result = await adminPreviewServerJob(selectedOption.key);
      mergeServerJobResult(result);
      await refreshJobRunsData(selectedOption.key);
      showFeedbackToast({ variant: result?.ok ? 'success' : 'error', message: result?.ok ? 'Dry run complete.' : 'Dry run failed.' });
    } finally {
      setJobActionRunning('');
    }
  }

  async function handleRunServerJob() {
    const selectedOption = getSelectedServerJobOption(selectedServerJobKey);
    setJobActionRunning('execute');
    try {
      const result = await adminRunServerJob(selectedOption.key);
      mergeServerJobResult(result);
      await refreshJobRunsData(selectedOption.key);
      showFeedbackToast({ variant: result?.ok ? 'success' : 'error', message: result?.ok ? 'Run complete.' : 'Run failed.' });
    } finally {
      setJobActionRunning('');
    }
  }

  function handleRebuildMetricsPrompt() {
    setMetricsRebuildConfirming(true);
  }

  function handleCancelRebuildMetrics() {
    setMetricsRebuildConfirming(false);
  }

  async function handleConfirmRebuildMetrics() {
    setMetricsRebuilding(true);
    try {
      const result = await adminRebuildMetricsAggregates();
      if (!result.ok) {
        updateAdminData((current) => ({
          ...current,
          error: result.error || 'Unable to rebuild admin metrics.',
        }));
        showFeedbackToast({ variant: 'error', message: 'Rebuild failed.' });
        return;
      }

      await Promise.all([
        refreshOverviewData(),
        refreshChartData({ rangeKey: chartRange, customRange, forceRefresh: true }),
      ]);
      showFeedbackToast({ variant: 'success', message: 'Metrics rebuilt.' });
    } finally {
      setMetricsRebuilding(false);
      setMetricsRebuildConfirming(false);
    }
  }

  async function handleChartRefresh() {
    const defaultRange = getDefaultChartDateRange();

    setChartRange(DEFAULT_CHART_RANGE);
    setCustomRange(defaultRange);
    setChartRefreshing(true);
    try {
      const ok = await refreshChartData({ rangeKey: DEFAULT_CHART_RANGE, customRange: defaultRange, forceRefresh: true });
      showFeedbackToast({ variant: ok ? 'success' : 'error', message: ok ? 'Movement refreshed.' : 'Movement refresh failed.' });
    } finally {
      setChartRefreshing(false);
    }
  }

  function handleCustomRangeClick(event) {
    setCustomRangeAnchorRect(event.currentTarget?.getBoundingClientRect?.() || null);
    setCustomRangeOpen(true);
  }

  async function handleApplyCustomRange(range) {
    setCustomRange(range);
    setChartRange(CUSTOM_CHART_RANGE);
    const ok = await refreshChartData({ rangeKey: CUSTOM_CHART_RANGE, customRange: range, forceRefresh: true });
    showFeedbackToast({ variant: ok ? 'success' : 'error', message: ok ? 'Range applied.' : 'Range failed.' });
  }

  function handleDownloadJobRuns() {
    const selectedOption = getSelectedServerJobOption(selectedServerJobKey);
    const rows = getCachedJobRunsForType(adminData, selectedOption.type);
    const headers = ['createdAt', 'type', 'mode', 'status', 'due', 'checked', 'work', 'current', 'completed', 'released', 'failures', 'durationMs', 'summary', 'remarks'];
    const csvRows = [headers.join(',')];

    rows.forEach((job) => {
      const values = {
        createdAt: job.createdAt || '',
        type: job.type || '',
        mode: job.mode || '',
        status: job.status || '',
        due: getJobRunMetricAny(job, ['dueSchedules', 'dueQueueDocs']),
        checked: getJobRunMetricAny(job, ['schedulesChecked', 'queueDocsChecked', 'templatesChecked']),
        work: getJobRunMetricAny(job, ['missingEntries', 'usersReconciled']),
        current: getJobRunMetricAny(job, ['existingEntries', 'activeAfterSync', 'freeUsersCapped']),
        completed: getJobRunMetricAny(job, ['createdEntries', 'reconciled', 'templatesLocked']),
        released: getJobRunMetricAny(job, ['skippedDeleted', 'templatesUnlocked']),
        failures: getJobRunMetric(job, 'failures'),
        durationMs: getJobRunMetric(job, 'durationMs'),
        summary: job.summary || '',
        remarks: job.remarks || '',
      };

      csvRows.push(headers.map((header) => escapeCsvValue(values[header])).join(','));
    });

    const blob = new Blob([`${csvRows.join('\n')}\n`], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `fitmacros-${selectedOption.key}-job-runs-${formatIsoDayKey(new Date())}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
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

  if (onboardingSimulatorActive) {
    return (
      <AdminOnboardingSimulatorShell
        mode={onboardingSimulatorMode}
        onExit={() => setOnboardingSimulatorActive(false)}
      />
    );
  }

  const overview = adminData.overview;
  const summary = overview?.metrics?.summary || {};
  const systemHealthItems = getSystemHealthItems({
    overview,
    adminError: adminData.error,
  });
  const chartData = normalizeTrendPoints(overview, chartRange, customRange);
  const chartTicks = getChartTicks(chartData);
  const chartAxisTicks = buildAdminAxisTicks(chartData);
  const chartMax = chartTicks[chartTicks.length - 1] || 1;
  const latestLabelOffsets = buildLatestLabelOffsets(chartData, chartMax);
  const chartRangeLabel = chartRange === CUSTOM_CHART_RANGE && customRange.startDate && customRange.endDate
    ? formatRangeLabel(customRange.startDate, customRange.endDate)
    : 'Last 7 days';
  const overviewRefreshText = formatRefreshTimestamp(adminData.refreshedAt?.overview);
  const chartRefreshText = formatRefreshTimestamp(adminData.refreshedAt?.chart);
  const serverJobsRefreshText = formatRefreshTimestamp(adminData.refreshedAt?.serverJobs || adminData.refreshedAt?.autoBackfill);
  const chartDescription = chartRangeLabel;
  const selectedCalendarRange = chartRange === CUSTOM_CHART_RANGE ? customRange : getDefaultChartDateRange();
  const selectedServerJobOption = getSelectedServerJobOption(selectedServerJobKey);
  const jobSummary = overview?.jobs?.[selectedServerJobOption.key] || {};
  const serverJobDescriptionText = String(jobSummary.description || '').trim();
  const serverJobScheduleText = formatServerJobSchedule(jobSummary.schedule || '');
  const serverJobDescriptionValue = [
    serverJobDescriptionText,
    serverJobScheduleText ? `The schedule runs ${serverJobScheduleText.toLowerCase()}.` : '',
  ].filter(Boolean).join(' ') || '—';
  const selectedJobRuns = getCachedJobRunsForType(adminData, selectedServerJobOption.type);

  const userMetricItems = [
    { key: 'total-users', icon: appIcons.admin.totalUsers, label: 'Total Users', value: formatNumber(summary.totalUsers) },
    { key: 'total-premium', icon: appIcons.admin.premiumUsers, label: 'Total Premium', value: formatNumber(summary.premiumUsers) },
    { key: 'total-free', icon: appIcons.admin.freeUsers, label: 'Total Free', value: formatNumber(summary.freeUsers) },
    { key: 'active-users', icon: appIcons.admin.activeUsers, label: 'Active Users (7d)', value: formatNumber(summary.activeUsers) },
  ];

  const growthKpiItems = [
    { key: 'conversion-rate', icon: appIcons.admin.conversionRate, label: 'Conversion Rate', value: formatPercent(summary.conversionRate) },
    { key: 'new-users', icon: appIcons.admin.newUsers, label: 'New Users (7d)', value: formatNumber(summary.newUsers7d) },
    { key: 'premium-starts-7d', icon: appIcons.admin.premiumStarts, label: 'Premium Starts (7d)', value: formatNumber(summary.rangePremiumStarts) },
    { key: 'premium-ends-7d', icon: appIcons.admin.premiumEnds, label: 'Premium Ends (7d)', value: formatNumber(summary.rangePremiumEnds) },
  ];

  const chartFooterItems = [
    {
      key: 'avg-new-users',
      label: 'Avg New',
      value: formatNumber(summary.averageDailyNewUsers, { maximumFractionDigits: 1 }),
    },
    {
      key: 'avg-new-free-users',
      label: 'Avg Free',
      value: formatNumber(summary.averageDailyNewFreeUsers, { maximumFractionDigits: 1 }),
    },
    {
      key: 'avg-premium-starts',
      label: 'Avg PremStart',
      value: formatNumber(summary.averageDailyPremiumStarts, { maximumFractionDigits: 1 }),
    },
    {
      key: 'avg-premium-ends',
      label: 'Avg PremEnd',
      value: formatNumber(summary.averageDailyPremiumEnds, { maximumFractionDigits: 1 }),
    },
  ];

  const jobStats = [
    { key: 'job-status', label: 'Status', value: formatServerJobStatus(jobSummary) },
    { key: 'job-due', label: 'Due', value: formatNumber(getServerJobDueCount(jobSummary)) },
    { key: 'job-last-run', label: 'Last Run', value: formatServerJobLastRun(jobSummary) },
    { key: 'job-failures', label: 'Failures', value: formatNumber(getServerJobFailureCount(jobSummary)) },
  ];

  const rebuildMetricsActions = metricsRebuilding
    ? [{
        key: 'rebuild-metrics-loading',
        icon: SharedSpinnerIcon,
        title: 'Rebuilding metrics',
        disabled: true,
      }]
    : metricsRebuildConfirming
      ? [{
          key: 'cancel-rebuild-metrics',
          icon: appIcons.actions.clear,
          title: 'Cancel rebuild metrics',
          onClick: handleCancelRebuildMetrics,
          disabled: overviewRefreshing,
        }, {
          key: 'confirm-rebuild-metrics',
          icon: appIcons.actions.check,
          title: 'Confirm rebuild metrics',
          onClick: handleConfirmRebuildMetrics,
          disabled: overviewRefreshing,
        }]
      : [{
          key: 'rebuild-metrics',
          icon: appIcons.admin.rebuildMetrics,
          title: 'Rebuild metrics',
          onClick: handleRebuildMetricsPrompt,
          disabled: overviewRefreshing,
        }];

  const overviewHeaderActions = [
    ...rebuildMetricsActions,
    {
      key: 'refresh-overview',
      icon: overviewRefreshing ? SharedSpinnerIcon : appIcons.admin.refresh,
      title: 'Refresh overview',
      onClick: handleOverviewRefresh,
      disabled: overviewRefreshing || metricsRebuilding,
    },
  ];

  const jobControlsDisabled = jobsRefreshing || Boolean(jobActionRunning) || Boolean(jobSummary.running);

  return (
    <main className={styles.screen} aria-label="Admin">
      <LogSectionCard
        icon={appIcons.templates.overview}
        iconColor="var(--accent)"
        title="Overview"
        topRightMeta={<span className={styles.sectionRefreshStamp}>{overviewRefreshText}</span>}
        expanded={overviewExpanded}
        onToggle={() => setOverviewExpanded((current) => !current)}
        headerActions={overviewHeaderActions}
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
                className={item.status === 'offline' ? styles.healthOffline : styles.healthOnline}
              />
            ))}
          </div>
        </section>

        <section className={styles.overviewSubsection} aria-labelledby="admin-user-kpis-title">
          <h2 id="admin-user-kpis-title" className={styles.subsectionTitle}>User KPIs</h2>
          <div className={styles.miniCardGrid}>
            {userMetricItems.map((item) => (
              <MiniStatCard key={item.key} icon={item.icon} label={item.label} value={item.value} />
            ))}
          </div>
        </section>

        <section className={styles.overviewSubsection} aria-labelledby="admin-growth-kpis-title">
          <h2 id="admin-growth-kpis-title" className={styles.subsectionTitle}>Growth KPIs</h2>
          <div className={styles.miniCardGrid}>
            {growthKpiItems.map((item) => (
              <MiniStatCard key={item.key} icon={item.icon} label={item.label} value={item.value} />
            ))}
          </div>
        </section>

        <section className={styles.overviewSubsection} aria-labelledby="admin-modernization-title">
          <h2 id="admin-modernization-title" className={styles.subsectionTitle}>Modernization</h2>
          <ModernizationLauncher onOpen={onOpenModernization} />
        </section>

        <section className={styles.overviewSubsection} aria-labelledby="admin-plan-simulator-title">
          <h2 id="admin-plan-simulator-title" className={styles.subsectionTitle}>Plan Simulator</h2>
          <PlanSimulator value={adminPlanSimulationMode} onChange={setAdminPlanSimulationMode} />
        </section>

        <section className={styles.overviewSubsection} aria-labelledby="admin-onboarding-simulator-title">
          <h2 id="admin-onboarding-simulator-title" className={styles.subsectionTitle}>Onboarding Simulator</h2>
          <OnboardingSimulator
            value={onboardingSimulatorMode}
            onChange={setOnboardingSimulatorMode}
            onInitiate={() => setOnboardingSimulatorActive(true)}
          />
        </section>
      </LogSectionCard>

      <CustomRangeModal
        open={customRangeOpen}
        range={selectedCalendarRange}
        anchorRect={customRangeAnchorRect}
        onApply={handleApplyCustomRange}
        onClose={() => setCustomRangeOpen(false)}
        ariaLabel="Choose custom daily user movement range"
        startDateId="admin-trends-custom-start-date"
        endDateId="admin-trends-custom-end-date"
      />

      <ChartCardFrame
        title="Daily User Movement"
        description={chartDescription}
        footerItems={chartFooterItems}
        footerClassName={styles.dailyMovementFooter}
        className={styles.chartCard}
        topRightMeta={<span className={styles.chartRefreshStamp}>{chartRefreshText}</span>}
        actions={(
          <div className={styles.chartActions}>
            <RefreshIconButton refreshing={chartRefreshing} onClick={handleChartRefresh} title="Refresh daily user movement" />
            <IconButton
              icon={appIcons.controls.calendar}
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
          xAxisDataKey="dayKey"
          xAxisTicks={chartAxisTicks}
          xAxisTickFormatter={formatAdminAxisTick}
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
        icon={appIcons.admin.serverJobs}
        iconColor="var(--accent)"
        title="Server Jobs"
        topRightMeta={<span className={styles.sectionRefreshStamp}>{serverJobsRefreshText}</span>}
        expanded={jobsExpanded}
        onToggle={() => setJobsExpanded((current) => !current)}
        headerActions={[{
          key: 'refresh-backfill',
          icon: jobsRefreshing ? SharedSpinnerIcon : appIcons.admin.refresh,
          title: 'Refresh server jobs',
          onClick: handleBackfillRefresh,
          disabled: jobsRefreshing,
        }]}
        className={styles.jobSection}
        bodyClassName={styles.jobBody}
      >
        <div className={styles.serverJobSelectorRow}>
          <SharedFieldBlock htmlFor="admin-server-job-select" className={styles.serverJobSelectorBlock}>
            <SelectEntryControl
              id="admin-server-job-select"
              value={selectedServerJobOption.key}
              onChange={handleServerJobChange}
              disabled={jobsRefreshing || Boolean(jobActionRunning)}
              controlClassName={styles.serverJobSelectControl}
              aria-label="Server job"
            >
              {SERVER_JOB_OPTIONS.map((item) => (
                <option key={item.key} value={item.key}>{item.label}</option>
              ))}
            </SelectEntryControl>
          </SharedFieldBlock>
        </div>
        <SummaryFieldCard
          label="Description"
          value={serverJobDescriptionValue}
          className={styles.serverJobDescriptionCard}
        />
        <div className={styles.jobGrid}>
          {jobStats.map((stat) => (
            <SummaryFieldCard key={stat.key} label={stat.label} value={stat.value} />
          ))}
        </div>
        <div className={styles.jobActionGroup}>
          <div className={styles.jobActionsInBody}>
            <Button type="button" variant="secondary" size="small" onClick={handleDryRunServerJob} disabled={jobControlsDisabled}>
              {jobActionRunning === 'dry_run' ? 'Checking…' : 'Dry Run'}
            </Button>
            <Button type="button" variant="primary" size="small" onClick={handleRunServerJob} disabled={jobControlsDisabled}>
              {jobActionRunning === 'execute' ? 'Running…' : 'Run Job'}
            </Button>
          </div>
        </div>
        <JobRunsTable jobs={selectedJobRuns} onDownload={handleDownloadJobRuns} />
      </LogSectionCard>
    </main>
  );
}
