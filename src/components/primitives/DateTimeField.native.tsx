import { useState } from 'react';
import DateTimePicker from '@expo/ui/community/datetime-picker';
import {
  Modal,
  Platform,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { controlTokens, radiusTokens, spacingTokens } from '../../design/tokens';
import { useFitmacrosTheme } from '../../design/ThemeProvider';
import { resolveAccessibilityLabel } from './accessibility';
import type { DateTimeFieldProps } from './DateTimeField.types';
import { formatDateTimeFieldDisplay } from './dateTimeFieldModel';
import { Pressable } from './Pressable';
import { Text } from './Text';
import { triggerNativeHaptic } from '../../platform/haptics/hapticsService.native';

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
  is24Hour,
  accessibilityLabel,
  accessibilityHint,
  testID,
}: DateTimeFieldProps) {
  const [open, setOpen] = useState(false);
  const theme = useFitmacrosTheme();
  const supportText = error || helperText;
  const resolvedLabel = resolveAccessibilityLabel(accessibilityLabel, label);

  const picker = (
    <DateTimePicker
      value={value}
      mode={mode}
      minimumDate={minimumDate}
      maximumDate={maximumDate}
      is24Hour={is24Hour}
      accentColor={theme.colors.accentStrong}
      display={Platform.OS === 'ios' ? (mode === 'date' ? 'inline' : 'spinner') : 'default'}
      presentation={Platform.OS === 'android' ? 'dialog' : 'inline'}
      onDismiss={() => setOpen(false)}
      onValueChange={(_event, selectedValue) => {
        if (selectedValue) {
          onValueChange(selectedValue);
          void triggerNativeHaptic('selection');
        }
        if (Platform.OS === 'android') {
          setOpen(false);
        }
      }}
    />
  );

  return (
    <View style={styles.container} testID={testID}>
      {label ? <Text variant="label">{label}</Text> : null}
      <Pressable
        disabled={disabled}
        accessibilityLabel={resolvedLabel}
        accessibilityHint={accessibilityHint || supportText || `Opens native ${mode} picker`}
        accessibilityState={{ disabled }}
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
        <Text>{formatDateTimeFieldDisplay(value, mode)}</Text>
      </Pressable>

      {supportText ? (
        <Text variant="caption" tone={error ? 'danger' : 'muted'}>
          {supportText}
        </Text>
      ) : null}

      {open && Platform.OS === 'android' ? picker : null}

      {open && Platform.OS === 'ios' ? (
        <Modal transparent visible animationType="fade" onRequestClose={() => setOpen(false)}>
          <View style={styles.modalRoot}>
            <Pressable
              accessibilityLabel="Close date and time picker"
              onPress={() => setOpen(false)}
              style={[styles.backdrop, { backgroundColor: theme.colors.overlayBackdrop }]}
            />
            <SafeAreaView
              edges={['bottom', 'left', 'right']}
              accessibilityViewIsModal
              style={[
                styles.pickerPanel,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                },
              ]}
            >
              <View style={styles.pickerHeader}>
                <Text variant="cardTitle">{mode === 'date' ? 'Choose date' : 'Choose time'}</Text>
                <Pressable
                  accessibilityLabel="Done choosing date and time"
                  onPress={() => setOpen(false)}
                  motion="subtle"
                  visualHeight={controlTokens.minimumTouchTarget}
                  style={styles.doneAction}
                >
                  <Text variant="label" tone="accent">Done</Text>
                </Pressable>
              </View>
              {picker}
            </SafeAreaView>
          </View>
        </Modal>
      ) : null}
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
    ...StyleSheet.absoluteFillObject,
  },
  pickerPanel: {
    borderTopLeftRadius: radiusTokens.xl,
    borderTopRightRadius: radiusTokens.xl,
    borderWidth: 1,
    paddingBottom: spacingTokens.lg,
  },
  pickerHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    minHeight: controlTokens.minimumTouchTarget,
    paddingHorizontal: spacingTokens.lg,
    paddingTop: spacingTokens.sm,
  },
  doneAction: {
    paddingHorizontal: spacingTokens.sm,
  },
});
