import { Check, Crown, ExternalLink, Settings } from 'lucide-react';
import { useState } from 'react';

import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import SectionHeaderBlock from '../../components/layout/SectionHeaderBlock';
import {
  pageLayoutStyle,
  sectionBlockLayoutStyle,
  sectionsLayoutStyle,
} from '../../components/layout/screenLayout';
import * as stripeBillingApi from '../../lib/firebase/stripeBilling';
import { usePlanSummary } from '../../stores/billingStore.selectors';
import {
  useResolveFeedbackAction,
  useShowFeedbackLoaderAction,
} from '../../stores/uiStore.selectors';
import { typography } from '../../styles/typography';
import { analyticsEvents } from '../../lib/observability/eventCatalog';
import useScreenViewEvent from '../../lib/hooks/useScreenViewEvent';

const PREMIUM_VIEW_PAYLOAD = Object.freeze({ pathname: '/premium' });

const PREMIUM_BENEFITS = [
  'Ad-free tracking',
  'Full history access',
  'Premium insights',
  'Unlimited saved meals',
  'Recurring auto-log',
];

const FREE_BENEFITS = [
  'Food logging and macro tracking',
  'Quick Log',
  'Basic history access',
  'Core nutrition tracking',
];

export default function PremiumPlansScreen() {
  const [actionBusy, setActionBusy] = useState(false);

  useScreenViewEvent({
    eventName: analyticsEvents.premiumViewed,
    payload: PREMIUM_VIEW_PAYLOAD,
    dedupeKey: '/premium',
  });
  const planSummary = usePlanSummary();
  const showFeedbackLoader = useShowFeedbackLoaderAction();
  const resolveFeedback = useResolveFeedbackAction();

  async function handleStartCheckout() {
    setActionBusy(true);
    showFeedbackLoader('Opening Stripe checkout...');

    const result = await (stripeBillingApi.createPremiumCheckoutSession?.() ?? Promise.resolve({ url: '', error: 'Premium checkout is not ready yet.' }));

    if (!result.url) {
      setActionBusy(false);
      resolveFeedback({
        variant: 'error',
        message: result.error || 'Unable to start premium checkout right now.',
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
        message:
          result.error || 'Unable to open subscription settings right now.',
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
    <section style={pageLayoutStyle}>
      <div style={screenStyle}>
        <div style={sectionsLayoutStyle}>
          <Card variant="hero" style={bannerCardStyle}>
            <div style={bannerTopRowStyle}>
              <div style={bannerIconWrapStyle}>
                <Crown size={16} strokeWidth={2.2} />
              </div>

              <div style={bannerCopyStyle}>
                <div style={bannerTitleStyle}>
                  {isPremium ? 'Premium active' : 'Go Premium'}
                </div>
                <div style={bannerBodyStyle}>
                  {isPremium
                    ? 'Your Stripe subscription is connected. Manage billing any time from the customer portal.'
                    : 'Upgrade with Stripe to unlock recurring auto-log, unlimited templates, full history, and a cleaner premium experience.'}
                </div>
              </div>
            </div>
          </Card>

          <div style={sectionBlockLayoutStyle}>
            <SectionHeaderBlock
              eyebrow="Plans"
              title="Choose your access"
              description="Stripe is now wired as the source of truth for Premium. Start with the live monthly sandbox plan you created."
            />

            <div style={pricingGridStyle}>
              <PlanCard
                title="Monthly"
                price="$5.99"
                detail="Billed monthly through Stripe"
                badge="Live now"
                highlighted
              />
              <PlanCard
                title="Annual"
                price="Soon"
                detail="We can add a discounted yearly Stripe price next."
              />
            </div>
          </div>

          <div style={sectionBlockLayoutStyle}>
            <SectionHeaderBlock
              eyebrow="Benefits"
              title="What Premium unlocks"
              description="Core free features stay available, while Premium removes friction and opens deeper access."
            />

            <Card style={benefitsCardStyle}>
              <div style={sectionTitleStyle}>Premium benefits</div>

              <div style={listStyle}>
                {PREMIUM_BENEFITS.map((label) => (
                  <BenefitRow key={label} label={label} />
                ))}
              </div>

              <div style={dividerStyle} />

              <div style={freeTitleStyle}>+ all the benefits from free</div>

              <div style={listStyle}>
                {FREE_BENEFITS.map((label) => (
                  <BenefitRow key={label} label={label} subtle />
                ))}
              </div>
            </Card>
          </div>

          <div style={contentBottomSpacerStyle} />
        </div>

        <div style={fixedTrialWrapStyle}>
          <div style={fixedTrialInnerStyle}>
            <Card style={fixedTrialCardStyle}>
              <div style={fixedTrialTopStyle}>
                <div style={fixedTrialTitleStyle}>
                  {isPremium ? 'Manage your Stripe subscription' : 'Start Premium with Stripe'}
                </div>
                <div style={fixedTrialBodyStyle}>
                  {isPremium
                    ? 'Open the Stripe customer portal to update payment details or cancel at the end of your billing period.'
                    : 'You created a $5.99 monthly Stripe sandbox price. This button now opens the real Stripe checkout flow instead of a placeholder.'}
                </div>
              </div>

              <div style={ctaRowStyle}>
                <Button
                  variant={isPremium ? 'secondary' : 'premium'}
                  onClick={isPremium ? handleManageSubscription : handleStartCheckout}
                  disabled={actionBusy}
                  fullWidth
                  style={primaryCtaButtonStyle}
                >
                  {isPremium ? (
                    <>
                      <Settings size={15} strokeWidth={2.2} />
                      <span>Manage subscription</span>
                    </>
                  ) : (
                    <>
                      <ExternalLink size={15} strokeWidth={2.2} />
                      <span>Continue to Stripe checkout</span>
                    </>
                  )}
                </Button>
              </div>

              <div style={billingNoteStyle}>
                {isPremium
                  ? 'Stripe remains the billing source of truth. Any subscription change syncs back into Firestore through the webhook layer.'
                  : 'Sandbox payments use Stripe test mode. After checkout, the webhook sync will activate Premium in Firestore and the app will refresh on the next billing snapshot.'}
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
      style={{
        ...planCardStyle,
        ...(highlighted ? highlightedPlanCardStyle : null),
      }}
    >
      <div style={planTopRowStyle}>
        <div
          style={{
            ...planTitleStyle,
            ...(highlighted ? highlightedPlanTitleStyle : null),
          }}
        >
          {title}
        </div>
        {badge ? <span style={planBadgeStyle}>{badge}</span> : null}
      </div>

      <div
        style={{
          ...planPriceStyle,
          ...(highlighted ? highlightedPlanPriceStyle : null),
        }}
      >
        {price}
      </div>
      <div
        style={{
          ...planDetailStyle,
          ...(highlighted ? highlightedPlanDetailStyle : null),
        }}
      >
        {detail}
      </div>
    </Card>
  );
}

function BenefitRow({ label, subtle = false }) {
  return (
    <div style={benefitRowStyle}>
      <span
        style={{
          ...benefitIconWrapStyle,
          ...(subtle ? subtleBenefitIconWrapStyle : null),
        }}
      >
        <Check size={13} strokeWidth={2.8} />
      </span>
      <span
        style={{
          ...benefitLabelStyle,
          ...(subtle ? subtleBenefitLabelStyle : null),
        }}
      >
        {label}
      </span>
    </div>
  );
}

const screenStyle = {
  display: 'grid',
  gap: 'var(--space-4)',
  minHeight: '100%',
};

const bannerCardStyle = {
  display: 'grid',
  gap: 'var(--space-3)',
  padding: '14px',
  background:
    'linear-gradient(180deg, color-mix(in srgb, #f5d67a 14%, var(--surface-elevated)) 0%, color-mix(in srgb, #fff4d2 10%, var(--surface)) 100%)',
  border: '1px solid color-mix(in srgb, #c99217 24%, var(--border-strong) 76%)',
  boxShadow: '0 10px 22px rgba(201, 146, 23, 0.08)',
};

const bannerTopRowStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
};

const bannerIconWrapStyle = {
  width: 36,
  height: 36,
  borderRadius: 10,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  background: 'linear-gradient(135deg, #fff4c7 0%, #f1d06b 48%, #cf9614 100%)',
  color: '#5a3900',
  flexShrink: 0,
};

const bannerCopyStyle = {
  display: 'grid',
  gap: '2px',
  minWidth: 0,
};

const bannerTitleStyle = {
  ...typography.sectionTitle,
  fontWeight: 'var(--font-weight-semibold)',
  color: 'var(--text)',
};

const bannerBodyStyle = {
  ...typography.body,
  color: 'var(--text-muted)',
};

const pricingGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: 'var(--space-3)',
};

const planCardStyle = {
  display: 'grid',
  gap: '8px',
  padding: '14px',
  minWidth: 0,
};

const highlightedPlanCardStyle = {
  borderColor: 'color-mix(in srgb, var(--premium) 40%, var(--border-strong) 60%)',
  background:
    'linear-gradient(180deg, color-mix(in srgb, var(--premium) 10%, var(--surface-elevated)) 0%, var(--surface) 100%)',
};

const planTopRowStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '8px',
};

