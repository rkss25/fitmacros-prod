import { Activity, ChevronRight, CircleHelp, Crown, FileText, Info, LifeBuoy, LogOut, Mail, MessageSquare, Moon, Shield, Sparkles, Sun, Trash2, UserRound, UtensilsCrossed } from 'lucide-react';
import { useState } from 'react';
import { createTextStyle } from '../../styles/typography';

import Card from '../../components/ui/Card';
import PublicBackButton from '../../components/layout/PublicBackButton';
import usePremiumPrompt from '../../components/premium/usePremiumPrompt';
import TermsScreen from '../legal/TermsScreen';
import PrivacyScreen from '../legal/PrivacyScreen';
import InfoPageScreen from '../public/InfoPageScreen';
import FeaturesScreen from '../public/FeaturesScreen';
import PricingScreen from '../public/PricingScreen';
import { getPublicInfoPage } from '../public/publicContentRuntime';
import { featureKeys } from '../../domain/features';
import { useFeatureAllowed } from '../../stores/billingStore.selectors';
import { useAuthStore } from '../../stores/authStore';
import { useUiStore } from '../../stores/uiStore';
import { reportError } from '../../lib/observability/errorReporter';
import ConsentPreferencesSheet from '../../components/consent/ConsentPreferencesSheet';

const renderMoreInfoPage = (pageKey, props) => {
  const page = getPublicInfoPage(pageKey);

  return page ? <InfoPageScreen page={page} {...props} /> : null;
};

const moreScreens = {
  about: { render: (props) => renderMoreInfoPage('about', props) },
  features: {
    render: (props) => (
      <FeaturesScreen
        {...props}
        primaryLabel="Open app"
        onNavigateToLogin={() => {
          props.resetMoreContextScreen();
          props.setActiveTab('dashboard');
        }}
        onNavigateToPricing={() => props.openMoreContextScreen('pricing')}
        action={props.action}
      />
    ),
  },
  pricing: {
    render: (props) => (
      <PricingScreen
        {...props}
        primaryLabel="Open app"
        onNavigateToLogin={() => {
          props.resetMoreContextScreen();
          props.setActiveTab('dashboard');
        }}
        onNavigateToFeatures={() => props.openMoreContextScreen('features')}
        action={props.action}
      />
    ),
  },
  contact: { render: (props) => renderMoreInfoPage('contact', props) },
  support: { render: (props) => renderMoreInfoPage('support', props) },
  careers: { render: (props) => renderMoreInfoPage('careers', props) },
  faq: { render: (props) => renderMoreInfoPage('faq', props) },
  troubleshooting: { render: (props) => renderMoreInfoPage('troubleshooting', props) },
  'delete-account': { render: (props) => renderMoreInfoPage('delete-account', props) },
  status: { render: (props) => renderMoreInfoPage('status', props) },
  feedback: { render: (props) => renderMoreInfoPage('feedback', props) },
  cookies: { render: (props) => renderMoreInfoPage('cookies', props) },
  terms: { render: (props) => <TermsScreen {...props} /> },
  privacy: { render: (props) => <PrivacyScreen {...props} /> },
};

