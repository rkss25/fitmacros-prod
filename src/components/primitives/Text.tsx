import {
  Text as ReactNativeText,
  StyleSheet,
  type StyleProp,
  type TextProps as ReactNativeTextProps,
  type TextStyle,
} from 'react-native';

import {
  lineHeight,
  typographyTokens,
} from '../../design/tokens';
import { useFitmacrosTheme } from '../../design/ThemeProvider';
import type { TextTone, TextVariant } from './primitiveContracts';

export type TextProps = Omit<ReactNativeTextProps, 'style'> & {
  variant?: TextVariant;
  tone?: TextTone;
  style?: StyleProp<TextStyle>;
};

export function Text({
  variant = 'body',
  tone = 'primary',
  style,
  ...props
}: TextProps) {
  const theme = useFitmacrosTheme();

  return (
    <ReactNativeText
      {...props}
      style={[
        variantStyles[variant],
        { color: resolveToneColor(tone, theme.colors) },
        style,
      ]}
    />
  );
}

function resolveToneColor(
  tone: TextTone,
  colors: ReturnType<typeof useFitmacrosTheme>['colors']
): string {
  switch (tone) {
    case 'secondary':
      return colors.textSecondary;
    case 'muted':
      return colors.textMuted;
    case 'soft':
      return colors.textSoft;
    case 'accent':
      return colors.accent;
    case 'danger':
      return colors.danger;
    case 'success':
      return colors.success;
    case 'premium':
      return colors.premium;
    case 'primary':
    default:
      return colors.text;
  }
}

const { sizes, weights, lineHeightMultipliers } = typographyTokens;

const variantStyles = StyleSheet.create<Record<TextVariant, TextStyle>>({
  body: {
    fontSize: sizes.body,
    fontWeight: weights.regular,
    lineHeight: lineHeight(sizes.body, lineHeightMultipliers.body),
  },
  bodySmall: {
    fontSize: sizes.label,
    fontWeight: weights.regular,
    lineHeight: lineHeight(sizes.label, lineHeightMultipliers.body),
  },
  caption: {
    fontSize: sizes.caption,
    fontWeight: weights.regular,
    lineHeight: lineHeight(sizes.caption, lineHeightMultipliers.tight),
  },
  micro: {
    fontSize: sizes.micro,
    fontWeight: weights.regular,
    lineHeight: lineHeight(sizes.micro, lineHeightMultipliers.tight),
  },
  label: {
    fontSize: sizes.caption,
    fontWeight: weights.semibold,
    lineHeight: lineHeight(sizes.caption, lineHeightMultipliers.tight),
  },
  screenTitle: {
    fontSize: sizes.titleSm,
    fontWeight: weights.semibold,
    lineHeight: lineHeight(sizes.titleSm, lineHeightMultipliers.snug),
  },
  sectionTitle: {
    fontSize: sizes.label,
    fontWeight: weights.semibold,
    lineHeight: lineHeight(sizes.label, lineHeightMultipliers.tight),
  },
  cardTitle: {
    fontSize: sizes.label,
    fontWeight: weights.semibold,
    lineHeight: lineHeight(sizes.label, lineHeightMultipliers.body),
  },
  metric: {
    fontSize: sizes.metric,
    fontWeight: weights.semibold,
    lineHeight: lineHeight(sizes.metric, lineHeightMultipliers.tight),
  },
  button: {
    fontSize: sizes.label,
    fontWeight: weights.semibold,
    lineHeight: lineHeight(sizes.label, lineHeightMultipliers.tight),
  },
  navigationTitle: {
    fontSize: sizes.navigationTitle,
    fontWeight: weights.semibold,
    lineHeight: lineHeight(sizes.navigationTitle, lineHeightMultipliers.snug),
  },
  screenHeading: {
    fontSize: sizes.screenHeading,
    fontWeight: weights.semibold,
    lineHeight: lineHeight(sizes.screenHeading, lineHeightMultipliers.snug),
  },
  sectionHeading: {
    fontSize: sizes.label,
    fontWeight: weights.semibold,
    lineHeight: lineHeight(sizes.label, lineHeightMultipliers.tight),
  },
  rowTitle: {
    fontSize: sizes.rowTitle,
    fontWeight: weights.medium,
    lineHeight: lineHeight(sizes.rowTitle, lineHeightMultipliers.snug),
  },
  rowDetail: {
    fontSize: sizes.rowDetail,
    fontWeight: weights.regular,
    lineHeight: lineHeight(sizes.rowDetail, lineHeightMultipliers.body),
  },
  metricPrimary: {
    fontSize: sizes.metric,
    fontWeight: weights.semibold,
    lineHeight: lineHeight(sizes.metric, lineHeightMultipliers.tight),
  },
  metricSecondary: {
    fontSize: sizes.label,
    fontWeight: weights.semibold,
    lineHeight: lineHeight(sizes.label, lineHeightMultipliers.tight),
  },
  controlLabel: {
    fontSize: sizes.label,
    fontWeight: weights.semibold,
    lineHeight: lineHeight(sizes.label, lineHeightMultipliers.tight),
  },
  tabLabel: {
    fontSize: sizes.tabLabel,
    fontWeight: weights.semibold,
    lineHeight: lineHeight(sizes.tabLabel, lineHeightMultipliers.tight),
  },
});
