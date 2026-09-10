import { useState } from 'react';

import LogSectionCard from '../../../components/ui/LogSectionCard';
import { SummaryFieldCard } from '../../../components/ui/SummaryFieldSection';
import { appIcons } from '../../../components/ui/appIcons';
import billingService from '../../../platform/billing/billingService.web';
import {
  NATIVE_BILLING_COPY,
  getBillingRuntimePolicy,
  getNativeBillingUnavailableFeedback,
} from '../../../lib/billing/billingRuntime';
import {
  useBillingLoading,
  usePlanSummary,
} from '../../../stores/billingStore.selectors';
import {
  useResolveFeedbackAction,
  useShowFeedbackLoaderAction,
} from '../../../stores/uiStore.selectors';
import { feedbackToastMaster } from '../../../stores/uiStore.helpers';
import { trackEvent } from '../../../lib/observability/analytics';
import { analyticsEvents } from '../../../lib/observability/eventCatalog';
import { useProtectedNavigation } from '../../../navigation/protected/ProtectedNavigationContext';

import Button from '../../../components/ui/Button';
import styles from './ProfileSubscriptionSection.module.css';

const paddleBillingApi = billingService.implementation?.provider || {};

function toDate(value) {
  if (!value) return null;

  if (value instanceof Date) {
    return Number.isFinite(value.getTime()) ? value : null;
  }

  if (typeof value?.toDate === 'function') {
    const date = value.toDate();
    return Number.isFinite(date?.getTime?.()) ? date : null;
  }

  if (Number.isFinite(value?.seconds)) {
    const date = new Date(value.seconds * 1000);
    return Number.isFinite(date.getTime()) ? date : null;
  }

  if (typeof value === 'number') {
    const date = new Date(value);
    return Number.isFinite(date.getTime()) ? date : null;
  }

  const parsed = Date.parse(String(value || ''));
  return Number.isFinite(parsed) ? new Date(parsed) : null;
}

