import { appIcons } from '../../components/ui/appIcons';
import { useEffect, useMemo, useRef, useState } from 'react';

import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import billingService from '../../platform/billing/billingService.web';
import {
  NATIVE_BILLING_COPY,
  getBillingRuntimePolicy,
  getNativeBillingUnavailableFeedback,
} from '../../lib/billing/billingRuntime';
import { auth } from '../../lib/firebase/client';
import {
  usePlanSummary,
  useRefreshBillingSnapshotAction,
} from '../../stores/billingStore.selectors';
import {
  useResolveFeedbackAction,
  useShowFeedbackLoaderAction,
} from '../../stores/uiStore.selectors';
import { feedbackToastMaster } from '../../stores/uiStore.helpers';
import { trackEvent } from '../../lib/observability/analytics';
import { analyticsEvents } from '../../lib/observability/eventCatalog';

import screenStyles from '../../components/layout/ScreenScaffold.module.css';
import styles from './PremiumPlansScreen.module.css';

const paddleBillingApi = billingService.implementation?.provider || {};

async function unavailableNativeBillingOperation() {
  return {
    ok: false,
    error: 'Native billing is owned by the Expo native billing adapter and is not available in this web screen.',
    plans: [],
  };
}

const fetchRevenueCatNativeOfferings = unavailableNativeBillingOperation;
const purchaseRevenueCatNativePackage = unavailableNativeBillingOperation;
const restoreRevenueCatNativePurchases = unavailableNativeBillingOperation;

const MONTHLY_PRICE = '$4.99';
const ANNUAL_PRICE = '$39.99';
const ONE_TIME_TRIAL_LABEL = 'one 14-day trial';
const PREMIUM_SYNC_DELAY_MS = 2500;
const PREMIUM_SYNC_MAX_ATTEMPTS = 12;
const PREMIUM_SYNC_STALE_MS = 12 * 60 * 60 * 1000;
const PREMIUM_SYNC_SESSION_PREFIX = 'fitmacros:premium-sync:';

const PREMIUM_BENEFITS = [
  'Full history and insights ranges for deeper progress review',
  'Advanced charts and pattern analysis for smarter decisions',
  'Projection simulator and PDF reports for plan testing',
  'Unlimited saved meals for faster repeat logging',
  'Auto-log recurring meals when your routine repeats',
  'Ad-free tracking with fewer distractions',
];

const FREE_BENEFITS = [
  'Daily macro dashboard for calories, protein, carbs, and fat',
  'Quick Log and everyday logging tools for fast entries',
  'One week of history, insights, and adherence tracking',
  'Saved meal templates up to the free limit',
  'History adjustments for filtered dates',
];

const PLAN_OPTIONS = [
  {
    key: 'monthly',
    title: 'Monthly',
    price: MONTHLY_PRICE,
    cadence: '/ month',
    tagline: 'Flexible',
  },
  {
    key: 'annual',
    title: 'Annual',
    price: ANNUAL_PRICE,
    cadence: '/ year',
    tagline: 'Recommended',
    highlighted: true,
  },
];

function timestampToMillis(value) {
  if (!value) {
    return 0;
  }

  if (typeof value.toMillis === 'function') {
    return Number(value.toMillis()) || 0;
  }

  if (value instanceof Date) {
    return value.getTime();
  }

  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : 0;
  }

  if (typeof value === 'object') {
    const seconds = Number(value.seconds ?? value._seconds);
    const nanoseconds = Number(value.nanoseconds ?? value._nanoseconds ?? 0);

    if (Number.isFinite(seconds)) {
      return seconds * 1000 + Math.floor((Number.isFinite(nanoseconds) ? nanoseconds : 0) / 1_000_000);
    }
  }

  const parsed = Date.parse(String(value));
  return Number.isFinite(parsed) ? parsed : 0;
}

function formatAccessDate(value) {
  const millis = timestampToMillis(value);

  if (!millis) {
    return '';
  }

  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(millis));
}

