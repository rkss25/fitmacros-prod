import LoginScreen from '../features/auth/LoginScreen';
import LandingScreen from '../features/public/LandingScreen';
import FeaturesScreen from '../features/public/FeaturesScreen';
import PricingScreen from '../features/public/PricingScreen';
import ArticlesScreen from '../features/public/ArticlesScreen';
import ArticleDetailScreen from '../features/public/ArticleDetailScreen';
import RoadmapScreen from '../features/public/RoadmapScreen';
import AboutScreen from '../features/public/AboutScreen';
import MethodologyScreen from '../features/public/MethodologyScreen';
import TermsScreen from '../features/legal/TermsScreen';
import PrivacyScreen from '../features/legal/PrivacyScreen';
import InfoPageScreen from '../features/public/InfoPageScreen';
import { getPublicInfoPage } from '../features/public/publicContentRuntime';
import PublicChrome from '../components/layout/PublicChrome';
import ScreenCrashBoundary from '../components/system/ScreenCrashBoundary';

export default function PublicRouter({
  activePublicScreen,
  pathname,
  loginBusy,
  facebookLoginBusy,
  emailLinkStatus,
  emailLinkEmail,
  emailLinkRetryAfterSeconds,
  authError,
  navigatePublicScreen,
  onLogin,
  onFacebookLogin,
  onEmailLogin,
}) {
  const boundaryName =
    activePublicScreen === 'terms'    ? 'terms_screen'    :
    activePublicScreen === 'privacy'  ? 'privacy_screen'  :
    activePublicScreen === 'login'    ? 'login_screen'    :
    activePublicScreen                ? `public_info_${activePublicScreen}` :
    'landing_screen';

  const boundaryTitle =
    activePublicScreen === 'terms'   ? 'Terms could not be displayed'         :
    activePublicScreen === 'privacy' ? 'Privacy policy could not be displayed' :
    activePublicScreen === 'login'   ? 'Sign-in screen failed to load'        :
    activePublicScreen               ? 'Page could not be displayed'          :
    'Page failed to load';

  const boundaryDescription =
    !activePublicScreen || activePublicScreen === 'login'
      ? 'Try again to continue into fitmacros.'
      : 'The page failed unexpectedly. Try again.';

  return (
    <ScreenCrashBoundary
      boundaryName={boundaryName}
      resetKeys={[pathname, loginBusy, facebookLoginBusy, emailLinkStatus, emailLinkRetryAfterSeconds, activePublicScreen]}
      title={boundaryTitle}
      description={boundaryDescription}
    >
      <PublicChrome onNavigate={navigatePublicScreen} currentPath={pathname}>
        {renderPublicContent({
          screenKey: activePublicScreen,
          loginBusy,
          facebookLoginBusy,
          emailLinkStatus,
          emailLinkEmail,
          emailLinkRetryAfterSeconds,
          authError,
          navigatePublicScreen,
          onLogin,
          onFacebookLogin,
          onEmailLogin,
        })}
      </PublicChrome>
    </ScreenCrashBoundary>
  );
}

function renderPublicContent({
  screenKey,
  loginBusy,
  facebookLoginBusy,
  emailLinkStatus,
  emailLinkEmail,
  emailLinkRetryAfterSeconds,
  authError,
  navigatePublicScreen,
  onLogin,
  onFacebookLogin,
  onEmailLogin,
}) {
  if (screenKey === 'login') {
    return (
      <LoginScreen
        loading={loginBusy}
        facebookLoading={facebookLoginBusy}
        emailLinkStatus={emailLinkStatus}
        emailLinkEmail={emailLinkEmail}
        emailLinkRetryAfterSeconds={emailLinkRetryAfterSeconds}
        authError={authError}
        onNavigate={navigatePublicScreen}
        onLogin={onLogin}
        onFacebookLogin={onFacebookLogin}
        onEmailLogin={onEmailLogin}
      />
    );
  }
  if (screenKey === 'terms') return <TermsScreen />;
  if (screenKey === 'privacy') return <PrivacyScreen />;

  if (screenKey === 'features') {
    return (
      <FeaturesScreen
        onNavigateToLogin={() => navigatePublicScreen('/login')}
        onNavigateToPricing={() => navigatePublicScreen('/pricing')}
        onNavigateToArticle={(slug) => navigatePublicScreen(`/articles/${slug}`)}
      />
    );
  }
  if (screenKey === 'pricing') {
    return (
      <PricingScreen
        onNavigateToLogin={() => navigatePublicScreen('/login')}
        onNavigateToFeatures={() => navigatePublicScreen('/features')}
      />
    );
  }
  if (screenKey === 'articles') {
    return (
      <ArticlesScreen
        onNavigateToArticle={(slug) => navigatePublicScreen(`/articles/${slug}`)}
        onNavigateToMethodology={() => navigatePublicScreen('/methodology')}
        onNavigateToAbout={() => navigatePublicScreen('/about')}
      />
    );
  }
  if (screenKey?.startsWith?.('article:')) {
    const slug = screenKey.replace('article:', '');
    return (
      <ArticleDetailScreen
        slug={slug}
        onBack={() => navigatePublicScreen('/articles')}
        onNavigate={navigatePublicScreen}
      />
    );
  }
  if (screenKey === 'roadmap') return <RoadmapScreen onNavigate={navigatePublicScreen} />;
  if (screenKey === 'about') {
    return (
      <AboutScreen
        onNavigateToLogin={() => navigatePublicScreen('/login')}
        onNavigateToRoadmap={() => navigatePublicScreen('/roadmap')}
        onNavigateToMethodology={() => navigatePublicScreen('/methodology')}
        onNavigateToArticles={() => navigatePublicScreen('/articles')}
      />
    );
  }
  if (screenKey === 'methodology') {
    return (
      <MethodologyScreen
        onNavigateToArticles={() => navigatePublicScreen('/articles')}
        onNavigateToAbout={() => navigatePublicScreen('/about')}
        onNavigateToArticle={(slug) => navigatePublicScreen(`/articles/${slug}`)}
      />
    );
  }

  // Info pages (about, faq, support, contact, feedback, etc.)
  const infoPage = screenKey ? getPublicInfoPage(screenKey) : null;
  if (infoPage) {
    return <InfoPageScreen page={infoPage} onNavigate={navigatePublicScreen} pathname={`/${screenKey}`} />;
  }

  // Landing
  return (
    <LandingScreen
      onNavigateToLogin={() => navigatePublicScreen('/login')}
      onNavigateToFeatures={() => navigatePublicScreen('/features')}
      onNavigateToPricing={() => navigatePublicScreen('/pricing')}
    />
  );
}
