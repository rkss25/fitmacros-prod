import type { ComponentType } from 'react';

export type LoginScreenProps = {
  loading?: boolean;
  facebookLoading?: boolean;
  emailLinkStatus?: string;
  emailLinkEmail?: string;
  emailLinkRetryAfterSeconds?: number;
  onLogin?: () => void;
  onNavigate?: (path: string) => void;
  onFacebookLogin?: (() => void) | null;
  onEmailLogin?: ((email: string) => void) | null;
  authError?: string;
};

declare const LoginScreen: ComponentType<LoginScreenProps>;

export default LoginScreen;
