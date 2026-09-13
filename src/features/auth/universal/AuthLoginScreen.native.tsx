import { useEffect, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import * as AppleAuthentication from 'expo-apple-authentication';
import { useRouter } from 'expo-router';

import { Button, Card, Feedback, FormScrollView, Input, Text } from '@/components/primitives';
import { spacingTokens } from '@/design/tokens';
import { useFitmacrosTheme } from '@/design/ThemeProvider';
import {
  getEmailButtonLabel,
  getEmailStatusMessage,
} from '@/features/auth/authLoginPresentation';
import { useAuthSession } from '@/runtime/auth/AuthSessionContext';

export default function AuthLoginScreen() {
  const router = useRouter();
  const theme = useFitmacrosTheme();
  const session = useAuthSession();
  const [email, setEmail] = useState('');
  const [appleAvailable, setAppleAvailable] = useState(false);

  useEffect(() => {
    if (session.emailLinkEmail && session.emailLinkEmail !== email) {
      setEmail(session.emailLinkEmail);
    }
  }, [email, session.emailLinkEmail]);

  useEffect(() => {
    let active = true;
    if (Platform.OS !== 'ios' || !session.providers.apple.available) {
      setAppleAvailable(false);
      return () => { active = false; };
    }

    void AppleAuthentication.isAvailableAsync()
      .then((available) => {
        if (active) setAppleAvailable(available);
      })
      .catch(() => {
        if (active) setAppleAvailable(false);
      });

    return () => {
      active = false;
    };
  }, [session.providers.apple.available]);

  const authBusy = session.googleLoginInProgress
    || session.facebookLoginInProgress
    || session.appleLoginInProgress
    || session.emailLinkStatus === 'sending'
    || session.emailLinkStatus === 'completing';
  const emailStatusMessage = getEmailStatusMessage(
    session.emailLinkStatus,
    session.emailLinkEmail,
    0,
    session.emailLinkRetryAfterSeconds,
  );
  const googleUnavailableMessage = !session.providers.google.available
    ? session.providers.google.reason || ''
    : '';

  return (
    <FormScrollView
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
        ) : emailStatusMessage ? (
          <Feedback message={emailStatusMessage} variant="info" />
        ) : googleUnavailableMessage ? (
          <Feedback message={googleUnavailableMessage} variant="info" />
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

          {appleAvailable ? (
            <AppleAuthentication.AppleAuthenticationButton
              buttonStyle={theme.mode === 'dark'
                ? AppleAuthentication.AppleAuthenticationButtonStyle.WHITE
                : AppleAuthentication.AppleAuthenticationButtonStyle.BLACK}
              buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
              cornerRadius={8}
              onPress={() => {
                if (!authBusy) void session.loginWithApple().catch(() => {});
              }}
              style={styles.appleButton}
            />
          ) : null}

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
            editable={!authBusy}
            keyboardIntent="email"
            onChangeText={setEmail}
            placeholder="Email"
            returnKeyType="done"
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
    </FormScrollView>
  );
}

const styles = StyleSheet.create({
  actions: {
    gap: spacingTokens.md,
    width: '100%',
  },
  appleButton: {
    height: 48,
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
