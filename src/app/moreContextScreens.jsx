import PublicBackButton from '../components/layout/PublicBackButton';
import AboutScreen from '../features/public/AboutScreen';
import ArticleDetailScreen from '../features/public/ArticleDetailScreen';
import ArticlesScreen from '../features/public/ArticlesScreen';
import FeaturesScreen from '../features/public/FeaturesScreen';
import LandingScreen from '../features/public/LandingScreen';
import InfoPageScreen from '../features/public/InfoPageScreen';
import PricingScreen from '../features/public/PricingScreen';
import RoadmapScreen from '../features/public/RoadmapScreen';
import PwaInstallHelpScreen from '../features/more/PwaInstallHelpScreen';
import AdminScreen from '../features/admin/AdminScreen';
import DeleteAccountScreen from '../features/account/DeleteAccountScreen';
import PrivacyScreen from '../features/legal/PrivacyScreen';
import TermsScreen from '../features/legal/TermsScreen';
import { getPublicInfoPage } from '../features/public/publicContentRuntime';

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
  home: {
    render: (props) => (
      <LandingScreen
        {...props}
        onNavigateToLogin={() => {
          props.resetMoreContextScreen();
          props.setActiveTab('dashboard');
        }}
        onNavigateToFeatures={() => props.openMoreContextScreen('features')}
      />
    ),
  },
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
  'install-app': { render: (props) => <PwaInstallHelpScreen {...props} /> },
  feedback: { render: (props) => renderMoreInfoPage('feedback', props) },
  admin: { render: (props) => <AdminScreen {...props} /> },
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

export function renderMoreContextScreen({
  moreContextScreen = '',
  openMoreContextScreen,
  resetMoreContextScreen,
  setActiveTab,
} = {}) {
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

  if (!activeMoreScreen) {
    return null;
  }

  return activeMoreScreen.render({
    action: (
      <PublicBackButton
        onNavigate={() => resetMoreContextScreen()}
        fallbackHref="/today"
        currentPath={typeof window !== 'undefined' ? window.location.pathname : '/today'}
      />
    ),
    openMoreContextScreen,
    resetMoreContextScreen,
    setActiveTab,
  });
}
