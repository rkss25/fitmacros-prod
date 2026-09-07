import {
  StyleSheet,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

import { controlTokens, radiusTokens, spacingTokens, typographyTokens } from '../../design/tokens';
import { useFitmacrosTheme } from '../../design/ThemeProvider';
import { resolveAccessibilityLabel } from './accessibility';
import { Text } from './Text';

export type InputProps = Omit<TextInputProps, 'style'> & {
  label?: string;
  helperText?: string;
  error?: string;
  containerStyle?: StyleProp<ViewStyle>;
  inputStyle?: StyleProp<TextStyle>;
};

export function Input({
  label,
  helperText,
  error,
  containerStyle,
  inputStyle,
  accessibilityLabel,
  accessibilityHint,
  editable = true,
  inputMode,
  ...props
}: InputProps) {
  const theme = useFitmacrosTheme();
  const supportText = error || helperText;

  return (
    <View style={[styles.container, containerStyle]}>
      {label ? <Text variant="label">{label}</Text> : null}
      <TextInput
        {...props}
        editable={editable}
        inputMode={inputMode}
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
