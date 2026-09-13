import { useMemo, useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';

import { controlTokens, radiusTokens, spacingTokens } from '../../design/tokens';
import { useFitmacrosTheme } from '../../design/ThemeProvider';
import { resolveAccessibilityLabel } from './accessibility';
import { Pressable } from './Pressable';
import { Text } from './Text';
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
  const [open, setOpen] = useState(false);
  const theme = useFitmacrosTheme();
  const selected = useMemo(() => options.find((option) => option.value === value), [options, value]);
  const supportText = error || helperText;
  const resolvedLabel = resolveAccessibilityLabel(accessibilityLabel, label);

  return (
    <View style={[styles.container, containerStyle]} testID={testID}>
      {label ? <Text variant="label">{label}</Text> : null}
      <Pressable
        disabled={disabled}
        accessibilityLabel={resolvedLabel}
        accessibilityHint={accessibilityHint || supportText || undefined}
        accessibilityState={{ disabled, expanded: open }}
        onPress={() => setOpen(true)}
        motion="subtle"
        style={[
          styles.control,
          {
            backgroundColor: theme.colors.surface,
            borderColor: error ? theme.colors.danger : theme.colors.border,
          },
        ]}
      >
        <Text tone={selected ? 'primary' : 'soft'}>{selected?.label || placeholder}</Text>
      </Pressable>

      {supportText ? (
        <Text variant="caption" tone={error ? 'danger' : 'muted'}>
          {supportText}
        </Text>
      ) : null}

      <Modal
        transparent
        visible={open}
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        <View style={styles.modalRoot}>
          <Pressable
            accessibilityLabel="Close picker"
            onPress={() => setOpen(false)}
            style={[styles.backdrop, { backgroundColor: theme.colors.overlayBackdrop }]}
          />
          <View
            accessibilityViewIsModal
            style={[
              styles.picker,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <ScrollView keyboardShouldPersistTaps="handled">
              {options.map((option) => {
                const isSelected = option.value === value;
                return (
                  <Pressable
                    key={option.value}
                    disabled={option.disabled}
                    accessibilityLabel={option.label}
                    accessibilityState={{ disabled: Boolean(option.disabled), selected: isSelected }}
                    hapticIntent="selection"
                    motion="subtle"
                    onPress={() => {
                      onValueChange?.(option.value);
                      setOpen(false);
                    }}
                    style={({ pressed }) => [
                      styles.option,
                      {
                        backgroundColor: isSelected
                          ? theme.colors.accentSoft
                          : pressed
                            ? theme.colors.surfaceSubtle
                            : 'transparent',
                      },
                    ]}
                  >
                    <Text tone={isSelected ? 'accent' : 'primary'}>{option.label}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacingTokens.sm,
    width: '100%',
  },
  control: {
    alignItems: 'center',
    borderRadius: radiusTokens.md,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'flex-start',
    minHeight: controlTokens.inputHeight,
    paddingHorizontal: spacingTokens.md,
    width: '100%',
  },
  modalRoot: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
  },
  picker: {
    borderTopLeftRadius: radiusTokens.xl,
    borderTopRightRadius: radiusTokens.xl,
    borderWidth: 1,
    maxHeight: '70%',
    paddingBottom: spacingTokens.xl,
    paddingTop: spacingTokens.sm,
  },
  option: {
    alignItems: 'flex-start',
    minHeight: controlTokens.minimumTouchTarget,
    paddingHorizontal: spacingTokens.lg,
    paddingVertical: spacingTokens.md,
  },
});
