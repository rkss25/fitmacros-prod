import { useRouter } from 'expo-router';

import RouteSeo from '@/web/seo/RouteSeo';
import LoginScreen from '@/features/auth/LoginScreen';
import { useAuthSession } from '@/runtime/auth/AuthSessionContext';

export default function AuthLoginScreen() {
  const router = useRouter();
  const session = useAuthSession();

  const navigate = (path: string) => {
    router.push(path as never);
  };

  return (
    <>
      <RouteSeo path="/login" />
      <LoginScreen
        loading={session.googleLoginInProgress}
        facebookLoading={session.facebookLoginInProgress}
        emailLinkStatus={session.emailLinkStatus}
        emailLinkEmail={session.emailLinkEmail}
        emailLinkRetryAfterSeconds={session.emailLinkRetryAfterSeconds}
        authError={session.authError}
        onNavigate={navigate}
        onLogin={() => {
          void session.loginWithGoogle().catch(() => {});
        }}
        onFacebookLogin={session.providers.facebook.available ? () => {
          void session.loginWithFacebook().catch(() => {});
        } : null}
        onEmailLogin={(email: string) => {
          void session.loginWithEmailLink(email).catch(() => {});
        }}
      />
    </>
  );
}
