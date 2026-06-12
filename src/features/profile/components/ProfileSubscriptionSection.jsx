import { useMemo, useState } from 'react';

import Button from '../../../components/ui/Button';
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

export default function ProfileSubscriptionSection() {
  const [expanded, setExpanded] = useState(false);
  const [busy, setBusy] = useState(false);
  const planSummary = usePlanSummary();
  const billingLoading = useBillingLoading();
  const setActiveTab = useSetActiveTabAction();
  const showFeedbackLoader = useShowFeedbackLoaderAction();
  const resolveFeedback = useResolveFeedbackAction();
  const isPremium = Boolean(planSummary?.isPremium);

  const fields = useMemo(() => {
    if (!isPremium) {
      return [
        { key: 'plan', label: 'Current plan', value: 'Free' },
      ];
    }

    return [
      { key: 'plan', label: 'Current plan', value: formatPlanLabel(planSummary) },
      { key: 'start', label: 'Start date', value: formatDate(planSummary.startedAt || planSummary.lastSyncedAt) },
      { key: 'billing', label: 'Next billing date', value: formatDate(planSummary.currentPeriodEnd) },
    ];
  }, [isPremium, planSummary]);

  function handleGoPremium() {
    setActiveTab('premium');
  }

  async function handleManageSubscription() {
    setBusy(true);
    showFeedbackLoader('Opening subscription settings...');

    const result = await (paddleBillingApi.createPremiumPortalSession?.() ?? Promise.resolve({
      url: '',
      error: 'Subscription settings are not ready yet.',
    }));

    if (!result.url) {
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

    window.location.assign(result.url);
  }

  return (
    <LogSectionCard
      icon={isPremium ? appIcons.premium.crown : appIcons.premium.free}
      iconColor={isPremium ? 'var(--premium)' : 'var(--accent)'}
      title="Subscription"
      metaText={isPremium ? 'Billing is managed securely through Paddle.' : 'Upgrade when you want premium planning tools.'}
      expanded={expanded}
      onToggle={() => setExpanded((current) => !current)}
      className={styles.section}
      bodyClassName={styles.body}
    >
      <div className={styles.grid}>
        {fields.map((field) => (
          <SummaryFieldCard key={field.key} label={field.label} value={field.value} />
        ))}
      </div>

      <div className={styles.actions}>
        {isPremium ? (
          <Button
            type="button"
            variant="secondary"
            onClick={handleManageSubscription}
            disabled={busy || billingLoading}
          >
            <appIcons.premium.settings size={15} strokeWidth={2.35} />
            <span>Manage subscription</span>
          </Button>
        ) : (
          <Button
            type="button"
            variant="premium"
            onClick={handleGoPremium}
            disabled={billingLoading}
          >
            <appIcons.premium.crown size={15} strokeWidth={2.65} />
            <span>Go Premium</span>
          </Button>
        )}
      </div>
    </LogSectionCard>
  );
}