function formatDate(value) {
  const date = toDate(value);

  if (!date) {
    return '—';
  }

  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

function formatPlanLabel(planSummary = {}) {
  if (planSummary?.isAdminAccess || planSummary?.accessTier === 'admin') {
    return 'Admin';
  }

  if (planSummary?.isAdminOverride) {
    return 'Admin Simulation';
  }

  if (!planSummary?.isPremium) {
    return 'Free';
  }

  const interval = String(planSummary.billingInterval || '').trim().toLowerCase();
  const suffix = interval === 'annual' || interval === 'yearly'
    ? 'Annual'
    : interval === 'monthly'
      ? 'Monthly'
      : '';

  return ['Premium', suffix].filter(Boolean).join(' ');
}

function formatBillingInterval(planSummary = {}, billingPolicy = getBillingRuntimePolicy()) {
  if (planSummary?.isAdminAccess || planSummary?.accessTier === 'admin') {
    return 'Role-based access';
  }

  if (planSummary?.isAdminOverride) {
    return 'No billing attached';
  }

  if (!planSummary?.isPremium) {
    return 'Not billed';
  }

  if (billingPolicy?.isNativeBillingRuntime) {
    return 'Synced account access';
  }

  const interval = String(planSummary.billingInterval || '').trim().toLowerCase();

  if (interval === 'annual' || interval === 'yearly') {
    return 'Annual';
  }

  if (interval === 'monthly') {
    return 'Monthly';
  }

  return 'Synced from Paddle';
}

function formatStatus(planSummary = {}) {
  if (planSummary?.isAdminAccess || planSummary?.accessTier === 'admin') {
    return planSummary.label || 'Admin access';
  }

  if (planSummary?.isAdminOverride) {
    return planSummary.label || 'Admin premium simulation';
  }

  if (!planSummary?.isPremium) {
    return 'Standard access';
  }

  return planSummary.label || 'Premium active';
}

function formatAccessDate(planSummary = {}) {
  if (planSummary?.isAdminAccess || planSummary?.accessTier === 'admin') {
    return 'While Admin role is active';
  }

  if (planSummary?.isAdminOverride) {
    return 'Until the simulator changes';
  }

  if (!planSummary?.isPremium) {
    return 'Always available';
  }

  if (planSummary.trialEndsAt) {
    return `Trial ends ${formatDate(planSummary.trialEndsAt)}`;
  }

  if (planSummary.cancelAtPeriodEnd) {
    return `Access until ${formatDate(planSummary.currentPeriodEnd)}`;
  }

  return `Renews ${formatDate(planSummary.currentPeriodEnd)}`;
}


function buildSubscriptionMetaText({ isAdminAccess, isAdminOverride, isPremium, billingPolicy }) {
  if (isAdminAccess) {
    return 'Admin role access is active. This is not a Paddle subscription.';
  }

  if (isAdminOverride) {
    return 'Admin testing simulation is active for premium-gated access.';
  }

  if (isPremium) {
    return billingPolicy.canUsePaddlePortal
      ? 'Billing and access details for your premium plan.'
      : NATIVE_BILLING_COPY.activeDescription;
  }

  return billingPolicy.canUsePaddleCheckout
    ? 'Upgrade when you want premium planning tools.'
    : NATIVE_BILLING_COPY.description;
}

function buildSubscriptionFields({
  planSummary,
  busy,
  billingLoading,
  onGoPremium,
  onManageSubscription,
  billingPolicy = getBillingRuntimePolicy(),
}) {
  const isPremium = Boolean(planSummary?.isPremium);
  const isAdminAccess = Boolean(planSummary?.isAdminAccess || planSummary?.accessTier === 'admin');
  const isAdminOverride = Boolean(planSummary?.isAdminOverride);
  const hasManagedPremiumPlan = Boolean(isPremium && !isAdminAccess && !isAdminOverride);
  const isNativeBillingRuntime = Boolean(billingPolicy?.isNativeBillingRuntime);

  return [
    {
      key: 'plan',
      label: 'Current Plan',
      value: formatPlanLabel(planSummary),
    },
    {
      key: 'status',
      label: 'Status',
      value: formatStatus(planSummary),
      muted: !isPremium && !isAdminAccess && !isAdminOverride,
    },
    {
      key: 'billing',
      label: 'Billing Cycle',
      value: formatBillingInterval(planSummary, billingPolicy),
      muted: !isPremium && !isAdminAccess && !planSummary?.isAdminOverride,
    },
    {
      key: 'access',
      label: hasManagedPremiumPlan && planSummary?.cancelAtPeriodEnd ? 'Access' : 'Renewal',
      value: formatAccessDate(planSummary),
      muted: !isPremium && !isAdminAccess && !planSummary?.isAdminOverride,
    },
    {
      key: 'synced',
      label: 'Updated On',
      value: hasManagedPremiumPlan ? formatDate(planSummary?.lastSyncedAt) : isAdminAccess ? 'Admin role' : planSummary?.isAdminOverride ? 'Local admin simulation' : 'Not Connected',
      muted: (!hasManagedPremiumPlan && !isAdminAccess && !planSummary?.isAdminOverride) || (hasManagedPremiumPlan && !planSummary?.lastSyncedAt),
    },
    {
      key: 'manage',
      label: 'Manage Subscription',
      value: hasManagedPremiumPlan ? (
        <Button
          variant="plain"
          size="small"
          shape="rounded"
          className={styles.inlineLink}
          onClick={onManageSubscription}
          disabled={busy || billingLoading}
        >
          {isNativeBillingRuntime ? NATIVE_BILLING_COPY.manageLabel : 'Open Subscription Settings'}
        </Button>
      ) : (
        <Button
          variant="plain"
          size="small"
          shape="rounded"
          className={styles.inlineLink}
          onClick={onGoPremium}
          disabled={billingLoading}
        >
          View Plans
        </Button>
      ),
    },
  ];
}

export default function ProfileSubscriptionSection() {
  const [expanded, setExpanded] = useState(false);
  const [busy, setBusy] = useState(false);
  const planSummary = usePlanSummary();
  const billingLoading = useBillingLoading();
  const { navigateToTab } = useProtectedNavigation();
  const showFeedbackLoader = useShowFeedbackLoaderAction();
  const resolveFeedback = useResolveFeedbackAction();
  const billingPolicy = getBillingRuntimePolicy();
  const isPremium = Boolean(planSummary?.isPremium);
  const isAdminAccess = Boolean(planSummary?.isAdminAccess || planSummary?.accessTier === 'admin');
  const isAdminOverride = Boolean(planSummary?.isAdminOverride);
  const hasManagedPremiumPlan = Boolean(isPremium && !isAdminAccess && !isAdminOverride);

  function handleGoPremium() {
    navigateToTab('premium');
  }

  async function handleManageSubscription() {
    if (!billingPolicy.canUsePaddlePortal) {
      resolveFeedback(getNativeBillingUnavailableFeedback());
      return;
    }

    const portalWindow = window.open('about:blank', '_blank');

    if (!portalWindow) {
      resolveFeedback({
        variant: 'error',
        message: 'Allow pop-ups to open subscription settings.',
      });
      return;
    }

    portalWindow.opener = null;
    setBusy(true);
    showFeedbackLoader('Opening subscription settings...');

    const result = await (paddleBillingApi.createPremiumPortalSession?.() ?? Promise.resolve({
      url: '',
      error: 'Subscription settings are not ready yet.',
    }));

    if (!result.url) {
      portalWindow.close();
      setBusy(false);
      resolveFeedback({
        variant: 'error',
        message: result.error || feedbackToastMaster.subscriptionSettingsFailed.message,
      });
      return;
    }

    trackEvent(analyticsEvents.billingPortalOpened, {
      source: 'profile_subscription',
      destination: 'paddle_customer_portal',
    });

    portalWindow.location.href = result.url;
    setBusy(false);
    resolveFeedback({
      variant: 'success',
      message: 'Subscription settings opened.',
    });
  }

  const fields = buildSubscriptionFields({
    planSummary,
    busy,
    billingLoading,
    onGoPremium: handleGoPremium,
    onManageSubscription: handleManageSubscription,
    billingPolicy,
  });

  return (
    <LogSectionCard
      icon={isPremium ? appIcons.premium.crown : appIcons.premium.free}
      iconColor="var(--accent)"
      title="Subscription"
      metaText={buildSubscriptionMetaText({
        isAdminAccess,
        isAdminOverride,
        isPremium,
        billingPolicy,
      })}
      expanded={expanded}
      onToggle={() => setExpanded((current) => !current)}
      className={styles.section}
      bodyClassName={styles.body}
    >
      <div className={styles.grid}>
        {fields.map((field) => (
          <SummaryFieldCard
            key={field.key}
            label={field.label}
            value={field.value}
            muted={field.muted}
            className={field.key === 'manage' ? styles.manageField : ''}
          />
        ))}
      </div>
    </LogSectionCard>
  );
}
