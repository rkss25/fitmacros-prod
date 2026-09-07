import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';

import { Button, Card, Feedback, Input, Text } from '@/components/primitives';
import { spacingTokens } from '@/design/tokens';
import { useFitmacrosTheme } from '@/design/ThemeProvider';
import { getEmailButtonLabel } from '@/features/auth/authLoginPresentation';
import { useAuthSession } from '@/runtime/auth/AuthSessionContext';

export default function AuthLoginScreen() {
  const router = useRouter();
  const theme = useFitmacrosTheme();
  const session = useAuthSession();
  const [email, setEmail] = useState('');
  const authBusy = session.googleLoginInProgress
    || session.facebookLoginInProgress
    || session.emailLinkStatus === 'sending'
    || session.emailLinkStatus === 'completing';
  const providerReason = session.providers.google.reason
    || session.providers.facebook.reason
    || session.providers.emailLink.reason
    || '';

  return (
    <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        style={{ backgroundColor: theme.colors.systemBackground }}
      >
        <Card style={styles.card}>
          <View style={styles.copy}>
            <Text accessibilityRole="header" variant="screenTitle">Sign in to continue</Text>
            <Text tone="secondary">
              Access your account and keep tracking with fitmacros.
            </Text>
          </View>

          {session.authError ? (
            <Feedback message={session.authError} variant="error" />
          ) : providerReason ? (
            <Feedback message={providerReason} variant="info" />
          ) : null}

          <View accessibilityLabel="Sign in options" style={styles.actions}>
            <Button
              accessibilityLabel="Continue with Google"
              disabled={authBusy || !session.providers.google.available}
              fullWidth
              onPress={() => {
                void session.loginWithGoogle().catch(() => {});
              }}
              size="large"
            >
              Continue with Google
            </Button>

            <Button
              accessibilityLabel="Continue with Facebook"
              disabled={authBusy || !session.providers.facebook.available}
              fullWidth
              onPress={() => {
                void session.loginWithFacebook().catch(() => {});
              }}
              size="large"
              variant="secondary"
            >
              Continue with Facebook
            </Button>

            <Text style={styles.orDivider} tone="muted" variant="caption">or</Text>

            <Input
              accessibilityLabel="Email"
              autoCapitalize="none"
              autoComplete="email"
              editable={!authBusy}
              inputMode="email"
              onChangeText={setEmail}
              placeholder="Email"
              value={email}
            />

            <Button
              accessibilityLabel={getEmailButtonLabel(session.emailLinkStatus)}
              disabled={authBusy || !session.providers.emailLink.available}
              fullWidth
              onPress={() => {
                void session.loginWithEmailLink(email.trim()).catch(() => {});
              }}
              size="large"
              variant="secondary"
            >
              {getEmailButtonLabel(session.emailLinkStatus)}
            </Button>
          </View>

          <Text tone="muted" variant="caption">
            By continuing, you accept the fitmacros{' '}
            <Text
              accessibilityRole="link"
              onPress={() => router.push('/terms' as never)}
              style={styles.link}
              tone="muted"
              variant="caption"
            >
              Terms
            </Text>{' '}
            and{' '}
            <Text
              accessibilityRole="link"
              onPress={() => router.push('/privacy' as never)}
              style={styles.link}
              tone="muted"
              variant="caption"
            >
              Privacy Policy
            </Text>.
          </Text>
        </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  actions: {
    gap: spacingTokens.md,
    width: '100%',
  },
  card: {
    gap: spacingTokens.lg,
    maxWidth: 440,
  },
  copy: {
    gap: spacingTokens.sm,
  },
  link: {
    textDecorationLine: 'underline',
  },
  orDivider: {
    textAlign: 'center',
  },
  scrollContent: {
    alignItems: 'center',
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacingTokens.page,
  },
});
