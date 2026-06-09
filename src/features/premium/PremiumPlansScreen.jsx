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
  'Full history access',
  'Charts and advanced insights',
  'Unlimited saved meals',
  'Recurring auto-log',
  'Simulator and PDF exports',
];

const FREE_BENEFITS = [
  'Food logging and macro tracking',
  'Quick Log',
  'Basic history access',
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
        <div className={screenStyles.sections}>
          <Card variant="hero" padding="14px" className={styles.bannerCard}>
            <div className={styles.bannerTopRow}>
              <div className={styles.bannerIconWrap}>
                <appIcons.premium.crown size={16} strokeWidth={2.2} />
              </div>

              <div className={styles.bannerCopy}>
                <div className={styles.bannerMetaRow}>
                  <span className={styles.bannerEyebrow}>Premium</span>
                  <span className={styles.planPill}>{isPremium ? 'Active' : 'Optional upgrade'}</span>
                </div>
                <h1 className={styles.bannerTitle}>
                  {isPremium ? 'Your Premium plan is active' : 'Unlock deeper planning when you need it'}
                </h1>
                <p className={styles.bannerBody}>
                  {isPremium
                    ? 'You have access to automation, deeper insights, exports, and a cleaner tracking experience.'
                    : 'Free tracking stays available. Premium adds automation, full history, advanced insights, and planning tools.'}
                </p>
              </div>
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
              description="Premium keeps the same fitmacros experience, then removes limits and adds deeper planning tools."
            />

            <Card padding="14px" className={styles.benefitsCard}>
              <div className={styles.sectionTitle}>Premium benefits</div>

              <div className={styles.list}>
                {PREMIUM_BENEFITS.map((label) => (
                  <BenefitRow key={label} label={label} />
                ))}
              </div>

              <div className={styles.divider} />

              <div className={styles.freeTitle}>Includes the free core tracker</div>

              <div className={styles.list}>
                {FREE_BENEFITS.map((label) => (
                  <BenefitRow key={label} label={label} subtle />
                ))}
              </div>
            </Card>
          </div>

          <div className={styles.contentBottomSpacer} />
        </div>

        <div className={styles.fixedTrialWrap}>
          <div className={styles.fixedTrialInner}>
            <Card padding="14px" className={styles.fixedTrialCard}>
              <div className={styles.fixedTrialTop}>
                <div className={styles.fixedTrialTitle}>
                  {isPremium ? 'Manage Premium' : 'Ready when you are'}
                </div>
                <div className={styles.fixedTrialBody}>
                  {isPremium
                    ? 'Update billing details or manage your subscription from the secure customer portal.'
                    : 'Checkout opens outside fitmacros so you can review everything before subscribing.'}
                </div>
              </div>

              <div className={styles.ctaRow}>
                <Button
                  variant={isPremium ? 'secondary' : 'premium'}
                  onClick={isPremium ? handleManageSubscription : handleStartCheckout}
                  disabled={actionBusy}
                  fullWidth
                >
                  {isPremium ? (
                    <>
                      <appIcons.premium.settings size={15} strokeWidth={2.2} />
                      <span>Manage subscription</span>
                    </>
                  ) : (
                    <>
                      <appIcons.premium.externalLink size={15} strokeWidth={2.2} />
                      <span>Continue to checkout</span>
                    </>
                  )}
                </Button>
              </div>

              <div className={styles.billingNote}>
                {isPremium
                  ? 'Any changes are handled securely by the billing portal and reflected back in fitmacros.'
                  : 'After checkout, Premium unlocks when billing confirms your plan.'}
              </div>
            </Card>
          </div>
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
