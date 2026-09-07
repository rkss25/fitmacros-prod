import { StyleSheet, View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';

import { spacingTokens } from '../../design/tokens';
import { Text } from './Text';

export type SectionProps = Omit<ViewProps, 'style'> & {
  title?: string;
  description?: string;
  gap?: number;
  style?: StyleProp<ViewStyle>;
};

export function Section({
  title,
  description,
  gap = spacingTokens.section,
  style,
  children,
  ...props
}: SectionProps) {
  return (
    <View {...props} style={[styles.root, { gap }, style]}>
      {title || description ? (
        <View style={styles.header}>
          {title ? <Text variant="sectionTitle">{title}</Text> : null}
          {description ? <Text variant="bodySmall" tone="secondary">{description}</Text> : null}
        </View>
      ) : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    width: '100%',
  },
  header: {
    gap: spacingTokens.xs,
  },
});
