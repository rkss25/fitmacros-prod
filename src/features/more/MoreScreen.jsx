import {
  Activity, BookOpen, ChevronRight, CircleHelp, Crown, FileText,
  Gauge, Info, LifeBuoy, LogOut, Mail, Map, MessageSquare,
  Moon, Scale, Shield, Sparkles, Sun, Trash2, UserRound,
  UtensilsCrossed, Wrench, Zap,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { createTextStyle } from '../../styles/typography';

import Card from '../../components/ui/Card';
import PublicBackButton from '../../components/layout/PublicBackButton';
import usePremiumPrompt from '../../components/premium/usePremiumPrompt';
import TermsScreen from '../legal/TermsScreen';
import PrivacyScreen from '../legal/PrivacyScreen';
import InfoPageScreen from '../public/InfoPageScreen';
import AboutScreen from '../public/AboutScreen';
import FeaturesScreen from '../public/FeaturesScreen';
import PricingScreen from '../public/PricingScreen';
import ArticlesScreen from '../public/ArticlesScreen';
import ArticleDetailScreen from '../public/ArticleDetailScreen';
import RoadmapScreen from '../public/RoadmapScreen';
import DeleteAccountScreen from '../account/DeleteAccountScreen';
import { getPublicInfoPage } from '../public/publicContentRuntime';
import { featureKeys } from '../../domain/features';
import { useFeatureAllowed } from '../../stores/billingStore.selectors';
import { useAuthStore } from '../../stores/authStore';
import { useUiStore } from '../../stores/uiStore';
import { reportError } from '../../lib/observability/errorReporter';
import ConsentPreferencesSheet from '../../components/consent/ConsentPreferencesSheet';

const renderMoreInfoPage = (pageKey, props) => {
  const page = getPublicInfoPage(pageKey);
  const onNavigate = (href) => {
    const key = typeof href === 'string' ? href.replace(/^\//, '') : '';
    if (key && props.openMoreContextScreen) {
      props.openMoreContextScreen(key);
    }
  };

  return page ? <InfoPageScreen page={page} {...props} onNavigate={onNavigate} pathname={`/${pageKey}`} /> : null;
};

const moreScreens = {
  about: {
    render: (props) => (
      <AboutScreen
        {...props}
        action={props.action}
        onNavigateToLogin={() => {
          props.resetMoreContextScreen();
          props.setActiveTab('dashboard');
        }}
      />
    ),
  },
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
  'delete-account': { render: () => <DeleteAccountScreen /> },
  status: { render: (props) => renderMoreInfoPage('status', props) },
  feedback: { render: (props) => renderMoreInfoPage('feedback', props) },
  cookies: { render: (props) => renderMoreInfoPage('cookies', props) },
  articles: {
    render: (props) => (
      <ArticlesScreen
        {...props}
        onNavigateToArticle={(slug) => props.openMoreContextScreen(`article:${slug}`)}
        action={props.action}
      />
    ),
  },
  roadmap: {
    render: (props) => (
      <RoadmapScreen
        {...props}
        onNavigate={(href) => {
          const key = typeof href === 'string' ? href.replace(/^\//, '') : '';
          if (key) props.openMoreContextScreen(key);
        }}
        action={props.action}
      />
    ),
  },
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

  // Scroll content frame to top when navigating between More sub-screens
  useEffect(() => {
    const frame = document.querySelector('.fitmacros-content-frame');
    if (frame) frame.scrollTop = 0;
  }, [moreContextScreen]);

  async function handleSignOut() {
    try {
      await logout();
    } catch (error) {
      reportError(error, { area: 'auth', action: 'more_sign_out' });
    }
  }

  let activeMoreScreen = moreContextScreen ? moreScreens[moreContextScreen] : null;

  // Handle dynamic article detail screens (article:slug)
  if (!activeMoreScreen && moreContextScreen?.startsWith?.('article:')) {
    const slug = moreContextScreen.replace('article:', '');
    activeMoreScreen = {
      render: (props) => (
        <ArticleDetailScreen
          slug={slug}
          onBack={() => props.openMoreContextScreen('articles')}
          action={props.action}
        />
      ),
    };
  }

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
    <section style={rootStyle}>
      <div style={contentStyle}>
        {/* APP */}
        <section style={groupStyle}>
          <div style={sectionLabelStyle}>APP</div>
          <Card variant="subtle" padding="6px 10px">
            <div style={listStyle}>
              <MenuRow icon={<UserRound size={15} strokeWidth={2.1} />} label="Profile" onClick={() => setActiveTab('profile')} />
              <MenuRow icon={<UtensilsCrossed size={15} strokeWidth={2.1} />} label="Meals" onClick={() => setActiveTab('templates')} />
              <MenuRow
                icon={hasSimulatorAccess ? <Gauge size={15} strokeWidth={2.1} /> : <Crown size={15} strokeWidth={2.1} color="#D4AF37" />}
                label="Simulator"
                premium={!hasSimulatorAccess}
                onClick={() => hasSimulatorAccess ? setActiveTab('projectionSimulator') : openPremiumPrompt(featureKeys.simulator)}
              />
              <MenuRow
                icon={theme === 'dark' ? <Sun size={15} strokeWidth={2.1} /> : <Moon size={15} strokeWidth={2.1} />}
                label={theme === 'dark' ? 'Light mode' : 'Dark mode'}
                onClick={toggleTheme}
                hideDivider
              />
            </div>
          </Card>
        </section>

        {/* PRODUCT */}
        <section style={groupStyle}>
          <div style={sectionLabelStyle}>PRODUCT</div>
          <Card variant="subtle" padding="6px 10px">
            <div style={listStyle}>
              <MenuRow icon={<Zap size={15} strokeWidth={2.1} />} label="Features" onClick={() => openMoreContextScreen('features')} />
              <MenuRow icon={<Scale size={15} strokeWidth={2.1} />} label="Pricing" onClick={() => openMoreContextScreen('pricing')} />
              <MenuRow icon={<BookOpen size={15} strokeWidth={2.1} />} label="Articles" onClick={() => openMoreContextScreen('articles')} />
              <MenuRow icon={<Map size={15} strokeWidth={2.1} />} label="Roadmap" onClick={() => openMoreContextScreen('roadmap')} hideDivider />
            </div>
          </Card>
        </section>

        {/* HELP */}
        <section style={groupStyle}>
          <div style={sectionLabelStyle}>HELP</div>
          <Card variant="subtle" padding="6px 10px">
            <div style={listStyle}>
              <MenuRow icon={<LifeBuoy size={15} strokeWidth={2.1} />} label="Support Center" onClick={() => openMoreContextScreen('support')} />
              <MenuRow icon={<CircleHelp size={15} strokeWidth={2.1} />} label="FAQ" onClick={() => openMoreContextScreen('faq')} />
              <MenuRow icon={<Wrench size={15} strokeWidth={2.1} />} label="Troubleshooting" onClick={() => openMoreContextScreen('troubleshooting')} />
              <MenuRow icon={<Activity size={15} strokeWidth={2.1} />} label="Status" onClick={() => openMoreContextScreen('status')} hideDivider />
            </div>
          </Card>
        </section>

        {/* COMPANY */}
        <section style={groupStyle}>
          <div style={sectionLabelStyle}>COMPANY</div>
          <Card variant="subtle" padding="6px 10px">
            <div style={listStyle}>
              <MenuRow icon={<Info size={15} strokeWidth={2.1} />} label="About" onClick={() => openMoreContextScreen('about')} />
              <MenuRow icon={<Mail size={15} strokeWidth={2.1} />} label="Contact" onClick={() => openMoreContextScreen('contact')} />
              <MenuRow icon={<MessageSquare size={15} strokeWidth={2.1} />} label="Feedback" onClick={() => openMoreContextScreen('feedback')} />
              <MenuRow icon={<Sparkles size={15} strokeWidth={2.1} />} label="Careers" onClick={() => openMoreContextScreen('careers')} hideDivider />
            </div>
          </Card>
        </section>

        {/* LEGAL */}
        <section style={groupStyle}>
          <div style={sectionLabelStyle}>LEGAL</div>
          <Card variant="subtle" padding="6px 10px">
            <div style={listStyle}>
              <MenuRow icon={<FileText size={15} strokeWidth={2.1} />} label="Terms of Service" onClick={() => openMoreContextScreen('terms')} />
              <MenuRow icon={<Shield size={15} strokeWidth={2.1} />} label="Privacy Policy" onClick={() => openMoreContextScreen('privacy')} />
              <MenuRow icon={<Shield size={15} strokeWidth={2.1} />} label="Cookie Preferences" onClick={() => setConsentPreferencesOpen(true)} />
              <MenuRow icon={<Trash2 size={15} strokeWidth={2.1} />} label="Delete Account" onClick={() => openMoreContextScreen('delete-account')} hideDivider />
            </div>
          </Card>
        </section>

        {/* SESSION — outside card */}
        <div style={signOutWrapStyle}>
          <button type="button" onClick={handleSignOut} data-no-press="true" style={signOutBtnStyle}>
            <LogOut size={15} strokeWidth={2.1} />
            <span>Sign out</span>
          </button>
        </div>
      </div>

      {premiumPromptModal}
      <ConsentPreferencesSheet
        open={consentPreferencesOpen}
        onClose={() => setConsentPreferencesOpen(false)}
      />
    </section>
  );
}

function MenuRow({ icon, label, onClick, danger = false, hideDivider = false, premium = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      data-no-press="true"
      style={{
        ...rowStyle,
        ...(danger ? dangerRowStyle : null),
        ...(hideDivider ? rowNoDivider : null),
      }}
    >
      <span style={iconWrapStyle}>{icon}</span>
      <span style={labelWrapStyle}>
        <span style={labelStyle}>{label}</span>
        {premium ? <span style={premiumTagStyle}>Premium</span> : null}
      </span>
      <ChevronRight size={15} strokeWidth={2.1} />
    </button>
  );
}

const rootStyle = { display: 'grid', gap: 'var(--screen-gap)' };
const contentStyle = { display: 'grid', gap: 'var(--section-gap)' };
const groupStyle = { display: 'grid', gap: 'var(--space-2)' };
const sectionLabelStyle = {
  ...createTextStyle('eyebrow', { color: 'var(--text-muted-ui)' }),
  padding: '0 4px',
};

const listStyle = { display: 'grid' };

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

const rowNoDivider = { borderBottom: 'none' };
const dangerRowStyle = { color: 'var(--danger)' };
const iconWrapStyle = { display: 'inline-flex', alignItems: 'center', justifyContent: 'center' };
const labelWrapStyle = { display: 'grid', gap: 1 };
const labelStyle = createTextStyle('body', { color: 'inherit', lineHeight: 'var(--line-height-snug)' });
const premiumTagStyle = createTextStyle('badge', { color: 'var(--premium)' });

const signOutWrapStyle = { padding: '4px 0 8px' };
const signOutBtnStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: 10,
  padding: '10px 4px',
  background: 'none',
  border: 'none',
  color: 'var(--danger)',
  fontSize: 'var(--font-body)',
  fontFamily: 'inherit',
  cursor: 'pointer',
  width: '100%',
  textAlign: 'left',
};
