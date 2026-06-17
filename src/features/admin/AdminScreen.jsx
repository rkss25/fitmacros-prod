import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Crown,
  Database,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
} from 'lucide-react';

import Button from '../../components/ui/Button';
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
import { adminGetAuditLogs, adminGetJobRuns, adminGetOverview } from './adminApi';
import styles from './AdminScreen.module.css';

const ADMIN_SECTIONS = [
  {
    id: 'system-health',
    title: 'System Health',
    summary: 'Frontend-visible connectivity for the currently wired admin surface.',
  },
  {
    id: 'user-lookup',
    title: 'User Lookup / Support',
    summary: 'Reserved for support-safe user snapshots after backend protections are added.',
    rows: [
      ['Lookup mode', 'Disabled until a support-safe backend endpoint exists'],
      ['Allowed inputs', 'Email address or UID'],
      ['Allowed output', 'Summary-only support snapshot'],
      ['Impersonation', 'Not allowed'],
    ],
  },
  {
    id: 'auto-log',
    title: 'Auto-log Maintenance',
    summary: 'Future backend-only operational tools for reconciliation and maintenance.',
    rows: [
      ['Current state', 'Disabled'],
      ['Required first action', 'Protected backend dry-run'],
      ['All-user execute', 'Blocked until server-side safeguards exist'],
      ['Client-side loops', 'Not allowed'],
    ],
  },
  {
    id: 'jobs',
    title: 'Admin Jobs',
    summary: 'Recent backend-maintained job records for operational work.',
  },
  {
    id: 'audit-log',
    title: 'Admin Audit Log',
    summary: 'Recent backend audit records for admin reads and writes.',
  },
  {
    id: 'roadmap',
    title: 'Roadmap & Public Content',
    summary: 'Reserved space for a future roadmap/content manager.',
    rows: [
      ['Current roadmap source', 'Static repo content'],
      ['Firestore content source', 'Not enabled yet'],
      ['Admin CRUD', 'Deferred'],
    ],
  },
  {
    id: 'feature-requests',
    title: 'Feature Requests',
    summary: 'Reserved space for future feedback triage and request management.',
    rows: [
      ['Current feedback path', 'Email delivery through backend'],
      ['Firestore inbox', 'Not enabled yet'],
      ['Admin CRUD', 'Deferred'],
    ],
  },
  {
    id: 'operations',
    title: 'Auth / Email / Billing Notes',
    summary: 'Read-only notes for currently wired systems and access behavior.',
  },
  {
    id: 'dangerous-actions',
    title: 'Dangerous Actions',
    summary: 'High-risk actions stay disabled until backend protection, audit, and job safeguards are in place.',
    danger: true,
    rows: [
      ['Enabled actions', 'None'],
      ['Required protection', 'Typed confirmation, backend admin check, audit log, and job record'],
    ],
  },
];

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

function formatBooleanLabel(value) {
  return value ? 'Enabled' : 'Disabled';
}

