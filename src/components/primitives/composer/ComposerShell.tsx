import { StyleSheet, View } from 'react-native';

import { spacingTokens } from '../../../design/tokens';
import { Overlay } from '../Overlay';
import { Text } from '../Text';
import type { ComposerShellProps } from './ComposerShell.types';

export function ComposerShell({
  open,
  onClose,
  children,
  title,
  accessibilityLabel,
  presentation = 'sheet',
  panelStyle,
}: ComposerShellProps) {
  return (
    <Overlay
      open={open}
      onClose={onClose}
      position={presentation === 'sheet' ? 'bottom' : 'center'}
      accessibilityLabel={accessibilityLabel || title || 'Composer'}
      panelStyle={panelStyle}
    >
      {title ? (
        <View style={styles.header}>
          <Text variant="cardTitle">{title}</Text>
        </View>
      ) : null}
      {children}
    </Overlay>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: spacingTokens.lg,
    paddingTop: spacingTokens.lg,
  },
});
