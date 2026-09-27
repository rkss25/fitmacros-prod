import type { ReactNode } from 'react';
import Svg, { Circle, Path, Text as SvgText } from 'react-native-svg';

import { previewIcons } from '../foundation/icons';
import { Button } from './Button';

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
