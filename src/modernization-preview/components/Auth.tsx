import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path, Text as SvgText } from 'react-native-svg';

import { previewIcons } from '../foundation/icons';
import { previewTextPresets, previewSpacing  } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { Button } from './Button';
import { SurfaceCard } from './Cards';
import { FormControl } from './FormControl';
import { PreviewText } from './PreviewText';

export type PreviewAuthProvider = 'google' | 'facebook' | 'magic-email';

function GoogleBrandMark() {
  return (
    <Svg width={19} height={19} viewBox="0 0 24 24" accessibilityLabel="Google">
      <Path fill="#4285F4" d="M21.35 12.18c0-.67-.06-1.32-.17-1.95H12v3.69h5.25a4.49 4.49 0 0 1-1.95 2.94v2.39h3.15c1.84-1.7 2.9-4.2 2.9-7.07Z" />
      <Path fill="#34A853" d="M12 21.7c2.63 0 4.84-.87 6.45-2.45l-3.15-2.39c-.87.59-1.99.94-3.3.94-2.54 0-4.7-1.72-5.47-4.03H3.28v2.47A9.75 9.75 0 0 0 12 21.7Z" />
      <Path fill="#FBBC05" d="M6.53 13.77A5.86 5.86 0 0 1 6.23 12c0-.62.11-1.22.3-1.77V7.76H3.28A9.73 9.73 0 0 0 2.3 12c0 1.57.38 3.05.98 4.24l3.25-2.47Z" />
      <Path fill="#EA4335" d="M12 6.2c1.43 0 2.72.49 3.73 1.45l2.79-2.79A9.38 9.38 0 0 0 12 2.3a9.75 9.75 0 0 0-8.72 5.46l3.25 2.47C7.3 7.92 9.46 6.2 12 6.2Z" />
    </Svg>
  );
}

function FacebookBrandMark() {
  return (
    <Svg width={19} height={19} viewBox="0 0 24 24" accessibilityLabel="Facebook">
      <Circle cx="12" cy="12" r="10" fill="#1877F2" />
      <SvgText x="12" y="17.1" textAnchor="middle" fontSize="16" fontWeight="700" fill="#FFFFFF">f</SvgText>
    </Svg>
  );
}

export function ProviderAuthButton({
  provider,
  onPress,
  brandMark,
  label,
}: {
  provider: PreviewAuthProvider;
  onPress: () => void;
  brandMark?: ReactNode;
  label?: string;
}) {
  const defaultLabel = provider === 'google' ? 'Continue with Google' : provider === 'facebook' ? 'Continue with Facebook' : 'Send magic link';
  const icon = brandMark || (provider === 'magic-email'
    ? (() => { const Icon = previewIcons.magicEmail; return <Icon size={18} color="#FFFFFF" />; })()
    : provider === 'google' ? <GoogleBrandMark /> : <FacebookBrandMark />);
  return (
    <Button fullWidth variant={provider === 'magic-email' ? 'public-primary' : 'secondary'} onPress={onPress} icon={icon}>
      {label || defaultLabel}
    </Button>
  );
}


export function AuthBrandSlot({ children }: { children: ReactNode }) {
  return <View style={styles.brand}>{children}</View>;
}

export function AuthIntro({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <View style={styles.heading}>
      <PreviewText variant="hero" style={styles.title}>{title}</PreviewText>
      <PreviewText tone="muted" style={styles.subtitle}>{subtitle}</PreviewText>
    </View>
  );
}

export function MagicEmailSignInCard({
  email,
  onEmailChange,
  onSubmit,
}: {
  email: string;
  onEmailChange: (email: string) => void;
  onSubmit: () => void;
}) {
  const Mail = previewIcons.magicEmail;
  const theme = usePreviewTheme();
  return (
    <SurfaceCard style={styles.emailCard}>
      <View style={styles.emailHeading}>
        <View style={[styles.emailIcon, { backgroundColor: theme.accent.surface }]}><Mail size={18} color={theme.accent.foreground} /></View>
        <View style={styles.emailHeadingCopy}>
          <PreviewText variant="label" style={styles.emailTitle}>Sign in with email</PreviewText>
          <PreviewText variant="caption" tone="muted" style={styles.helper}>We'll send you a magic link to sign in instantly and securely.</PreviewText>
        </View>
      </View>
      <FormControl
        label="Email address"
        value={email}
        onChangeText={onEmailChange}
        placeholder="you@example.com"
        keyboardType="email-address"
        autoCapitalize="none"
        accessibilityLabel="Email address"
      />
      <Button variant="public-primary" fullWidth onPress={onSubmit}>Send magic link →</Button>
    </SurfaceCard>
  );
}

export function AuthDivider({ label = 'Or continue with' }: { label?: string }) {
  const theme = usePreviewTheme();
  return (
    <View style={styles.orRow}>
      <View style={[styles.line, { backgroundColor: theme.colors.divider }]} />
      <PreviewText variant="caption" tone="muted" style={styles.orText}>{label}</PreviewText>
      <View style={[styles.line, { backgroundColor: theme.colors.divider }]} />
    </View>
  );
}

export function AuthProviderStack({ children }: { children: ReactNode }) {
  return <View style={styles.providers}>{children}</View>;
}

export function AuthLegalNotice({ children }: { children: ReactNode }) {
  return <PreviewText variant="caption" tone="muted" style={styles.legal}>{children}</PreviewText>;
}

const styles = StyleSheet.create({
  brand: { alignItems: 'center', marginBottom: 10, transform: [{ scale: 1.16 }] },
  heading: { gap: 4, marginBottom: 8, paddingHorizontal: 18 },
  title: { textAlign: 'center', ...previewTextPresets.display },
  subtitle: { textAlign: 'center', ...previewTextPresets.helper },
  emailCard: { gap: previewSpacing.sm, padding: 13 },
  emailHeading: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  emailIcon: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  emailHeadingCopy: { flex: 1, gap: 2 },
  emailTitle: { ...previewTextPresets.context },
  helper: { ...previewTextPresets.micro },
  orRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 2 },
  line: { height: 1, flex: 1 },
  orText: { ...previewTextPresets.micro },
  providers: { gap: 8 },
  legal: { textAlign: 'center', ...previewTextPresets.micro, paddingHorizontal: 20, marginTop: 4 },
});