function shouldSyncPremiumState(planSummary) {
  if (planSummary?.isAdminAccess || planSummary?.accessTier === 'admin') {
    return false;
  }

  if (!planSummary?.paddleCustomerId && !planSummary?.paddleSubscriptionId && !planSummary?.isPremium) {
    return false;
  }

  const nowMs = Date.now();
  const lastSyncMs = timestampToMillis(planSummary.lastPaddleSyncAt || planSummary.lastSyncedAt);
  const expiresMs = timestampToMillis(
    planSummary.accessExpiresAt || planSummary.currentPeriodEnd || planSummary.trialEndsAt
  );

  if (!lastSyncMs || nowMs - lastSyncMs > PREMIUM_SYNC_STALE_MS) {
    return true;
  }

  return Boolean(expiresMs && nowMs >= expiresMs - PREMIUM_SYNC_STALE_MS);
}

function buildPremiumPageModel(planSummary, billingPolicy = getBillingRuntimePolicy()) {
  const isAdminAccess = Boolean(planSummary?.isAdminAccess || planSummary?.accessTier === 'admin');
  const isAdminOverride = Boolean(planSummary?.isAdminOverride);
  const isPremium = Boolean(planSummary?.isPremium);
  const status = String(planSummary?.accessStatus || planSummary?.status || '').trim().toLowerCase();
  const trialUsed = Boolean(planSummary?.trialUsed);
  const trialEligible = !trialUsed;
  const isNativeBillingRuntime = Boolean(billingPolicy?.isNativeBillingRuntime);
  const canStartNativePurchase = Boolean(billingPolicy?.canStartNativePurchase);
  const nativeCheckoutUnavailable = isNativeBillingRuntime && !canStartNativePurchase;
  const nativeBillingDescription = nativeCheckoutUnavailable
    ? NATIVE_BILLING_COPY.unavailableDescription
    : NATIVE_BILLING_COPY.description;
  const nativeCheckoutTitle = nativeCheckoutUnavailable ? NATIVE_BILLING_COPY.unavailableTitle : 'Start Premium in the app';
  const isTrialing = isPremium && status === 'trialing';
  const isPastDue = isPremium && status === 'past_due';
  const isEnding = isPremium && Boolean(planSummary?.cancelAtPeriodEnd);
  const accessDate = formatAccessDate(planSummary?.accessExpiresAt || planSummary?.currentPeriodEnd || planSummary?.trialEndsAt);
  const checkoutLabel = trialEligible ? 'Start trial' : 'Subscribe';
  const checkoutDescription = trialEligible
    ? `New Premium subscribers get ${ONE_TIME_TRIAL_LABEL}. After that, checkout continues as the paid plan you selected unless you cancel first.`
    : 'Your one-time trial has already been used. You can still subscribe anytime without starting another free trial.';

  if (isAdminAccess) {
    return {
      isAdminAccess,
      isAdminOverride: false,
      isPremium: true,
      hasManagedPremiumPlan: false,
      checkoutDisabled: true,
      billingNotice: '',
      trialUsed,
      trialEligible,
      heroTitle: 'Admin access active',
      heroDescription: 'Your server-issued Admin role includes full fitmacros access for verification and operations. This is role-based access, not a Paddle subscription.',
      statusLabel: 'Admin',
      statusDescription: 'Full access is granted by Admin role.',
      pricingDescription: 'Pricing remains visible for reference and QA. Admin access does not create, change, or require a Paddle subscription.',
      ctaTitle: 'Admin access is already active',
      ctaDescription: 'Use the Admin simulator when you need to verify the Free or Premium user experience. Actual mode keeps your Admin role access active.',
      checkoutLabel: 'Admin',
    };
  }

  if (isAdminOverride) {
    return {
      isAdminAccess: false,
      isAdminOverride,
      isPremium,
      hasManagedPremiumPlan: false,
      checkoutDisabled: nativeCheckoutUnavailable,
      billingNotice: isNativeBillingRuntime ? nativeBillingDescription : '',
      trialUsed,
      trialEligible,
      heroTitle: 'Admin premium simulation is active',
      heroDescription: 'The frontend is temporarily showing the Premium user experience for this Admin session. This does not change billing, Paddle, or backend entitlement documents.',
      statusLabel: 'Premium simulation',
      statusDescription: 'Frontend verification mode only.',
      pricingDescription: checkoutDescription,
      ctaTitle: 'Premium checkout preview',
      ctaDescription: checkoutDescription,
      checkoutLabel: isNativeBillingRuntime ? NATIVE_BILLING_COPY.actionLabel : checkoutLabel,
    };
  }

  if (isTrialing) {
    return {
      isAdminAccess: false,
      isAdminOverride,
      isPremium,
      hasManagedPremiumPlan: true,
      checkoutDisabled: nativeCheckoutUnavailable,
      billingNotice: isNativeBillingRuntime ? (nativeCheckoutUnavailable ? nativeBillingDescription : NATIVE_BILLING_COPY.activeDescription) : '',
      trialUsed: true,
      trialEligible: false,
      heroTitle: 'Premium trial active',
      heroDescription: accessDate
        ? `Your Premium trial is active until ${accessDate}. If you keep the plan, billing starts after the trial period.`
        : 'Your Premium trial is active. If you keep the plan, billing starts after the trial period.',
      statusLabel: 'Trial active',
      statusDescription: accessDate ? `Trial ends ${accessDate}.` : 'Trial end is controlled by Paddle billing.',
      pricingDescription: isNativeBillingRuntime
        ? NATIVE_BILLING_COPY.activeDescription
        : 'Pricing stays visible for reference. Manage your subscription in Paddle if you need to cancel before billing starts.',
      ctaTitle: 'Manage your trial',
      ctaDescription: isNativeBillingRuntime
        ? NATIVE_BILLING_COPY.activeDescription
        : 'Open subscription settings to cancel, review payment details, or manage the plan before the trial converts.',
      checkoutLabel: isNativeBillingRuntime ? NATIVE_BILLING_COPY.restoreLabel : 'Manage subscription',
    };
  }

  if (isPremium) {
    return {
      isAdminAccess: false,
      isAdminOverride,
      isPremium,
      hasManagedPremiumPlan: true,
      checkoutDisabled: nativeCheckoutUnavailable,
      billingNotice: isNativeBillingRuntime ? (nativeCheckoutUnavailable ? nativeBillingDescription : NATIVE_BILLING_COPY.activeDescription) : '',
      trialUsed,
      trialEligible: false,
      heroTitle: isPastDue ? 'Premium billing needs attention' : isEnding ? 'Premium access ending' : 'Your Premium plan is active',
      heroDescription: isPastDue
        ? 'Premium access is temporarily available during the billing grace window. Please update your payment method to avoid losing Premium features.'
        : isEnding && accessDate
          ? `Premium remains available until ${accessDate}. You can manage or restart billing from this page.`
          : 'You have full ranges, automation, planning tools, exports, and an ad-free tracker.',
      statusLabel: isPastDue ? 'Payment issue' : isEnding ? 'Ending soon' : 'Premium active',
      statusDescription: isNativeBillingRuntime
        ? 'Premium access is synced to this account.'
        : accessDate ? `Access through ${accessDate}.` : 'Premium status is managed by Paddle.',
      pricingDescription: isNativeBillingRuntime
        ? NATIVE_BILLING_COPY.activeDescription
        : 'Pricing stays visible so you can compare plans. Billing changes are handled securely through Paddle.',
      ctaTitle: 'Manage Premium',
      ctaDescription: isNativeBillingRuntime
        ? NATIVE_BILLING_COPY.activeDescription
        : 'Open subscription settings to update billing, cancel, or review your current plan.',
      checkoutLabel: isNativeBillingRuntime ? NATIVE_BILLING_COPY.restoreLabel : 'Manage subscription',
    };
  }

  return {
    isAdminAccess: false,
    isAdminOverride,
    isPremium,
    hasManagedPremiumPlan: false,
    checkoutDisabled: nativeCheckoutUnavailable,
    billingNotice: isNativeBillingRuntime ? nativeBillingDescription : '',
    trialUsed,
    trialEligible,
    heroTitle: 'Go Premium',
    heroDescription: trialEligible
      ? 'Keep the core tracker free. Upgrade when you want deeper history, stronger insights, repeat-meal automation, planning tools, and exports.'
      : 'Premium is available whenever you want deeper history, automation, planning tools, exports, and an ad-free tracker.',
    statusLabel: trialEligible ? 'Trial available' : 'Trial already used',
    statusDescription: isNativeBillingRuntime
      ? nativeBillingDescription
      : trialEligible
        ? `Eligible for ${ONE_TIME_TRIAL_LABEL}.`
        : 'Next checkout starts as a paid Premium subscription.',
    pricingDescription: isNativeBillingRuntime ? nativeBillingDescription : checkoutDescription,
    ctaTitle: isNativeBillingRuntime ? nativeCheckoutTitle : trialEligible ? 'Start Premium with your one-time trial' : 'Subscribe to Premium',
    ctaDescription: isNativeBillingRuntime
      ? `${nativeBillingDescription} ${NATIVE_BILLING_COPY.syncNotice}`
      : trialEligible
        ? `Try Premium with ${ONE_TIME_TRIAL_LABEL}, then continue on the paid plan you selected unless you cancel first.`
        : 'Your trial was already used on this account. You can continue with Premium by subscribing without another trial.',
    checkoutLabel: isNativeBillingRuntime ? NATIVE_BILLING_COPY.actionLabel : checkoutLabel,
  };
}


