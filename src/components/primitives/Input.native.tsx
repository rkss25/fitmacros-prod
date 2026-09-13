import {
  StyleSheet,
  TextInput,
  View,
} from 'react-native';

import { controlTokens, radiusTokens, spacingTokens, typographyTokens } from '../../design/tokens';
import { useFitmacrosTheme } from '../../design/ThemeProvider';
import { resolveAccessibilityLabel } from './accessibility';
import type { InputProps } from './Input.types';
import { getNativeInputIntentDefaults } from './nativeInputIntent';
import { Text } from './Text';

export type { InputKeyboardIntent, InputProps } from './Input.types';

export function Input({
  label,
  helperText,
  error,
  keyboardIntent = 'text',
  containerStyle,
  inputStyle,
  accessibilityLabel,
  accessibilityHint,
  editable = true,
  autoCapitalize,
  autoComplete,
  inputMode,
  keyboardType,
  returnKeyType,
  secureTextEntry,
  textContentType,
  ...props
}: InputProps) {
  const theme = useFitmacrosTheme();
  const supportText = error || helperText;
  const defaults = getNativeInputIntentDefaults(keyboardIntent);

  return (
    <View style={[styles.container, containerStyle]}>
      {label ? <Text variant="label">{label}</Text> : null}
      <TextInput
        {...props}
        editable={editable}
        autoCapitalize={autoCapitalize ?? defaults.autoCapitalize}
        autoComplete={autoComplete ?? defaults.autoComplete}
        inputMode={inputMode ?? defaults.inputMode}
        keyboardType={keyboardType ?? defaults.keyboardType}
        returnKeyType={returnKeyType ?? defaults.returnKeyType}
        secureTextEntry={secureTextEntry ?? defaults.secureTextEntry}
        textContentType={textContentType ?? defaults.textContentType}
        accessibilityLabel={resolveAccessibilityLabel(accessibilityLabel, label)}
        accessibilityHint={accessibilityHint || supportText || undefined}
        accessibilityState={{ disabled: !editable }}
        placeholderTextColor={theme.colors.textSoft}
        selectionColor={theme.colors.accent}
        style={[
          styles.input,
          {
            color: theme.colors.text,
            backgroundColor: theme.colors.surface,
            borderColor: error ? theme.colors.danger : theme.colors.border,
          },
          !editable ? styles.disabled : null,
          inputStyle,
        ]}
      />
      {supportText ? (
        <Text variant="caption" tone={error ? 'danger' : 'muted'}>
          {supportText}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacingTokens.sm,
    width: '100%',
  },
  input: {
    borderRadius: radiusTokens.md,
    borderWidth: 1,
    fontSize: typographyTokens.sizes.body,
    minHeight: controlTokens.inputHeight,
    paddingHorizontal: spacingTokens.md,
    paddingVertical: spacingTokens.sm,
    width: '100%',
  },
  disabled: {
    opacity: 0.58,
  },
});
