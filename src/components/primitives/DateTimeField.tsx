import { StyleSheet, View } from 'react-native';

import { spacingTokens } from '../../design/tokens';
import { Input } from './Input';
import type { DateTimeFieldProps } from './DateTimeField.types';
import {
  formatDateTimeFieldValue,
  parseDateTimeFieldValue,
} from './dateTimeFieldModel';

export type { DateTimeFieldMode, DateTimeFieldProps } from './DateTimeField.types';

/**
 * Universal fallback. Native and web builds resolve their platform-specific
 * implementations; this keeps TypeScript/module consumers functional in tools
 * that do not apply Expo platform suffix resolution.
 */
export function DateTimeField({
  label,
  value,
  onValueChange,
  mode = 'date',
  disabled = false,
  helperText,
  error,
  accessibilityLabel,
  accessibilityHint,
  testID,
}: DateTimeFieldProps) {
  const formattedValue = formatDateTimeFieldValue(value, mode);

  return (
    <View style={styles.root}>
      <Input
        label={label}
        value={formattedValue}
        editable={!disabled}
        helperText={helperText}
        error={error}
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={accessibilityHint}
        testID={testID}
        keyboardIntent="text"
        onChangeText={(rawValue) => {
          const parsed = parseDateTimeFieldValue(rawValue, mode, value);
          if (parsed) onValueChange(parsed);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: spacingTokens.sm,
    width: '100%',
  },
});
