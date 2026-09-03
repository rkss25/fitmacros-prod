import PublicBackButton from '../components/layout/PublicBackButton';
import InfoPageScreen from '../features/public/InfoPageScreen';
import PwaInstallHelpScreen from '../features/more/PwaInstallHelpScreen';
import DeleteAccountScreen from '../features/account/DeleteAccountScreen';
import PrivacyScreen from '../features/legal/PrivacyScreen';
import TermsScreen from '../features/legal/TermsScreen';
import { getPublicInfoPage } from '../features/public/publicContentRuntime';
import { isBlockedAuthenticatedMoreScreen } from './authenticatedMoreScreenAccess';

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
  contact: { render: (props) => renderMoreInfoPage('contact', props) },
  support: { render: (props) => renderMoreInfoPage('support', props) },
  faq: { render: (props) => renderMoreInfoPage('faq', props) },
  troubleshooting: { render: (props) => renderMoreInfoPage('troubleshooting', props) },
  'delete-account': { render: () => <DeleteAccountScreen /> },
  status: { render: (props) => renderMoreInfoPage('status', props) },
  'install-app': { render: (props) => <PwaInstallHelpScreen {...props} /> },
  feedback: { render: (props) => renderMoreInfoPage('feedback', props) },
  cookies: { render: (props) => renderMoreInfoPage('cookies', props) },
  terms: { render: (props) => <TermsScreen {...props} /> },
  privacy: { render: (props) => <PrivacyScreen {...props} /> },
};

export function renderMoreContextScreen({
  moreContextScreen = '',
  openMoreContextScreen,
  resetMoreContextScreen,
  setActiveTab,
} = {}) {
  if (isBlockedAuthenticatedMoreScreen(moreContextScreen)) {
    return null;
  }

  const activeMoreScreen = moreContextScreen ? moreScreens[moreContextScreen] : null;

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
