import { useState } from 'react';

import LogSectionCard from '../../../components/ui/LogSectionCard';
import { SummaryFieldCard } from '../../../components/ui/SummaryFieldSection';
import { appIcons } from '../../../components/ui/appIcons';
import * as paddleBillingApi from '../../../lib/firebase/paddleBilling';
import {
  useBillingLoading,
  usePlanSummary,
} from '../../../stores/billingStore.selectors';
import {
  useResolveFeedbackAction,
  useSetActiveTabAction,
  useShowFeedbackLoaderAction,
} from '../../../stores/uiStore.selectors';
import { feedbackToastMaster } from '../../../stores/uiStore.helpers';
import { trackEvent } from '../../../lib/observability/analytics';
import { analyticsEvents } from '../../../lib/observability/eventCatalog';

import styles from './ProfileSubscriptionSection.module.css';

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

function formatBillingInterval(planSummary = {}) {
  if (!planSummary?.isPremium) {
    return 'Not billed';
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
  if (!planSummary?.isPremium) {
    return 'Standard access';
  }

  return planSummary.label || 'Premium active';
}

function formatAccessDate(planSummary = {}) {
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

function buildSubscriptionFields({
  planSummary,
  busy,
  billingLoading,
  onGoPremium,
  onManageSubscription,
}) {
  const isPremium = Boolean(planSummary?.isPremium);

  return [
    {
      key: 'plan',
      label: 'Current plan',
      value: formatPlanLabel(planSummary),
    },
    {
      key: 'status',
      label: 'Status',
      value: formatStatus(planSummary),
      muted: !isPremium,
    },
    {
      key: 'billing',
      label: 'Billing cycle',
      value: formatBillingInterval(planSummary),
      muted: !isPremium,
    },
    {
      key: 'access',
      label: isPremium && planSummary?.cancelAtPeriodEnd ? 'Access' : 'Renewal',
      value: formatAccessDate(planSummary),
      muted: !isPremium,
    },
    {
      key: 'synced',
      label: 'Paddle sync',
      value: isPremium ? formatDate(planSummary?.lastSyncedAt) : 'Not connected',
      muted: !isPremium || !planSummary?.lastSyncedAt,
    },
    {
      key: 'manage',
      label: 'Manage subscription',
      value: isPremium ? (
        <button
          type="button"
          className={styles.inlineLink}
          onClick={onManageSubscription}
          disabled={busy || billingLoading}
        >
          Open Paddle portal
        </button>
      ) : (
        <button
          type="button"
          className={styles.inlineLink}
          onClick={onGoPremium}
          disabled={billingLoading}
        >
          View plans
        </button>
      ),
    },
  ];
}

export default function ProfileSubscriptionSection() {
  const [expanded, setExpanded] = useState(false);
  const [busy, setBusy] = useState(false);
  const planSummary = usePlanSummary();
  const billingLoading = useBillingLoading();
  const setActiveTab = useSetActiveTabAction();
  const showFeedbackLoader = useShowFeedbackLoaderAction();
  const resolveFeedback = useResolveFeedbackAction();
  const isPremium = Boolean(planSummary?.isPremium);

  function handleGoPremium() {
    setActiveTab('premium');
  }

  async function handleManageSubscription() {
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
  });

  return (
    <LogSectionCard
      icon={isPremium ? appIcons.premium.crown : appIcons.premium.free}
      iconColor={isPremium ? 'var(--premium)' : 'var(--accent)'}
      title="Subscription"
      metaText={isPremium ? 'Billing and access details synced from Paddle.' : 'Upgrade when you want premium planning tools.'}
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
