import { Redirect, useLocalSearchParams, usePathname } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import type { PropsWithChildren } from 'react';

import { LoadingIndicator } from '@/components/primitives/LoadingIndicator';
import { useFitmacrosTheme } from '@/design/ThemeProvider';
import { resolveAuthRouteGate, type AuthRouteGateKind } from '@/runtime/auth/authSessionModel';
import { useAuthSession } from '@/runtime/auth/AuthSessionContext';

import { resolveNativeProtectedReturnPath } from './nativeAuthReturnIntent';

export type AuthRouteBoundaryProps = PropsWithChildren<{
  kind: AuthRouteGateKind;
}>;

type AuthReturnParams = {
  returnTo?: string | string[];
};

export default function AuthRouteBoundary({ children, kind }: AuthRouteBoundaryProps) {
  const theme = useFitmacrosTheme();
  const session = useAuthSession();
  const pathname = usePathname() || '';
  const params = useLocalSearchParams<AuthReturnParams>();
  const returnTo = resolveNativeProtectedReturnPath(params.returnTo);
  const currentProtectedPath = kind === 'protected'
    ? resolveNativeProtectedReturnPath(pathname)
    : null;
  const decision = resolveAuthRouteGate({
    kind,
    status: session.status,
    onboardingStatus: session.onboardingStatus,
  });

  if (decision.action === 'loading') {
    return (
      <View style={[styles.loading, { backgroundColor: theme.colors.systemBackground }]}>
        <LoadingIndicator label="" accessibilityLabel="Loading fitmacros" size="large" />
      </View>
    );
  }

  if (decision.action === 'redirect') {
    if (kind === 'protected' && decision.href === '/login' && currentProtectedPath) {
      return (
        <Redirect
          href={{
            pathname: '/login',
            params: { returnTo: currentProtectedPath },
          } as never}
        />
      );
    }

    if (kind === 'auth' && decision.href === '/onboarding' && returnTo) {
      return (
        <Redirect
          href={{
            pathname: '/onboarding',
            params: { returnTo },
          } as never}
        />
      );
    }

    if ((kind === 'auth' || kind === 'onboarding') && decision.href === '/today' && returnTo) {
      return <Redirect href={returnTo as never} />;
    }

    return <Redirect href={decision.href as never} />;
  }

  return children;
}

const styles = StyleSheet.create({
  loading: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    minHeight: 240,
    padding: 24,
  },
});
