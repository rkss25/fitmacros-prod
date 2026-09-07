import { useId, type CSSProperties } from 'react';
import { StyleSheet } from 'react-native';

import { controlTokens, radiusTokens, spacingTokens, typographyTokens } from '../../design/tokens';
import { useFitmacrosTheme } from '../../design/ThemeProvider';
import type { SelectProps } from './Select.types';

export function Select({
  label,
  value,
  options,
  onValueChange,
  placeholder = 'Select an option',
  disabled = false,
  helperText,
  error,
  accessibilityLabel,
  accessibilityHint,
  containerStyle,
  testID,
}: SelectProps) {
  const generatedId = useId().replace(/:/g, '');
  const controlId = `fm-select-${generatedId}`;
  const helperId = helperText ? `${controlId}-helper` : undefined;
  const errorId = error ? `${controlId}-error` : undefined;
  const theme = useFitmacrosTheme();
  const flattenedContainerStyle = StyleSheet.flatten([styles.container, containerStyle]) as CSSProperties;
  const flattenedSelectStyle = StyleSheet.flatten([
    styles.select,
    {
      color: theme.colors.text,
      backgroundColor: theme.colors.surface,
      borderColor: error ? theme.colors.danger : theme.colors.border,
    },
  ]) as CSSProperties;

  return (
    <div style={flattenedContainerStyle} data-testid={testID}>
      {label ? (
        <label htmlFor={controlId} style={labelStyle}>
          {label}
        </label>
      ) : null}
      <select
        id={controlId}
        value={value ?? ''}
        disabled={disabled}
        aria-label={accessibilityLabel || label || undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={[helperId, errorId].filter(Boolean).join(' ') || undefined}
        title={accessibilityHint}
        onChange={(event) => onValueChange?.(event.currentTarget.value)}
        style={flattenedSelectStyle}
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((option) => (
          <option key={option.value} value={option.value} disabled={option.disabled}>
            {option.label}
          </option>
        ))}
      </select>
      {helperText ? (
        <span id={helperId} style={{ ...supportStyle, color: theme.colors.textMuted }}>
          {helperText}
        </span>
      ) : null}
      {error ? (
        <span id={errorId} role="alert" style={{ ...supportStyle, color: theme.colors.danger }}>
          {error}
        </span>
      ) : null}
    </div>
  );
}

const styles = StyleSheet.create({
  container: {
    display: 'flex',
    gap: spacingTokens.sm,
    width: '100%',
  },
  select: {
    borderRadius: radiusTokens.md,
    borderWidth: 1,
    fontSize: typographyTokens.sizes.body,
    minHeight: controlTokens.inputHeight,
    paddingHorizontal: spacingTokens.md,
    width: '100%',
  },
});

const labelStyle: CSSProperties = {
  fontSize: typographyTokens.sizes.caption,
  fontWeight: typographyTokens.weights.semibold,
  lineHeight: 1.2,
};

const supportStyle: CSSProperties = {
  fontSize: typographyTokens.sizes.caption,
  lineHeight: 1.2,
};
