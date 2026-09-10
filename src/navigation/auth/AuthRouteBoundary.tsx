import { Redirect } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import type { PropsWithChildren } from 'react';

import { LoadingIndicator } from '@/components/primitives/LoadingIndicator';
import { useFitmacrosTheme } from '@/design/ThemeProvider';
import { resolveAuthRouteGate, type AuthRouteGateKind } from '@/runtime/auth/authSessionModel';
import { useAuthSession } from '@/runtime/auth/AuthSessionContext';

export type AuthRouteBoundaryProps = PropsWithChildren<{
  kind: AuthRouteGateKind;
}>;

export default function AuthRouteBoundary({ children, kind }: AuthRouteBoundaryProps) {
  const theme = useFitmacrosTheme();
  const session = useAuthSession();
  const decision = resolveAuthRouteGate({
    kind,
    status: session.status,
    onboardingStatus: session.onboardingStatus,
  });

  if (decision.action === 'loading') {
    // During an explicit provider handoff, keep the existing login surface
    // mounted until the session resolves. The protected runtime owns the one
    // real startup/bootstrap loader after navigation, so this avoids a second
    // full-screen spinner between the popup and the app.
    if (kind === 'auth' && session.authLoginHandoffActive) {
      return children;
    }

    return (
      <View style={[styles.loading, { backgroundColor: theme.colors.systemBackground }]}> 
        <LoadingIndicator label="" accessibilityLabel="Loading fitmacros" size="large" />
      </View>
    );
  }

  if (decision.action === 'redirect') {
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