const planTitleStyle = {
  ...typography.sectionTitle,
  fontWeight: 'var(--font-weight-semibold)',
  color: 'var(--text)',
};

const highlightedPlanTitleStyle = {
  color: 'var(--text)',
};

const planBadgeStyle = {
  ...typography.badge,
  padding: '3px 8px',
  borderRadius: '999px',
  background: 'color-mix(in srgb, var(--premium) 18%, var(--surface-strong) 82%)',
  color: 'var(--text)',
};

const planPriceStyle = {
  ...typography.metricValue,
  color: 'var(--text)',
};

const highlightedPlanPriceStyle = {
  color: 'var(--text)',
};

const planDetailStyle = {
  ...typography.body,
  color: 'var(--text-muted)',
};

const highlightedPlanDetailStyle = {
  color: 'var(--text-muted)',
};

const benefitsCardStyle = {
  display: 'grid',
  gap: '12px',
  padding: '14px',
};

const sectionTitleStyle = {
  ...typography.sectionTitle,
  fontWeight: 'var(--font-weight-semibold)',
  color: 'var(--text)',
};

const listStyle = {
  display: 'grid',
  gap: '10px',
};

const benefitRowStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
  minWidth: 0,
};

const benefitIconWrapStyle = {
  width: 20,
  height: 20,
  borderRadius: '999px',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  background: 'color-mix(in srgb, var(--premium) 16%, var(--surface-strong) 84%)',
  color: 'var(--premium)',
  flexShrink: 0,
};

