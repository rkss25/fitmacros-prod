import type { ChangeEvent, CSSProperties } from 'react';
import { View } from 'react-native';

import { controlTokens, radiusTokens, spacingTokens, typographyTokens } from '../../design/tokens';
import { useFitmacrosTheme } from '../../design/ThemeProvider';
import { resolveAccessibilityLabel } from './accessibility';
import type { DateTimeFieldProps } from './DateTimeField.types';
import {
  formatDateTimeFieldValue,
  parseDateTimeFieldValue,
} from './dateTimeFieldModel';
import { Text } from './Text';

export type { DateTimeFieldMode, DateTimeFieldProps } from './DateTimeField.types';

export function DateTimeField({
  label,
  value,
  onValueChange,
  mode = 'date',
  disabled = false,
  helperText,
  error,
  minimumDate,
  maximumDate,
  accessibilityLabel,
  accessibilityHint,
  testID,
}: DateTimeFieldProps) {
  const theme = useFitmacrosTheme();
  const supportText = error || helperText;
  const resolvedLabel = resolveAccessibilityLabel(accessibilityLabel, label);
  const style: CSSProperties = {
    background: theme.colors.surface,
    border: `1px solid ${error ? theme.colors.danger : theme.colors.border}`,
    borderRadius: radiusTokens.md,
    color: theme.colors.text,
    font: 'inherit',
    fontSize: typographyTokens.sizes.body,
    minHeight: controlTokens.inputHeight,
    padding: `${spacingTokens.sm}px ${spacingTokens.md}px`,
    width: '100%',
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const parsed = parseDateTimeFieldValue(event.currentTarget.value, mode, value);
    if (parsed) onValueChange(parsed);
  };

  return (
    <View style={{ gap: spacingTokens.sm, width: '100%' }}>
      {label ? <Text variant="label">{label}</Text> : null}
      <input
        aria-invalid={Boolean(error)}
        aria-label={resolvedLabel}
        title={accessibilityHint || supportText || undefined}
        data-testid={testID}
        disabled={disabled}
        max={maximumDate ? formatDateTimeFieldValue(maximumDate, mode) : undefined}
        min={minimumDate ? formatDateTimeFieldValue(minimumDate, mode) : undefined}
        onChange={handleChange}
        style={style}
        type={mode}
        value={formatDateTimeFieldValue(value, mode)}
      />
      {supportText ? (
        <Text variant="caption" tone={error ? 'danger' : 'muted'}>
          {supportText}
        </Text>
      ) : null}
    </View>
  );
}
