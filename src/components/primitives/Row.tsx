import { StyleSheet, View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';

import { spacingTokens } from '../../design/tokens';

export type RowProps = Omit<ViewProps, 'style'> & {
  gap?: number;
  align?: ViewStyle['alignItems'];
  justify?: ViewStyle['justifyContent'];
  wrap?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Row({
  gap = spacingTokens.sm,
  align = 'center',
  justify = 'flex-start',
  wrap = false,
  style,
  ...props
}: RowProps) {
  return (
    <View
      {...props}
      style={[
        styles.root,
        { gap, alignItems: align, justifyContent: justify, flexWrap: wrap ? 'wrap' : 'nowrap' },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  root: {
    flexDirection: 'row',
    minWidth: 0,
  },
});
