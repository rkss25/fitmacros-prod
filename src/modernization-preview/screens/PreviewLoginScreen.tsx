import { useState } from 'react';

import { usePreviewState } from '../state/PreviewStateProvider';
import { AuthLoginShell, BrandLockup } from '../components/Shells';
import {
  AuthBrandSlot,
  AuthDivider,
  AuthIntro,
  AuthLegalNotice,
  AuthProviderStack,
  MagicEmailSignInCard,
  ProviderAuthButton,
} from '../components/Auth';

export default function PreviewLoginScreen() {
  const { dispatch } = usePreviewState();
  const [email, setEmail] = useState('');

  return (
    <AuthLoginShell>
      <AuthBrandSlot><BrandLockup /></AuthBrandSlot>
      <AuthIntro
        title="Welcome back"
        subtitle="Sign in to your account to continue tracking your nutrition and reach your goals."
      />
      <MagicEmailSignInCard
        email={email}
        onEmailChange={setEmail}
        onSubmit={() => dispatch({ type: 'START_ONBOARDING', method: 'magic-email' })}
      />
      <AuthDivider />
      <AuthProviderStack>
        <ProviderAuthButton provider="google" onPress={() => dispatch({ type: 'START_ONBOARDING', method: 'google' })} />
        <ProviderAuthButton provider="facebook" onPress={() => dispatch({ type: 'START_ONBOARDING', method: 'facebook' })} />
      </AuthProviderStack>
      <AuthLegalNotice>By continuing, you agree to our Terms of Service and Privacy Policy.</AuthLegalNotice>
    </AuthLoginShell>
  );
}

