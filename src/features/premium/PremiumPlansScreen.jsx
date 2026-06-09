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

const PREMIUM_BENEFITS = [
  'Ad-free tracking',
  'Full history and insight ranges',
  'Advanced charts and trend analysis',
  'Unlimited saved meals',
  'Recurring auto-log',
  'Simulator and PDF exports',
];

const FREE_BENEFITS = [
  'Food logging and macro tracking',
  'Quick Log',
  '1W history and insights',
  'Core nutrition tracking',
];

export default function PremiumPlansScreen() {
  const [actionBusy, setActionBusy] = useState(false);

  useEffect(() => {
    trackEvent(analyticsEvents.premiumViewed, {
      pathname: '/premium',
    });
  }, []);

  const planSummary = usePlanSummary();
  const showFeedbackLoader = useShowFeedbackLoaderAction();
  const resolveFeedback = useResolveFeedbackAction();

  async function handleStartCheckout() {
    setActionBusy(true);
    showFeedbackLoader('Opening checkout...');

    const result = await (stripeBillingApi.createPremiumCheckoutSession?.() ?? Promise.resolve({ url: '', error: 'Premium checkout is not ready yet.' }));

    if (!result.url) {
      setActionBusy(false);
      resolveFeedback({
        variant: 'error',
        message: feedbackToastMaster.checkoutFailed.message,
      });
      return;
    }

    trackEvent(analyticsEvents.checkoutStarted, {
      source: 'premium_plans',
      destination: 'stripe_checkout',
    });

    window.location.assign(result.url);
  }

  async function handleManageSubscription() {
    setActionBusy(true);
    showFeedbackLoader('Opening subscription settings...');

    const result = await (stripeBillingApi.createPremiumPortalSession?.() ?? Promise.resolve({ url: '', error: 'Subscription settings are not ready yet.' }));

    if (!result.url) {
      setActionBusy(false);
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
        <Card padding="16px" className={styles.heroCard}>
          <div className={styles.heroTopRow}>
            <div className={styles.crownBadge} aria-hidden="true">
              <appIcons.premium.crown size={18} strokeWidth={2.9} />
            </div>
            <div className={styles.heroCopy}>
              <div className={styles.heroMetaRow}>
                <span className={styles.heroEyebrow}>Premium</span>
                <span className={styles.planPill}>{isPremium ? 'Active' : 'Optional upgrade'}</span>
              </div>
              <h1 className={styles.heroTitle}>
                {isPremium ? 'Your Premium plan is active' : 'Unlock more when you need it'}
              </h1>
              <p className={styles.heroBody}>
                {isPremium
                  ? 'You have access to automation, full ranges, advanced insights, exports, and a cleaner tracking experience.'
                  : 'Keep free tracking as long as you want. Premium adds deeper ranges, automation, planning, and exports.'}
              </p>
            </div>
          </div>

          <div className={styles.heroActionRow}>
            <Button
              variant={isPremium ? 'secondary' : 'premium'}
              onClick={isPremium ? handleManageSubscription : handleStartCheckout}
              disabled={actionBusy}
              fullWidth
            >
              {isPremium ? (
                <>
                  <appIcons.premium.settings size={15} strokeWidth={2.35} />
                  <span>Manage subscription</span>
                </>
              ) : (
                <>
                  <appIcons.premium.externalLink size={15} strokeWidth={2.35} />
                  <span>Continue to checkout</span>
                </>
              )}
            </Button>
            <p className={styles.billingNote}>
              {isPremium
                ? 'Billing changes are handled securely and reflected back in fitmacros.'
                : 'Checkout opens outside fitmacros so you can review everything before subscribing.'}
            </p>
          </div>
        </Card>

        <div className={styles.sectionBlock}>
          <SectionHeaderBlock
            eyebrow="Plans"
            title="Choose your access"
            description="Start monthly now, or keep using the free core tracker until Premium is useful for your routine."
          />

          <div className={styles.pricingGrid}>
            <PlanCard
              title="Monthly"
              price="$5.99"
              detail="Flexible monthly access"
              badge="Available now"
              highlighted
            />
            <PlanCard
              title="Annual"
              price="Soon"
              detail="A yearly option can be added later."
            />
          </div>
        </div>

        <div className={styles.sectionBlock}>
          <SectionHeaderBlock
            eyebrow="Benefits"
            title="What Premium unlocks"
            description="The same fitmacros experience, with fewer limits and deeper planning tools."
          />

          <Card padding="14px" className={styles.benefitsCard}>
            <div className={styles.sectionTitle}>Premium benefits</div>

            <div className={styles.list}>
              {PREMIUM_BENEFITS.map((label) => (
                <BenefitRow key={label} label={label} />
              ))}
            </div>

            <div className={styles.divider} />

            <div className={styles.freeTitle}>The free tracker still includes</div>

            <div className={styles.list}>
              {FREE_BENEFITS.map((label) => (
                <BenefitRow key={label} label={label} subtle />
              ))}
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}

function PlanCard({ title, price, detail, badge = '', highlighted = false }) {
  return (
    <Card
      padding="14px"
      className={`${styles.planCard}${highlighted ? ` ${styles.planCardHighlighted}` : ''}`}
    >
      <div className={styles.planTopRow}>
        <div className={styles.planTitle}>
          {title}
        </div>
        {badge ? <span className={styles.planBadge}>{badge}</span> : null}
      </div>

      <div className={styles.planPrice}>
        {price}
      </div>
      <div className={styles.planDetail}>
        {detail}
      </div>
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