function StatusChip({ label, tone = 'neutral' }) {
  return <span className={`${styles.statusChip} ${styles[`statusChip${tone[0].toUpperCase()}${tone.slice(1)}`]}`}>{label}</span>;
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
    <main className={`fm-public-auth-shell ${styles.shell}`} aria-labelledby="admin-access-title">
      <section className={`fm-public-auth-shell__card ${styles.accessCard} ${status === 'denied' ? styles.accessDenied : ''}`}>
        <div className={styles.accessIcon} aria-hidden="true">
          <ShieldCheck size={24} strokeWidth={1.95} />
        </div>
        <div className={styles.accessCopy}>
          <p className={styles.eyebrow}>Owner tools</p>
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

function AdminKeyValueCard({ title, description, icon: Icon, rows = [] }) {
  return (
    <section className={styles.summaryCard} aria-label={title}>
      <div className={styles.summaryCardHeader}>
        <span className={styles.summaryCardIcon} aria-hidden="true">
          <Icon size={16} strokeWidth={2.1} />
        </span>
        <div>
          <h2 className={styles.summaryCardTitle}>{title}</h2>
          <p className={styles.summaryCardDescription}>{description}</p>
        </div>
      </div>
      <div className={styles.summaryRows}>
        {rows.map(([label, value]) => (
          <div className={styles.summaryRow} key={`${title}-${label}`}>
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}

function PremiumOverrideCard({
  actualPlanSummary,
  effectivePlanSummary,
  enabled,
  onToggle,
}) {
  const effectiveAccessLabel = enabled ? 'All premium-gated features are unlocked for this admin account.' : 'Premium gates behave normally so you can test the locked experience.';

  return (
    <section className={`${styles.summaryCard} ${enabled ? styles.summaryCardAccent : ''}`} aria-label="Premium access control">
      <div className={styles.summaryCardHeader}>
        <span className={styles.summaryCardIcon} aria-hidden="true">
          <Crown size={16} strokeWidth={2.1} />
        </span>
        <div>
          <h2 className={styles.summaryCardTitle}>Premium Access Control</h2>
          <p className={styles.summaryCardDescription}>Local admin-only testing control. This does not modify the real billing document.</p>
        </div>
      </div>

      <button
        type="button"
        className={styles.overrideToggle}
        onClick={() => onToggle(!enabled)}
        role="switch"
        aria-checked={enabled}
      >
        <span className={styles.overrideToggleCopy}>
          <span className={styles.overrideToggleTitle}>Premium access override</span>
          <span className={styles.overrideToggleDescription}>{effectiveAccessLabel}</span>
        </span>
        <span className={`${styles.overrideToggleTrack} ${enabled ? styles.overrideToggleTrackActive : ''}`} aria-hidden="true">
          <span className={styles.overrideToggleThumb} />
        </span>
      </button>

      <div className={styles.summaryRows}>
        <div className={styles.summaryRow}>
          <span>Actual billing plan</span>
          <strong>{actualPlanSummary?.isPremium ? actualPlanSummary.label : 'Free plan'}</strong>
        </div>
        <div className={styles.summaryRow}>
          <span>Effective app access</span>
          <strong>{enabled ? effectivePlanSummary?.label || 'Admin premium override' : 'Use actual billing access'}</strong>
        </div>
        <div className={styles.summaryRow}>
          <span>Admin access</span>
          <strong>Always allowed for verified admin accounts</strong>
        </div>
      </div>
    </section>
  );
}

function AdminSection({ section, defaultOpen = false }) {
  return (
    <details className={`${styles.section} ${section.danger ? styles.sectionDanger : ''}`} open={defaultOpen}>
      <summary className={styles.sectionSummary}>
        <span>
          <span className={styles.sectionTitle}>{section.title}</span>
          <span className={styles.sectionDescription}>{section.summary}</span>
        </span>
      </summary>
      <div className={styles.sectionBody}>
        {(section.rows || []).map(([label, value]) => (
          <div className={styles.metricRow} key={`${section.id}-${label}`}>
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
    </details>
  );
}

export default function AdminScreen({ action = null }) {
  const user = useAuthUser();
  const adminClaims = useAdminClaims();
  const adminClaimsStatus = useAdminClaimsStatus();
  const adminPremiumOverrideEnabled = useAdminPremiumOverrideEnabled();
  const setAdminPremiumOverrideEnabled = useSetAdminPremiumOverrideEnabledAction();
  const refreshAdminClaims = useRefreshAdminClaimsAction();
  const billingSubscription = useBillingSubscription();
  const planSummary = usePlanSummary();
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

    setAdminData((current) => ({ ...current, loading: true, error: '' }));
    void load();

    return () => {
      cancelled = true;
    };
  }, [adminClaims?.admin, adminClaimsStatus]);

  const overviewRows = useMemo(
    () => [
      ['Admin email', user?.email || 'Not available'],
      ['Admin UID', user?.uid || 'Not available'],
      ['Admin role', adminData.overview?.admin?.role || adminRole],
      ['Claim status', adminClaimsStatus || 'idle'],
      ['Authority source', 'Firebase custom claims'],
    ],
    [adminClaimsStatus, adminData.overview, adminRole, user?.email, user?.uid]
  );

  const backendRows = useMemo(
    () => [
      ['Backend admin APIs', adminData.overview?.system?.backendAdminApis || 'Loading'],
      ['Audit log collection', adminData.overview?.system?.adminAuditLogs === 'enabled' ? 'Enabled' : 'Loading'],
      ['Latest audit', formatLatestRecord(adminData.auditLogs)],
      ['Latest job', formatLatestRecord(adminData.jobRuns)],
      ['Functions region', adminData.overview?.system?.region || 'Not available'],
      ['Project ID', adminData.overview?.system?.projectId || 'Not available'],
    ],
    [adminData.auditLogs, adminData.jobRuns, adminData.overview]
  );

  const sections = useMemo(() => {
    return ADMIN_SECTIONS.map((section) => {
      if (section.id === 'system-health') {
        return {
          ...section,
          rows: [
            ['Auth store', 'Connected'],
            ['Admin claims', 'Read from the current ID token'],
            ['Backend admin APIs', adminData.overview?.system?.backendAdminApis || 'Loading'],
            ['Firestore admin collections', adminData.overview?.system?.adminAuditLogs === 'enabled' ? 'Enabled' : 'Loading'],
            ['Billing listener', actualPlanSummary?.isPremium ? 'Connected' : 'Free plan / no live premium access'],
            ['Premium override', formatBooleanLabel(adminPremiumOverrideEnabled)],
          ],
        };
      }

      if (section.id === 'jobs') {
        return {
          ...section,
          rows: [
            ['Collection', 'adminJobRuns'],
            ['Current records loaded', formatListCount(adminData.jobRuns)],
            ['Latest job', formatLatestRecord(adminData.jobRuns)],
            ['Write path', 'Backend only'],
          ],
        };
      }

      if (section.id === 'audit-log') {
        return {
          ...section,
          rows: [
            ['Collection', 'adminAuditLogs'],
            ['Current records loaded', formatListCount(adminData.auditLogs)],
            ['Latest audit', formatLatestRecord(adminData.auditLogs)],
            ['Write path', 'Backend only'],
            ['Normal user access', 'Never allowed'],
          ],
        };
      }

      if (section.id === 'operations') {
        return {
          ...section,
          rows: [
            ['Google auth', 'Repo wired'],
            ['Facebook auth', 'Repo wired; provider configuration is external'],
            ['Magic link', 'Backend email flow through Resend'],
            ['Billing', actualPlanSummary?.isPremium ? actualPlanSummary.label : 'Free plan'],
            ['Premium testing override', adminPremiumOverrideEnabled ? 'Enabled for this admin account' : 'Disabled'],
          ],
        };
      }

      return section;
    });
  }, [actualPlanSummary, adminData.auditLogs, adminData.jobRuns, adminData.overview, adminPremiumOverrideEnabled]);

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
        description="fitmacros is verifying your server-issued admin claim before opening owner tools."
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
        description="This area is limited to fitmacros owner admin accounts with server-issued custom claims."
        status="denied"
      />
    );
  }

  return (
    <main className={`fm-public-auth-shell ${styles.shell}`} aria-labelledby="admin-title">
      <section className={`fm-public-auth-shell__card ${styles.card}`}>
        <div className={styles.headerTopRow}>
          <div className={styles.headerActionSlot}>{action}</div>
          <Button
            type="button"
            variant="secondary"
            size="compact"
            onClick={handleRefresh}
            disabled={refreshing}
          >
            {refreshing ? 'Refreshing…' : 'Refresh Access'}
          </Button>
        </div>

        <header className={styles.hero}>
          <div className={styles.heroIcon} aria-hidden="true">
            <ShieldCheck size={30} strokeWidth={1.95} />
          </div>
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}>Owner tools</p>
            <h1 id="admin-title" className={styles.title}>Admin</h1>
            <p className={styles.description}>
              Protected fitmacros operations workspace for access control, support-safe monitoring, and future maintenance tooling.
            </p>
            <div className={styles.statusRow}>
              <StatusChip label={`Role: ${adminRole}`} tone="accent" />
              <StatusChip label={`Claims: ${adminClaimsStatus}`} tone="neutral" />
              <StatusChip label={actualPlanSummary?.isPremium ? `Actual: ${actualPlanSummary.label}` : 'Actual: Free plan'} tone="neutral" />
              <StatusChip label={adminPremiumOverrideEnabled ? 'Premium override on' : 'Premium override off'} tone={adminPremiumOverrideEnabled ? 'success' : 'warning'} />
            </div>
          </div>
        </header>

        <section className={styles.notice} aria-label="Admin implementation status">
          <strong>Phase 3 active.</strong> Admin backend authority, audit log reads, and job-run reads are wired.
          {adminData.loading ? ' Loading backend status…' : ''}
          {adminData.error ? ` ${adminData.error}` : ''}
        </section>

        <div className={styles.summaryGrid}>
          <AdminKeyValueCard
            title="Admin Identity"
            description="Server-verified claim details for the signed-in owner account."
            icon={ShieldCheck}
            rows={overviewRows}
          />
          <PremiumOverrideCard
            actualPlanSummary={actualPlanSummary}
            effectivePlanSummary={planSummary}
            enabled={adminPremiumOverrideEnabled}
            onToggle={setAdminPremiumOverrideEnabled}
          />
          <AdminKeyValueCard
            title="Backend Snapshot"
            description="Current status of the connected admin reads and backend surfaces."
            icon={Database}
            rows={backendRows}
          />
        </div>

        <section className={styles.calloutCard} aria-label="Owner guidance">
          <div className={styles.calloutIcon} aria-hidden="true">
            <Sparkles size={16} strokeWidth={2.1} />
          </div>
          <div className={styles.calloutCopy}>
            <h2 className={styles.calloutTitle}>How premium access behaves for admins</h2>
            <p className={styles.calloutDescription}>
              Verified admins always keep access to the Admin screen itself. The Premium access override only controls premium-gated app features so you can switch between full-access testing and real gate validation without changing the billing document.
            </p>
          </div>
        </section>

        <div className={styles.sections}>
          {sections.map((section, index) => (
            <AdminSection section={section} key={section.id} defaultOpen={index === 0} />
          ))}
        </div>

        <section className={`${styles.calloutCard} ${styles.calloutDanger}`} aria-label="High-risk actions status">
          <div className={styles.calloutIcon} aria-hidden="true">
            <TriangleAlert size={16} strokeWidth={2.1} />
          </div>
          <div className={styles.calloutCopy}>
            <h2 className={styles.calloutTitle}>Dangerous actions remain disabled</h2>
            <p className={styles.calloutDescription}>
              Destructive account, billing, and content operations should stay server-protected until typed confirmation, backend authorization checks, audit logging, and job records are all implemented together.
            </p>
          </div>
        </section>
      </section>
    </main>
  );
}