function getNativePlanNote(nativeBillingState, plan) {
  if (nativeBillingState.status === 'loading') {
    return 'Loading native app pricing...';
  }

  if (nativeBillingState.status === 'error') {
    return nativeBillingState.error || 'Native app pricing is unavailable right now.';
  }

  if (plan?.trialLabel) {
    return `Includes trial eligibility handled by the native store: ${plan.trialLabel}.`;
  }

  return 'Trial eligibility and purchase confirmation are handled by the native store.';
}

function getNativePurchaseSuccessMessage(result) {
  if (result?.entitlementSummary?.entitlementActive) {
    return 'Native purchase confirmed. Refreshing fitmacros access now.';
  }

  return 'Native purchase completed. Account access may finish syncing after the entitlement sync phase.';
}

function getNativeRestoreSuccessMessage(result) {
  if (result?.entitlementSummary?.entitlementActive) {
    return 'Purchases restored. Refreshing fitmacros access now.';
  }

  return 'Restore completed. No active Premium purchase was found for this account.';
}

export default function PremiumPlansScreen() {
  const [busyPlan, setBusyPlan] = useState('');
  const [billingSyncing, setBillingSyncing] = useState(false);
  const [nativeBillingState, setNativeBillingState] = useState({
    status: 'idle',
    plans: [],
    error: '',
  });
  const syncAttemptedRef = useRef(false);

  useEffect(() => {
    trackEvent(analyticsEvents.premiumViewed, {
      pathname: '/premium',
    });
  }, []);

  const planSummary = usePlanSummary();
  const refreshBillingSnapshot = useRefreshBillingSnapshotAction();
  const showFeedbackLoader = useShowFeedbackLoaderAction();
  const resolveFeedback = useResolveFeedbackAction();
  const billingPolicy = useMemo(() => getBillingRuntimePolicy(), []);
  const pageModel = useMemo(() => buildPremiumPageModel(planSummary, billingPolicy), [billingPolicy, planSummary]);
  const pricingPlans = useMemo(() => (
    billingPolicy.isNativeBillingRuntime && nativeBillingState.plans.length ? nativeBillingState.plans : PLAN_OPTIONS
  ), [billingPolicy.isNativeBillingRuntime, nativeBillingState.plans]);
  const nativePricingPending = billingPolicy.isNativeBillingRuntime && nativeBillingState.status !== 'ready';


  useEffect(() => {
    if (!billingPolicy.isNativeBillingRuntime) {
      return undefined;
    }

    const uid = auth.currentUser?.uid || '';
    let cancelled = false;

    setNativeBillingState({
      status: 'loading',
      plans: [],
      error: '',
    });

    fetchRevenueCatNativeOfferings({ appUserId: uid })
      .then((result) => {
        if (cancelled) {
          return;
        }

        if (!result.ok) {
          setNativeBillingState({
            status: 'error',
            plans: [],
            error: result.message || 'Native Premium options are temporarily unavailable.',
          });
          return;
        }

        setNativeBillingState({
          status: 'ready',
          plans: result.plans || [],
          error: '',
        });
      })
      .catch(() => {
        if (!cancelled) {
          setNativeBillingState({
            status: 'error',
            plans: [],
            error: 'Native Premium options are temporarily unavailable.',
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [billingPolicy.isNativeBillingRuntime]);

  useEffect(() => {
    const uid = auth.currentUser?.uid || '';

    if (!uid || syncAttemptedRef.current || !shouldSyncPremiumState(planSummary)) {
      return undefined;
    }

    const sessionKey = `${PREMIUM_SYNC_SESSION_PREFIX}${uid}`;

    try {
      if (window.sessionStorage?.getItem(sessionKey) === '1') {
        return undefined;
      }
      window.sessionStorage?.setItem(sessionKey, '1');
    } catch {
      // Session storage is best-effort only.
    }

    let cancelled = false;
    syncAttemptedRef.current = true;
    setBillingSyncing(true);

    paddleBillingApi.syncPaddleBillingState?.()
      .then(() => refreshBillingSnapshot(uid))
      .catch(() => null)
      .finally(() => {
        if (!cancelled) {
          setBillingSyncing(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [planSummary, refreshBillingSnapshot]);

  async function pollPremiumEntitlement() {
    const uid = auth.currentUser?.uid || '';

    if (!uid) {
      return false;
    }

    for (let attempt = 0; attempt < PREMIUM_SYNC_MAX_ATTEMPTS; attempt += 1) {
      const nextSubscription = await refreshBillingSnapshot(uid);

      if (nextSubscription?.plan === 'premium') {
        return true;
      }

      await new Promise((resolve) => {
        window.setTimeout(resolve, PREMIUM_SYNC_DELAY_MS);
      });
    }

    return false;
  }


  async function refreshBillingAfterNativeResult() {
    const uid = auth.currentUser?.uid || '';

    if (!uid) {
      return null;
    }

    try {
      return await refreshBillingSnapshot(uid);
    } catch {
      return null;
    }
  }

  async function handleNativePurchase(billingInterval) {
    if (!billingPolicy.canStartNativePurchase || nativePricingPending) {
      resolveFeedback(getNativeBillingUnavailableFeedback());
      return;
    }

    const uid = auth.currentUser?.uid || '';

    if (!uid) {
      resolveFeedback({
        variant: 'error',
        message: 'Sign in before starting native checkout.',
      });
      return;
    }

    setBusyPlan(billingInterval);
    showFeedbackLoader('Opening native checkout...');

    const result = await purchaseRevenueCatNativePackage({
      interval: billingInterval,
      appUserId: uid,
    });

    setBusyPlan('');

    if (!result.ok) {
      resolveFeedback({
        variant: result.cancelled ? 'info' : 'error',
        message: result.message || (result.cancelled ? 'Purchase was cancelled.' : 'Native purchase could not be completed.'),
      });
      return;
    }

    showFeedbackLoader('Refreshing premium access...');
    await refreshBillingAfterNativeResult();

    trackEvent(analyticsEvents.purchaseCompleted, {
      source: 'revenuecat_native_checkout',
      plan: 'premium',
      billingInterval,
      entitlementActive: Boolean(result.entitlementSummary?.entitlementActive),
    });

    resolveFeedback({
      variant: 'success',
      message: getNativePurchaseSuccessMessage(result),
    });
  }

  async function handleRestoreNativePurchases() {
    if (!billingPolicy.isNativeBillingRuntime) {
      return;
    }

    if (!billingPolicy.canStartNativePurchase) {
      resolveFeedback(getNativeBillingUnavailableFeedback());
      return;
    }

    const uid = auth.currentUser?.uid || '';

    if (!uid) {
      resolveFeedback({
        variant: 'error',
        message: 'Sign in before restoring purchases.',
      });
      return;
    }

    setBusyPlan('restore');
    showFeedbackLoader('Restoring purchases...');

    const result = await restoreRevenueCatNativePurchases({ appUserId: uid });

    setBusyPlan('');

    if (!result.ok) {
      resolveFeedback({
        variant: 'error',
        message: result.message || 'Purchases could not be restored right now.',
      });
      return;
    }

    await refreshBillingAfterNativeResult();

    resolveFeedback({
      variant: result.entitlementSummary?.entitlementActive ? 'success' : 'info',
      message: getNativeRestoreSuccessMessage(result),
    });
  }

  async function handleStartCheckout(billingInterval) {
    if (billingPolicy.isNativeBillingRuntime) {
      await handleNativePurchase(billingInterval);
      return;
    }

    if (!billingPolicy.canUsePaddleCheckout) {
      resolveFeedback(getNativeBillingUnavailableFeedback());
      return;
    }

    setBusyPlan(billingInterval);
    showFeedbackLoader(pageModel.trialEligible ? 'Opening trial checkout...' : 'Opening checkout...');

    const result = await (paddleBillingApi.openPremiumCheckout?.({
      billingInterval,
      onCompleted: async () => {
        showFeedbackLoader('Syncing premium access...');

        trackEvent(analyticsEvents.purchaseCompleted, {
          source: 'paddle_checkout',
          plan: 'premium',
        });

        await paddleBillingApi.syncPaddleBillingState?.();
        const activated = await pollPremiumEntitlement();

        setBusyPlan('');
        resolveFeedback(
          activated
            ? feedbackToastMaster.premiumUpgradeActivated
            : feedbackToastMaster.premiumUpgradeDelayed
        );
      },
      onClosed: () => {
        setBusyPlan('');
      },
      onError: () => {
        resolveFeedback({
          variant: 'error',
          message: feedbackToastMaster.checkoutFailed.message,
        });
      },
    }) ?? Promise.resolve({ opened: false, error: 'Premium checkout is not ready yet.' }));

    if (!result.opened) {
      setBusyPlan('');
      resolveFeedback({
        variant: 'error',
        message: result.error || feedbackToastMaster.checkoutFailed.message,
      });
      return;
    }

    trackEvent(analyticsEvents.checkoutStarted, {
      source: 'premium_plans',
      destination: 'paddle_checkout',
      billingInterval,
      checkoutMode: result.checkoutMode || '',
      trialEligible: Boolean(result.trialEligible),
    });
  }

  async function handleManageSubscription() {
    if (billingPolicy.isNativeBillingRuntime) {
      await handleRestoreNativePurchases();
      return;
    }

    if (!billingPolicy.canUsePaddlePortal) {
      resolveFeedback(getNativeBillingUnavailableFeedback());
      return;
    }

    setBusyPlan('manage');
    showFeedbackLoader('Opening subscription settings...');

    const result = await (paddleBillingApi.createPremiumPortalSession?.() ?? Promise.resolve({ url: '', error: 'Subscription settings are not ready yet.' }));

    if (!result.url) {
      setBusyPlan('');
      resolveFeedback({
        variant: 'error',
        message: result.error || feedbackToastMaster.subscriptionSettingsFailed.message,
      });
      return;
    }

    trackEvent(analyticsEvents.billingPortalOpened, {
      source: 'premium_plans',
      destination: 'paddle_customer_portal',
    });

    window.location.assign(result.url);
  }

  return (
    <section className={screenStyles.pageNoTop}>
      <div className={styles.screen}>
        <Card padding="0" variant="subtle" className={styles.sectionCard}>
          <SectionIntro
            icon={appIcons.premium.crown}
            title={pageModel.heroTitle}
            titleAs="h1"
            description={pageModel.heroDescription}
          />

          <div className={styles.statusGrid}>
            <StatusPanel
              label="Access"
              value={pageModel.statusLabel}
              description={pageModel.statusDescription}
            />
            <StatusPanel
              label="Trial"
              value={pageModel.trialUsed ? 'Used' : 'Available'}
              description={pageModel.trialUsed ? 'One trial per account.' : `Includes ${ONE_TIME_TRIAL_LABEL}.`}
            />
          </div>

          {pageModel.billingNotice ? (
            <p className={styles.billingNotice}>{pageModel.billingNotice}</p>
          ) : null}

          {pageModel.hasManagedPremiumPlan ? (
            <div className={styles.activePlanActions}>
              <Button
                variant="bordered"
                onClick={handleManageSubscription}
                disabled={busyPlan === 'manage' || busyPlan === 'restore' || Boolean(pageModel.checkoutDisabled)}
                fullWidth
              >
                <appIcons.premium.settings size={15} strokeWidth={2.35} />
                <span>{busyPlan === 'manage' || busyPlan === 'restore' ? (billingPolicy.isNativeBillingRuntime ? 'Restoring...' : 'Opening...') : pageModel.checkoutLabel}</span>
              </Button>
              <p className={styles.inlineNote}>
                {billingSyncing
                  ? 'Checking your latest billing status...'
                  : billingPolicy.canUsePaddlePortal
                    ? 'Billing changes are handled securely and reflected back in fitmacros.'
                    : NATIVE_BILLING_COPY.activeDescription}
              </p>
            </div>
          ) : null}
        </Card>

        <Card padding="0" variant="subtle" className={styles.sectionCard}>
          <SectionIntro
            icon={appIcons.more.pricing}
            titleAs="h2"
            title="Pricing"
            description={pageModel.pricingDescription}
          />

          <div className={styles.pricingGrid}>
            {pricingPlans.map((plan) => (
              <PlanCard
                key={plan.key}
                plan={plan}
                busy={busyPlan === plan.key || busyPlan === 'manage'}
                disabled={Boolean(busyPlan) || Boolean(pageModel.checkoutDisabled) || nativePricingPending}
                actionLabel={pageModel.checkoutLabel}
                planNote={billingPolicy.isNativeBillingRuntime ? getNativePlanNote(nativeBillingState, plan) : undefined}
                onStart={pageModel.hasManagedPremiumPlan ? handleManageSubscription : () => handleStartCheckout(plan.key)}
              />
            ))}
          </div>
        </Card>

        <Card padding="0" variant="subtle" className={styles.sectionCard}>
          <SectionIntro
            icon={appIcons.premium.checklist}
            titleAs="h2"
            title="What you get"
            description="Free covers the real daily workflow. Premium adds depth, automation, planning, and fewer limits when fitmacros becomes part of your routine."
          />

          <div className={styles.benefitGroups}>
            <BenefitGroup title="Premium" items={PREMIUM_BENEFITS} premium />
            <BenefitGroup title="Free" items={FREE_BENEFITS} />
          </div>
        </Card>

        <Card padding="0" variant="subtle" className={styles.sectionCard}>
          <SectionIntro
            icon={appIcons.premium.crown}
            titleAs="h2"
            title={pageModel.ctaTitle}
            description={pageModel.ctaDescription}
          />

          <div className={styles.trialActions}>
            <Button
              variant={pageModel.hasManagedPremiumPlan ? 'bordered' : 'premium'}
              onClick={pageModel.checkoutDisabled ? undefined : pageModel.hasManagedPremiumPlan ? handleManageSubscription : () => handleStartCheckout('monthly')}
              disabled={Boolean(busyPlan) || Boolean(pageModel.checkoutDisabled) || (billingPolicy.isNativeBillingRuntime && nativePricingPending && !pageModel.hasManagedPremiumPlan)}
              fullWidth
            >
              {pageModel.hasManagedPremiumPlan ? (
                <appIcons.premium.settings size={15} strokeWidth={2.35} />
              ) : (
                <appIcons.premium.checkout size={15} strokeWidth={2.55} />
              )}
              <span>{busyPlan ? (billingPolicy.isNativeBillingRuntime ? 'Processing...' : 'Opening...') : pageModel.checkoutLabel}</span>
            </Button>

            {billingPolicy.isNativeBillingRuntime ? (
              <Button
                variant="bordered"
                onClick={handleRestoreNativePurchases}
                disabled={Boolean(busyPlan) || Boolean(pageModel.checkoutDisabled)}
                fullWidth
              >
                <appIcons.premium.settings size={15} strokeWidth={2.35} />
                <span>{busyPlan === 'restore' ? 'Restoring...' : NATIVE_BILLING_COPY.restoreLabel}</span>
              </Button>
            ) : null}

            {billingPolicy.isNativeBillingRuntime && nativeBillingState.error ? (
              <p className={styles.inlineNote}>{nativeBillingState.error}</p>
            ) : null}
          </div>
        </Card>
      </div>
    </section>
  );
}

function SectionIntro({ icon: Icon, title, description, titleAs: TitleTag = 'h2' }) {
  return (
    <div className={styles.sectionIntro}>
      <span className={styles.sectionIcon} aria-hidden="true">
        <Icon size={30} strokeWidth={2.65} />
      </span>
      <div className={styles.sectionCopy}>
        <TitleTag className={styles.sectionTitle}>{title}</TitleTag>
        {description ? <p className={styles.sectionDescription}>{description}</p> : null}
      </div>
    </div>
  );
}

function StatusPanel({ label, value, description }) {
  return (
    <div className={styles.statusPanel}>
      <span className={styles.statusLabel}>{label}</span>
      <span className={styles.statusValue}>{value}</span>
      <span className={styles.statusDescription}>{description}</span>
    </div>
  );
}

function PlanCard({ plan, busy, disabled, actionLabel, planNote = 'Trial eligibility is checked securely before checkout.', onStart }) {
  return (
    <div className={`${styles.planCard}${plan.highlighted ? ` ${styles.planCardRecommended}` : ''}`}>
      <div className={styles.planHeader}>
        <div className={styles.planTitle}>{plan.title}</div>
        <div className={plan.highlighted ? styles.recommendedLabel : styles.planTagline}>{plan.tagline}</div>
      </div>

      <div className={styles.priceRow}>
        <span className={styles.planPrice}>{plan.price}</span>
        <span className={styles.planCadence}>{plan.cadence}</span>
      </div>

      <p className={styles.planNote}>{planNote}</p>

      <Button
        variant={plan.highlighted ? 'premium' : 'bordered'}
        accentBorderOnInteraction={!plan.highlighted}
        onClick={onStart}
        disabled={disabled}
        fullWidth
        aria-label={`${actionLabel} ${plan.title}`}
      >
        <appIcons.premium.checkout size={15} strokeWidth={2.55} />
        <span>{busy ? 'Opening...' : actionLabel}</span>
      </Button>
    </div>
  );
}

function BenefitGroup({ title, items, premium = false }) {
  const GroupIcon = premium ? appIcons.premium.crown : appIcons.premium.free;

  return (
    <div className={styles.benefitGroup}>
      <div className={styles.benefitGroupHeader}>
        <span className={premium ? styles.benefitGroupIconPremium : styles.benefitGroupIcon} aria-hidden="true">
          <GroupIcon size={16} strokeWidth={premium ? 2.8 : 2.55} />
        </span>
        <span>{title}</span>
      </div>
      <div className={styles.benefitList}>
        {items.map((label) => (
          <BenefitRow key={label} label={label} premium={premium} />
        ))}
      </div>
    </div>
  );
}

function BenefitRow({ label, premium = false }) {
  const Icon = appIcons.premium.check;

  return (
    <div className={styles.benefitRow}>
      <span className={premium ? styles.benefitIconPremium : styles.benefitIcon} aria-hidden="true">
        <Icon size={13} strokeWidth={2.8} />
      </span>
      <span className={styles.benefitLabel}>{label}</span>
    </div>
  );
}
