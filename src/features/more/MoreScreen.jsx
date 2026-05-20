import {
  Activity,
  BookOpen,
  ChevronRight,
  CircleHelp,
  Crown,
  FileText,
  Gauge,
  Info,
  LifeBuoy,
  LogOut,
  Mail,
  Map,
  Menu,
  MessageSquare,
  Moon,
  Scale,
  Shield,
  Sparkles,
  Sun,
  Trash2,
  UserRound,
  Wrench,
  Zap,
} from 'lucide-react';
import { useEffect, useState } from 'react';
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
import styles from './MoreScreen.module.css';

const rowIconProps = { size: 15, strokeWidth: 2.1 };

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
        onNavigateToRoadmap={() => props.openMoreContextScreen('roadmap')}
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
    <section className={styles.root} aria-label="More menu">
      <div className={styles.backdrop} aria-hidden="true" />
      <div className={styles.panel} role="dialog" aria-modal="false" aria-labelledby="more-title">
        <div className={styles.handle} aria-hidden="true" />
        <header className={styles.header}>
          <span className={styles.titleIcon} aria-hidden="true">
            <Menu size={18} strokeWidth={2.2} />
          </span>
          <div className={styles.titleCopy}>
            <h1 id="more-title" className={styles.title}>More</h1>
            <p className={styles.subtitle}>App settings, support, and account tools.</p>
          </div>
        </header>

        <div className={styles.scrollBody}>
          <section className={styles.group}>
            <div className={styles.sectionLabel}>APP</div>
            <div className={styles.list}>
              <MenuRow icon={<UserRound {...rowIconProps} />} label="Profile" onClick={() => setActiveTab('profile')} />
              <MenuRow
                icon={hasSimulatorAccess ? <Gauge {...rowIconProps} /> : <Crown {...rowIconProps} color="#D4AF37" />}
                label="Simulator"
                premium={!hasSimulatorAccess}
                onClick={() => hasSimulatorAccess ? setActiveTab('projectionSimulator') : openPremiumPrompt(featureKeys.simulator)}
              />
              <MenuRow
                icon={theme === 'dark' ? <Sun {...rowIconProps} /> : <Moon {...rowIconProps} />}
                label={theme === 'dark' ? 'Light mode' : 'Dark mode'}
                onClick={toggleTheme}
                hideDivider
              />
            </div>
          </section>

          <section className={styles.group}>
            <div className={styles.sectionLabel}>PRODUCT</div>
            <div className={styles.list}>
              <MenuRow icon={<Zap {...rowIconProps} />} label="Features" onClick={() => openMoreContextScreen('features')} />
              <MenuRow icon={<Scale {...rowIconProps} />} label="Pricing" onClick={() => openMoreContextScreen('pricing')} />
              <MenuRow icon={<BookOpen {...rowIconProps} />} label="Articles" onClick={() => openMoreContextScreen('articles')} />
              <MenuRow icon={<Map {...rowIconProps} />} label="Roadmap" onClick={() => openMoreContextScreen('roadmap')} hideDivider />
            </div>
          </section>

          <section className={styles.group}>
            <div className={styles.sectionLabel}>HELP</div>
            <div className={styles.list}>
              <MenuRow icon={<LifeBuoy {...rowIconProps} />} label="Support Center" onClick={() => openMoreContextScreen('support')} />
              <MenuRow icon={<CircleHelp {...rowIconProps} />} label="FAQ" onClick={() => openMoreContextScreen('faq')} />
              <MenuRow icon={<Wrench {...rowIconProps} />} label="Troubleshooting" onClick={() => openMoreContextScreen('troubleshooting')} />
              <MenuRow icon={<Activity {...rowIconProps} />} label="Status" onClick={() => openMoreContextScreen('status')} hideDivider />
            </div>
          </section>

          <section className={styles.group}>
            <div className={styles.sectionLabel}>COMPANY</div>
            <div className={styles.list}>
              <MenuRow icon={<Info {...rowIconProps} />} label="About" onClick={() => openMoreContextScreen('about')} />
              <MenuRow icon={<Mail {...rowIconProps} />} label="Contact" onClick={() => openMoreContextScreen('contact')} />
              <MenuRow icon={<MessageSquare {...rowIconProps} />} label="Feedback" onClick={() => openMoreContextScreen('feedback')} />
              <MenuRow icon={<Sparkles {...rowIconProps} />} label="Careers" onClick={() => openMoreContextScreen('careers')} hideDivider />
            </div>
          </section>

          <section className={styles.group}>
            <div className={styles.sectionLabel}>LEGAL</div>
            <div className={styles.list}>
              <MenuRow icon={<FileText {...rowIconProps} />} label="Terms of Service" onClick={() => openMoreContextScreen('terms')} />
              <MenuRow icon={<Shield {...rowIconProps} />} label="Privacy Policy" onClick={() => openMoreContextScreen('privacy')} />
              <MenuRow icon={<Shield {...rowIconProps} />} label="Cookie Preferences" onClick={() => setConsentPreferencesOpen(true)} />
              <MenuRow icon={<Trash2 {...rowIconProps} />} label="Delete Account" onClick={() => openMoreContextScreen('delete-account')} hideDivider />
            </div>
          </section>

          <div className={styles.signOutWrap}>
            <button type="button" onClick={handleSignOut} data-no-press="true" className={styles.signOutButton}>
              <LogOut {...rowIconProps} />
              <span>Sign out</span>
            </button>
          </div>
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
      className={[
        styles.row,
        danger ? styles.rowDanger : '',
        hideDivider ? styles.rowNoDivider : '',
      ].filter(Boolean).join(' ')}
    >
      <span className={styles.iconWrap}>{icon}</span>
      <span className={styles.labelWrap}>
        <span className={styles.label}>{label}</span>
        {premium ? <span className={styles.premiumTag}>Premium</span> : null}
      </span>
      <ChevronRight size={15} strokeWidth={2.1} />
    </button>
  );
}
