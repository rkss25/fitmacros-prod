import { useMemo, useState } from 'react';
import { ShieldCheck } from 'lucide-react';

import Button from '../../components/ui/Button';
import {
  useAdminClaims,
  useAdminClaimsStatus,
  useAuthUser,
  useRefreshAdminClaimsAction,
} from '../../stores/authStore.selectors';
import { useSetActiveTabAction } from '../../stores/uiStore.selectors';
import styles from './AdminScreen.module.css';

const ADMIN_SECTIONS = [
  {
    id: 'overview',
    title: 'Admin Overview',
    summary: 'Verified account, role, and claim status.',
    rows: [
      ['Admin route', '/admin'],
      ['Authority source', 'Firebase Auth custom claims'],
      ['Screen mode', 'Single compact admin screen'],
    ],
  },
  {
    id: 'system-health',
    title: 'System Health',
    summary: 'Current frontend-visible operational status only.',
    rows: [
      ['Auth store', 'Connected'],
      ['Admin claims', 'Read from current ID token'],
      ['Backend admin APIs', 'Not connected yet'],
      ['Firestore admin collections', 'Not enabled yet'],
    ],
  },
  {
    id: 'user-lookup',
    title: 'User Lookup / Support',
    summary: 'Future safe support snapshot area. No private user data is exposed yet.',
    rows: [
      ['Lookup mode', 'Disabled until backend adminLookupUser exists'],
      ['Planned input', 'Email or UID'],
      ['Planned output', 'Support-safe user summary only'],
      ['Impersonation', 'Not enabled'],
    ],
  },
  {
    id: 'auto-log',
    title: 'Auto-log Maintenance',
    summary: 'Future backend-only maintenance tools for auto-log reconciliation.',
    rows: [
      ['Current state', 'Disabled'],
      ['Required first action', 'Backend dry-run runner'],
      ['All-user execute', 'Blocked until server-side safety is implemented'],
      ['Client-side loops', 'Not allowed'],
    ],
  },
  {
    id: 'jobs',
    title: 'Admin Jobs',
    summary: 'Future job history for maintenance and content operations.',
    rows: [
      ['Collection', 'adminJobRuns'],
      ['Current state', 'Not enabled yet'],
      ['Write path', 'Backend only'],
    ],
  },
  {
    id: 'audit-log',
    title: 'Admin Audit Log',
    summary: 'Future audit trail for admin reads and writes.',
    rows: [
      ['Collection', 'adminAuditLogs'],
      ['Current state', 'Not enabled yet'],
      ['Write path', 'Backend only'],
      ['Normal user access', 'Never allowed'],
    ],
  },
  {
    id: 'roadmap',
    title: 'Roadmap & Public Content',
    summary: 'Reserved for the future roadmap/content manager.',
    rows: [
      ['Current roadmap source', 'Static repo content'],
      ['Firestore content source', 'Not enabled yet'],
      ['Admin CRUD', 'Deferred'],
    ],
  },
  {
    id: 'feature-requests',
    title: 'Feature Requests',
    summary: 'Reserved for the future feedback and request manager.',
    rows: [
      ['Current feedback path', 'Email delivery through backend'],
      ['Firestore inbox', 'Not enabled yet'],
      ['Admin CRUD', 'Deferred'],
    ],
  },
  {
    id: 'operations',
    title: 'Auth / Email / Billing Operations',
    summary: 'Read-only notes for currently wired systems.',
    rows: [
      ['Google auth', 'Repo wired'],
      ['Facebook auth', 'Repo wired; Meta app status is external'],
      ['Magic link', 'Backend email flow through Resend'],
      ['Billing', 'Paddle integration present; no admin writes here'],
    ],
  },
  {
    id: 'dangerous-actions',
    title: 'Dangerous Actions',
    summary: 'High-risk actions stay disabled until backend protection exists.',
    rows: [
      ['Enabled actions', 'None'],
      ['Required protection', 'Typed confirmation, backend admin check, audit log, job record'],
    ],
    danger: true,
  },
];

function formatAdminRole(adminClaims) {
  if (!adminClaims?.admin) {
    return 'not admin';
  }

  return adminClaims.adminRole || 'owner';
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
        <div className={styles.accessIcon} aria-hidden="true">
          <ShieldCheck size={22} strokeWidth={1.9} />
        </div>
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

function AdminSection({ section, defaultOpen = false }) {
  return (
    <details className={`${styles.section} ${section.danger ? styles.dangerSection : ''}`} open={defaultOpen}>
      <summary className={styles.sectionSummary}>
        <span>
          <span className={styles.sectionTitle}>{section.title}</span>
          <span className={styles.sectionDescription}>{section.summary}</span>
        </span>
      </summary>
      <div className={styles.sectionBody}>
        {section.rows.map(([label, value]) => (
          <div className={styles.metricRow} key={`${section.id}-${label}`}>
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
    </details>
  );
}

export default function AdminScreen() {
  const user = useAuthUser();
  const adminClaims = useAdminClaims();
  const adminClaimsStatus = useAdminClaimsStatus();
  const refreshAdminClaims = useRefreshAdminClaimsAction();
  const [refreshing, setRefreshing] = useState(false);
  const adminRole = formatAdminRole(adminClaims);

  const overviewRows = useMemo(
    () => [
      ['Admin email', user?.email || 'not available'],
      ['Admin UID', user?.uid || 'not available'],
      ['Admin role', adminRole],
      ['Claim status', adminClaimsStatus || 'idle'],
      ['Access model', 'Firebase custom claims'],
    ],
    [adminClaimsStatus, adminRole, user?.email, user?.uid]
  );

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

  if (adminClaimsStatus === 'loading') {
    return (
      <AdminAccessMessage
        title="Checking admin access"
        description="fitmacros is verifying your admin claim before opening owner tools."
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

  const sections = [
    {
      ...ADMIN_SECTIONS[0],
      rows: overviewRows,
    },
    ...ADMIN_SECTIONS.slice(1),
  ];

  return (
    <main className={styles.screen} aria-labelledby="admin-title">
      <header className={styles.header}>
        <div>
          <p className={styles.eyebrow}>Owner tools</p>
          <h1 id="admin-title">Admin</h1>
          <p className={styles.headerCopy}>
            Compact operations screen for protected fitmacros support, monitoring, and maintenance work.
          </p>
        </div>
        <Button
          type="button"
          variant="secondary"
          size="compact"
          onClick={handleRefresh}
          disabled={refreshing}
        >
          {refreshing ? 'Refreshing…' : 'Refresh Access'}
        </Button>
      </header>

      <section className={styles.notice} aria-label="Admin implementation status">
        <strong>Phase 2 active:</strong> admin authority, protected route, and compact section shell are live.
        Backend admin APIs, audit collections, jobs, user lookup, and maintenance actions stay disabled until the next phases.
      </section>

      <div className={styles.sections}>
        {sections.map((section, index) => (
          <AdminSection section={section} key={section.id} defaultOpen={index === 0} />
        ))}
      </div>
    </main>
  );
}
