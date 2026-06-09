import { appIcons } from '../../components/ui/appIcons';
import { useEffect, useState } from 'react';

import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import SectionHeaderBlock from '../../components/layout/SectionHeaderBlock';
import * as stripeBillingApi from '../../lib/firebase/stripeBilling';
import { usePlanSummary } from '../../stores/billingStore.selectors';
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
const ANNUAL_PRICE = '$39.99';

const PREMIUM_BENEFITS = [
  'Full history and insight ranges',
  'Advanced charts and trend analysis',
  'Unlimited saved meals',
  'Recurring auto-log',
  'Simulator and PDF exports',
  'Ad-free tracking',
];

const FREE_BENEFITS = [
  'Food logging and macro tracking',
  'Quick Log',
  '1W history and insights',
  'History adjustments for filtered dates',
];

const PLAN_OPTIONS = [
  {
    key: 'monthly',
    title: 'Monthly',
    price: MONTHLY_PRICE,
    cadence: '/ month',
    detail: `${PREMIUM_TRIAL_LABEL}, then monthly billing.`,
    helper: 'Best when you want to try Premium with flexibility.',
    badge: 'Flexible',
  },
  {
    key: 'annual',
    title: 'Annual',
    price: ANNUAL_PRICE,
    cadence: '/ year',
    detail: `${PREMIUM_TRIAL_LABEL}, then yearly billing.`,
    helper: 'About two months free compared with monthly.',
    badge: 'Best value',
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
  const showFeedbackLoader = useShowFeedbackLoaderAction();
  const resolveFeedback = useResolveFeedbackAction();

  async function handleStartCheckout(billingInterval) {
    setBusyPlan(billingInterval);
    showFeedbackLoader('Opening checkout...');

    const result = await (stripeBillingApi.createPremiumCheckoutSession?.({
      billingInterval,
    }) ?? Promise.resolve({ url: '', error: 'Premium checkout is not ready yet.' }));

    if (!result.url) {
      setBusyPlan('');
      resolveFeedback({
        variant: 'error',
        message: feedbackToastMaster.checkoutFailed.message,
      });
      return;
    }

    trackEvent(analyticsEvents.checkoutStarted, {
      source: 'premium_plans',
      destination: 'stripe_checkout',
      billingInterval,
    });

    window.location.assign(result.url);
  }

  async function handleManageSubscription() {
    setBusyPlan('manage');
    showFeedbackLoader('Opening subscription settings...');

    const result = await (stripeBillingApi.createPremiumPortalSession?.() ?? Promise.resolve({ url: '', error: 'Subscription settings are not ready yet.' }));

    if (!result.url) {
      setBusyPlan('');
      resolveFeedback({
        variant: 'error',
        message: feedbackToastMaster.subscriptionSettingsFailed.message,
      });
      return;
    }

    trackEvent(analyticsEvents.billingPortalOpened, {
      source: 'premium_plans',
      destination: 'stripe_billing_portal',
    });

    window.location.assign(result.url);
  }

  const isPremium = Boolean(planSummary?.isPremium);

  return (
    <section className={screenStyles.pageNoTop}>
      <div className={styles.screen}>
        <Card padding="14px" variant="subtle" className={styles.summaryCard}>
          <div className={styles.summaryHeader}>
            <div className={styles.crownBadge} aria-hidden="true">
              <appIcons.premium.crown size={19} strokeWidth={3} />
            </div>
            <div className={styles.summaryCopy}>
              <div className={styles.eyebrow}>Premium</div>
              <h1 className={styles.title}>
                {isPremium ? 'Your Premium plan is active' : 'Upgrade when you need more range'}
              </h1>
              <p className={styles.description}>
                {isPremium
                  ? 'You have access to full ranges, automation, planning tools, exports, and an ad-free tracker.'
                  : 'Keep the free tracker for daily logging. Premium adds full ranges, deeper planning, automation, and exports.'}
              </p>
            </div>
          </div>

          {isPremium ? (
            <div className={styles.manageRow}>
              <Button
                variant="secondary"
                onClick={handleManageSubscription}
                disabled={busyPlan === 'manage'}
                fullWidth
              >
                <appIcons.premium.settings size={15} strokeWidth={2.35} />
                <span>Manage subscription</span>
              </Button>
              <p className={styles.smallNote}>
                Billing changes are handled securely and reflected back in fitmacros.
              </p>
            </div>
          ) : null}
        </Card>

        {!isPremium ? (
          <section className={styles.sectionBlock}>
            <SectionHeaderBlock
              eyebrow="Plans"
              title="Start with 14 days free"
              description="Choose monthly or annual access. You can review the plan in checkout before subscribing."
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
          </section>
        ) : null}

        <section className={styles.sectionBlock}>
          <SectionHeaderBlock
            eyebrow="Access"
            title="What Premium unlocks"
            description="The same fitmacros tracker, with fewer limits and more planning depth."
          />

          <Card padding="14px" variant="subtle" className={styles.accessCard}>
            <div className={styles.listHeader}>Premium includes</div>
            <div className={styles.list}>
              {PREMIUM_BENEFITS.map((label) => (
                <BenefitRow key={label} label={label} />
              ))}
            </div>
          </Card>
        </section>

        <section className={styles.sectionBlock}>
          <SectionHeaderBlock
            eyebrow="Free plan"
            title="The core tracker stays free"
            description="Free users can keep logging and reviewing the current 1W range."
          />

          <Card padding="14px" variant="subtle" className={styles.accessCard}>
            <div className={styles.listHeader}>Free includes</div>
            <div className={styles.list}>
              {FREE_BENEFITS.map((label) => (
                <BenefitRow key={label} label={label} subtle />
              ))}
            </div>
          </Card>
        </section>
      </div>
    </section>
  );
}

function PlanCard({ plan, busy, disabled, onStart }) {
  return (
    <Card
      padding="14px"
      variant="subtle"
      className={`${styles.planCard}${plan.highlighted ? ` ${styles.planCardHighlighted}` : ''}`}
    >
      <div className={styles.planTopRow}>
        <div className={styles.planTitleWrap}>
          <div className={styles.planTitle}>{plan.title}</div>
          <div className={styles.planDetail}>{plan.detail}</div>
        </div>
        <span className={styles.planBadge}>{plan.badge}</span>
      </div>

      <div className={styles.priceRow}>
        <span className={styles.planPrice}>{plan.price}</span>
        <span className={styles.planCadence}>{plan.cadence}</span>
      </div>

      <p className={styles.planHelper}>{plan.helper}</p>

      <Button
        variant={plan.highlighted ? 'premium' : 'secondary'}
        onClick={onStart}
        disabled={disabled}
        fullWidth
      >
        <appIcons.premium.externalLink size={15} strokeWidth={2.35} />
        <span>{busy ? 'Opening checkout...' : `Start ${plan.title.toLowerCase()}`}</span>
      </Button>
    </Card>
  );
}

function BenefitRow({ label, subtle = false }) {
  return (
    <div className={styles.benefitRow}>
      <span
        className={`${styles.benefitIconWrap}${subtle ? ` ${styles.benefitIconWrapSubtle}` : ''}`}
      >
        <appIcons.premium.check size={13} strokeWidth={2.8} />
      </span>
      <span
        className={`${styles.benefitLabel}${subtle ? ` ${styles.benefitLabelSubtle}` : ''}`}
      >
        {label}
      </span>
    </div>
  );
}
