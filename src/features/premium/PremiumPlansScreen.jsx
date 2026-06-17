import { appIcons } from '../../components/ui/appIcons';
import { useEffect, useState } from 'react';

import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import * as paddleBillingApi from '../../lib/firebase/paddleBilling';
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

const PREMIUM_TRIAL_LABEL = '14-day free trial';
const MONTHLY_PRICE = '$3.99';
const ANNUAL_PRICE = '$29.99';
const PREMIUM_SYNC_DELAY_MS = 2500;
const PREMIUM_SYNC_MAX_ATTEMPTS = 12;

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

export default function PremiumPlansScreen() {
  const [busyPlan, setBusyPlan] = useState('');

  useEffect(() => {
    trackEvent(analyticsEvents.premiumViewed, {
      pathname: '/premium',
    });
  }, []);

  const planSummary = usePlanSummary();
  const refreshBillingSnapshot = useRefreshBillingSnapshotAction();
  const showFeedbackLoader = useShowFeedbackLoaderAction();
  const resolveFeedback = useResolveFeedbackAction();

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

  async function handleStartCheckout(billingInterval) {
    setBusyPlan(billingInterval);
    showFeedbackLoader('Opening checkout...');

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
    });
  }

  async function handleManageSubscription() {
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

  const isAdminOverride = Boolean(planSummary?.isAdminOverride);
  const isPremium = Boolean(planSummary?.isPremium);
  const hasManagedPremiumPlan = Boolean(isPremium && !isAdminOverride);

  return (
    <section className={screenStyles.pageNoTop}>
      <div className={styles.screen}>
        <Card padding="0" variant="subtle" className={styles.sectionCard}>
          <SectionIntro
            icon={appIcons.premium.crown}
            title={isAdminOverride ? 'Admin premium override is active' : isPremium ? 'Your Premium plan is active' : 'Go Premium'}
            titleAs="h1"
            description={
              isAdminOverride
                ? 'Premium-gated features are unlocked locally for this admin account. This testing override does not change the real billing document.'
                : isPremium
                  ? 'You have full ranges, automation, planning tools, exports, and an ad-free tracker.'
                  : 'Keep the core tracker free. Upgrade when you want deeper history, stronger insights, repeat-meal automation, planning tools, and exports.'
            }
          />

          {hasManagedPremiumPlan ? (
            <div className={styles.activePlanActions}>
              <Button
                variant="secondary"
                onClick={handleManageSubscription}
                disabled={busyPlan === 'manage'}
                fullWidth
              >
                <appIcons.premium.settings size={15} strokeWidth={2.35} />
                <span>Manage subscription</span>
              </Button>
              <p className={styles.inlineNote}>
                Billing changes are handled securely and reflected back in fitmacros.
              </p>
            </div>
          ) : null}
        </Card>

        {!hasManagedPremiumPlan ? (
          <Card padding="0" variant="subtle" className={styles.sectionCard}>
            <SectionIntro
              icon={appIcons.more.pricing}
              titleAs="h2"
              title="Pricing"
              description={`Both plans include a ${PREMIUM_TRIAL_LABEL}. Choose monthly or annual before checkout. Billing starts after the trial, and you can cancel anytime.`}
            />

            <div className={styles.pricingGrid}>
              {PLAN_OPTIONS.map((plan) => (
                <PlanCard
                  key={plan.key}
                  plan={plan}
                  busy={busyPlan === plan.key}
                  disabled={Boolean(busyPlan)}
                  onStart={() => handleStartCheckout(plan.key)}
                />
              ))}
            </div>
          </Card>
        ) : null}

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

        {!hasManagedPremiumPlan ? (
          <Card padding="0" variant="subtle" className={styles.sectionCard}>
            <SectionIntro
              icon={appIcons.premium.crown}
              titleAs="h2"
              title="Start your 14-day free trial"
              description={`Try Premium free for 14 days, then ${MONTHLY_PRICE}/month. Cancel anytime.`}
            />

            <div className={styles.trialActions}>
              <Button
                variant="premium"
                onClick={() => handleStartCheckout('monthly')}
                disabled={Boolean(busyPlan)}
                fullWidth
              >
                <appIcons.premium.checkout size={15} strokeWidth={2.55} />
                <span>{busyPlan === 'monthly' ? 'Opening checkout...' : 'Start free trial'}</span>
              </Button>
            </div>
          </Card>
        ) : null}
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

function PlanCard({ plan, busy, disabled, onStart }) {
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

      <Button
        variant={plan.highlighted ? 'premium' : 'secondary'}
        accentBorderOnInteraction={!plan.highlighted}
        onClick={onStart}
        disabled={disabled}
        fullWidth
        aria-label={`Checkout ${plan.title}`}
      >
        <appIcons.premium.checkout size={15} strokeWidth={2.55} />
        <span>{busy ? 'Opening...' : 'Checkout'}</span>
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