export default function MoreScreen() {
  const [consentPreferencesOpen, setConsentPreferencesOpen] = useState(false);
  const logout = useAuthStore((state) => state.logout);
  const theme = useUiStore((state) => state.theme);
  const toggleTheme = useUiStore((state) => state.toggleTheme);
  const setActiveTab = useUiStore((state) => state.setActiveTab);
  const openMoreContextScreen = useUiStore((state) => state.openMoreContextScreen);
  const resetMoreContextScreen = useUiStore((state) => state.resetMoreContextScreen);
  const moreContextScreen = useUiStore((state) => state.moreContextScreen);
  const hasSimulatorAccess = useFeatureAllowed(featureKeys.simulator);
  const { openPremiumPrompt, premiumPromptModal } = usePremiumPrompt('more');

  async function handleSignOut() {
    try {
      await logout();
    } catch (error) {
      reportError(error, { area: 'auth', action: 'more_sign_out' });
    }
  }

  const activeMoreScreen = moreContextScreen ? moreScreens[moreContextScreen] : null;

  if (activeMoreScreen) {
    return (
      <>
        {activeMoreScreen.render({
          action: (
            <PublicBackButton
              onNavigate={() => resetMoreContextScreen()}
              fallbackHref="/more"
              currentPath={typeof window !== 'undefined' ? window.location.pathname : '/more'}
            />
          ),
          openMoreContextScreen,
          resetMoreContextScreen,
          setActiveTab,
        })}
        {premiumPromptModal}
      </>
    );
  }

  return (
    <section style={rootSectionStyle}>
      <div style={rootContentStyle}>
        <section style={groupSectionStyle} aria-labelledby="more-group-app">
          <div id="more-group-app" style={sectionLabelStyle}>
            APP
          </div>
          <Card variant="subtle" padding="10px">
            <div style={listStyle}>
              <MenuRow
                icon={<UserRound size={15} strokeWidth={2.1} />}
                label="Profile"
                onClick={() => setActiveTab('profile')}
              />
              <MenuRow
                icon={<UtensilsCrossed size={15} strokeWidth={2.1} />}
                label="Meals"
                onClick={() => setActiveTab('templates')}
              />
              <MenuRow
                icon={
                  hasSimulatorAccess ? (
                    <Sparkles size={15} strokeWidth={2.1} />
                  ) : (
                    <Crown size={15} strokeWidth={2.1} color="#D4AF37" />
                  )
                }
                label="Simulator"
                premium={!hasSimulatorAccess}
                onClick={() =>
                  hasSimulatorAccess
                    ? setActiveTab('projectionSimulator')
                    : openPremiumPrompt(featureKeys.simulator)
                }
              />
              <MenuRow
                icon={
                  theme === 'dark' ? (
                    <Sun size={15} strokeWidth={2.1} />
                  ) : (
                    <Moon size={15} strokeWidth={2.1} />
                  )
                }
                label={theme === 'dark' ? 'Light mode' : 'Dark mode'}
                onClick={toggleTheme}
                hideDivider
              />
            </div>
          </Card>
        </section>

        <section style={groupSectionStyle} aria-labelledby="more-group-help">
          <div id="more-group-help" style={sectionLabelStyle}>
            HELP
          </div>
          <Card variant="subtle" padding="10px">
            <div style={listStyle}>
              <MenuRow icon={<CircleHelp size={15} strokeWidth={2.1} />} label="FAQ" onClick={() => openMoreContextScreen('faq')} />
              <MenuRow icon={<LifeBuoy size={15} strokeWidth={2.1} />} label="Support Center" onClick={() => openMoreContextScreen('support')} />
              <MenuRow icon={<Shield size={15} strokeWidth={2.1} />} label="Troubleshooting" onClick={() => openMoreContextScreen('troubleshooting')} />
              <MenuRow icon={<Trash2 size={15} strokeWidth={2.1} />} label="Delete Account" onClick={() => openMoreContextScreen('delete-account')} />
              <MenuRow icon={<Activity size={15} strokeWidth={2.1} />} label="Status" onClick={() => openMoreContextScreen('status')} hideDivider />
            </div>
          </Card>
        </section>

        <section style={groupSectionStyle} aria-labelledby="more-group-company-legal">
          <div id="more-group-company-legal" style={sectionLabelStyle}>
            COMPANY & LEGAL
          </div>
          <Card variant="subtle" padding="10px">
            <div style={listStyle}>
              <MenuRow icon={<Sparkles size={15} strokeWidth={2.1} />} label="Features" onClick={() => openMoreContextScreen('features')} />
              <MenuRow icon={<Crown size={15} strokeWidth={2.1} />} label="Pricing" onClick={() => openMoreContextScreen('pricing')} />
              <MenuRow icon={<Info size={15} strokeWidth={2.1} />} label="About" onClick={() => openMoreContextScreen('about')} />
              <MenuRow icon={<Mail size={15} strokeWidth={2.1} />} label="Contact" onClick={() => openMoreContextScreen('contact')} />
              <MenuRow icon={<MessageSquare size={15} strokeWidth={2.1} />} label="Feedback" onClick={() => openMoreContextScreen('feedback')} />
              <MenuRow icon={<FileText size={15} strokeWidth={2.1} />} label="Terms of Service" onClick={() => openMoreContextScreen('terms')} />
              <MenuRow icon={<Shield size={15} strokeWidth={2.1} />} label="Privacy Policy" onClick={() => openMoreContextScreen('privacy')} />
              <MenuRow icon={<Shield size={15} strokeWidth={2.1} />} label="Cookie Preferences" onClick={() => setConsentPreferencesOpen(true)} hideDivider />
            </div>
          </Card>
        </section>

        <Card variant="subtle" padding="10px">
          <div style={groupHeaderStyle}>Session</div>
          <div style={listStyle}>
            <MenuRow
              icon={<LogOut size={15} strokeWidth={2.1} />}
              label="Sign out"
              onClick={handleSignOut}
              danger
              hideDivider
            />
          </div>
        </Card>
      </div>

      {premiumPromptModal}
      <ConsentPreferencesSheet
        open={consentPreferencesOpen}
        onClose={() => setConsentPreferencesOpen(false)}
      />
    </section>
  );
}

function MenuRow({
  icon,
  label,
  onClick,
  danger = false,
  hideDivider = false,
  premium = false,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      data-no-press="true"
      style={{
        ...rowStyle,
        ...(danger ? dangerRowStyle : null),
        ...(hideDivider ? rowWithoutDividerStyle : null),
      }}
    >
      <span style={iconWrapStyle}>{icon}</span>
      <span style={labelWithMetaStyle}>
        <span style={labelStyle}>{label}</span>
        {premium ? <span style={premiumMetaStyle}>Premium</span> : null}
      </span>
      <ChevronRight size={15} strokeWidth={2.1} />
    </button>
  );
}

const rootSectionStyle = {
  display: 'grid',
  gap: 'var(--screen-gap)',
};

const rootContentStyle = {
  display: 'grid',
  gap: 'var(--section-gap)',
};

const groupSectionStyle = {
  display: 'grid',
  gap: 'var(--space-1)',
};

const sectionLabelStyle = {
  ...createTextStyle('eyebrow', {
    color: 'var(--text-muted-ui)',
  }),
  padding: '0 4px',
};

const groupHeaderStyle = createTextStyle('eyebrow', {
  color: 'var(--text-muted-ui)',
  padding: '1px 2px 8px',
});

const listStyle = {
  display: 'grid',
};

const rowStyle = {
  minHeight: 42,
  border: 'none',
  borderBottom: '1px solid var(--divider)',
  background: 'transparent',
  color: 'var(--text)',
  display: 'grid',
  gridTemplateColumns: '18px 1fr 16px',
  alignItems: 'center',
  gap: '10px',
  textAlign: 'left',
  padding: '0 2px',
  cursor: 'pointer',
};

const rowWithoutDividerStyle = {
  borderBottom: 'none',
};

const dangerRowStyle = {
  color: 'var(--danger)',
};

const iconWrapStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
};

const labelWithMetaStyle = {
  display: 'grid',
  gap: 1,
};

const labelStyle = createTextStyle('body', {
  color: 'inherit',
  lineHeight: 'var(--line-height-snug)',
});

const premiumMetaStyle = createTextStyle('badge', {
  color: 'var(--premium)',
});

