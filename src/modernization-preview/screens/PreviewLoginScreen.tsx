import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { previewPublicPalette, previewSpacing } from '../foundation/tokens';
import { previewIcons } from '../foundation/icons';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { usePreviewState } from '../state/PreviewStateProvider';
import { AuthLoginShell, BrandLockup } from '../components/Shells';
import { FormControl } from '../components/FormControl';
import { PreviewText } from '../components/PreviewText';
import { SurfaceCard } from '../components/Cards';
import { ProviderAuthButton } from '../components/Auth';
import { Button } from '../components/Button';

export default function PreviewLoginScreen() {
  const theme = usePreviewTheme();
  const { dispatch } = usePreviewState();
  const [email, setEmail] = useState('');
  const Mail = previewIcons.magicEmail;

  return (
    <AuthLoginShell>
      <View style={styles.brand}><BrandLockup /></View>
      <View style={styles.heading}>
        <PreviewText variant="hero" style={styles.title}>Welcome back</PreviewText>
        <PreviewText tone="muted" style={styles.subtitle}>Sign in to your account to continue tracking your nutrition and reach your goals.</PreviewText>
      </View>

      <SurfaceCard style={styles.emailCard}>
        <View style={styles.emailHeading}>
          <View style={[styles.emailIcon, { backgroundColor: '#E9F7F1' }]}><Mail size={18} color={previewPublicPalette.forest} /></View>
          <View style={styles.emailHeadingCopy}>
            <PreviewText variant="label" style={styles.emailTitle}>Sign in with email</PreviewText>
            <PreviewText variant="caption" tone="muted" style={styles.helper}>We'll send you a magic link to sign in instantly and securely.</PreviewText>
          </View>
        </View>
        <FormControl
          label="Email address"
          value={email}
          onChangeText={setEmail}
          placeholder="you@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          accessibilityLabel="Email address"
        />
        <Button variant="public-primary" fullWidth onPress={() => dispatch({ type: 'START_ONBOARDING', method: 'magic-email' })}>Send magic link →</Button>
      </SurfaceCard>

      <View style={styles.orRow}>
        <View style={[styles.line, { backgroundColor: theme.colors.divider }]} />
        <PreviewText variant="caption" tone="muted" style={styles.orText}>Or continue with</PreviewText>
        <View style={[styles.line, { backgroundColor: theme.colors.divider }]} />
      </View>

      <View style={styles.providers}>
        <ProviderAuthButton provider="google" onPress={() => dispatch({ type: 'START_ONBOARDING', method: 'google' })} />
        <ProviderAuthButton provider="facebook" onPress={() => dispatch({ type: 'START_ONBOARDING', method: 'facebook' })} />
      </View>

      <PreviewText variant="caption" tone="muted" style={styles.legal}>
        By continuing, you agree to our Terms of Service and Privacy Policy.
      </PreviewText>
    </AuthLoginShell>
  );
}

const styles = StyleSheet.create({
  brand: { alignItems: 'center', marginBottom: 10, transform: [{ scale: 1.16 }] },
  heading: { gap: 4, marginBottom: 8, paddingHorizontal: 18 },
  title: { textAlign: 'center', fontSize: 29, lineHeight: 34 },
  subtitle: { textAlign: 'center', fontSize: 13.5, lineHeight: 18 },
  emailCard: { gap: previewSpacing.sm, padding: 13 },
  emailHeading: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  emailIcon: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  emailHeadingCopy: { flex: 1, gap: 2 },
  emailTitle: { fontSize: 12.5, lineHeight: 16 },
  helper: { fontSize: 9.8, lineHeight: 13 },
  orRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 2 },
  line: { height: 1, flex: 1 },
  orText: { fontSize: 10, lineHeight: 13 },
  providers: { gap: 8 },
  legal: { textAlign: 'center', fontSize: 9.3, lineHeight: 12.5, paddingHorizontal: 20, marginTop: 4 },
});