const subtleBenefitIconWrapStyle = {
  background: 'var(--surface-strong)',
  color: 'var(--text-muted)',
};

const benefitLabelStyle = {
  ...typography.body,
  color: 'var(--text)',
};

const subtleBenefitLabelStyle = {
  color: 'var(--text-muted)',
};

const dividerStyle = {
  height: 1,
  background: 'var(--divider)',
};

const freeTitleStyle = {
  ...typography.control,
  fontWeight: 'var(--font-weight-semibold)',
  color: 'var(--text-muted)',
};

const fixedTrialWrapStyle = {
  position: 'sticky',
  bottom: 'calc(var(--bottom-nav-total-height) + 12px)',
  zIndex: 2,
};

const fixedTrialInnerStyle = {
  display: 'flex',
  justifyContent: 'center',
};

const fixedTrialCardStyle = {
  width: '100%',
  display: 'grid',
  gap: '12px',
  padding: '14px',
  borderColor: 'color-mix(in srgb, var(--premium) 26%, var(--border-strong) 74%)',
  boxShadow: '0 14px 28px rgba(15, 23, 42, 0.16)',
};

const fixedTrialTopStyle = {
  display: 'grid',
  gap: '4px',
};

const fixedTrialTitleStyle = {
  ...typography.cardTitle,
  color: 'var(--text)',
};

const fixedTrialBodyStyle = {
  ...typography.body,
  color: 'var(--text-muted)',
};

const ctaRowStyle = {
  display: 'grid',
};

const primaryCtaButtonStyle = {
  minHeight: 40,
};

const billingNoteStyle = {
  ...typography.legalNote,
  color: 'var(--text-muted-ui)',
};

const contentBottomSpacerStyle = {
  height: '96px',
};

// FILE: /src/features/premium/PremiumPlansScreen.jsx
