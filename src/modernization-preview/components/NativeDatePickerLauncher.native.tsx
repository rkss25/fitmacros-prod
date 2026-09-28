import { useState, type ReactNode } from 'react';
import DateTimePicker from '@expo/ui/community/datetime-picker';
import { Modal, Platform, Pressable, StyleSheet, View } from 'react-native';

import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { PreviewText } from './PreviewText';
import type { DateRangeLauncherProps, SingleDateLauncherProps } from './NativeDatePickerLauncher.types';

function parseDate(value: string) {
  return new Date(`${value}T12:00:00`);
}

function formatDate(value: Date) {
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, '0');
  const day = String(value.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function NativePickerFrame({ title, children, onDismiss }: { title: string; children: ReactNode; onDismiss: () => void }) {
  const theme = usePreviewTheme();
  return (
    <Modal transparent visible animationType="fade" onRequestClose={onDismiss}>
      <View style={styles.modalRoot}>
        <Pressable accessibilityLabel="Dismiss date picker" onPress={onDismiss} style={[StyleSheet.absoluteFill, { backgroundColor: theme.colors.scrim }]} />
        <View style={[styles.pickerPanel, { backgroundColor: theme.colors.surfaceRaised, borderColor: theme.colors.border }]}>
          <View style={styles.pickerHeader}>
            <PreviewText variant="section">{title}</PreviewText>
            <Pressable accessibilityRole="button" onPress={onDismiss} style={styles.doneAction}><PreviewText variant="label" tone="accent">Done</PreviewText></Pressable>
          </View>
          {children}
        </View>
      </View>
    </Modal>
  );
}

export function NativeSingleDateLauncher({ value, minimumDate, maximumDate, onChange, onActiveChange, children }: SingleDateLauncherProps) {
  const theme = usePreviewTheme();
  const [open, setOpenState] = useState(false);
  const setOpen = (next: boolean) => { setOpenState(next); onActiveChange?.(next); };
  const picker = open ? (
    <DateTimePicker
      value={parseDate(value)}
      mode="date"
      minimumDate={minimumDate ? parseDate(minimumDate) : undefined}
      maximumDate={maximumDate ? parseDate(maximumDate) : undefined}
      accentColor={theme.accent.base}
      display={Platform.OS === 'ios' ? 'inline' : 'default'}
      presentation={Platform.OS === 'android' ? 'dialog' : 'inline'}
      onDismiss={() => setOpen(false)}
      onValueChange={(_event, selectedValue) => {
        if (selectedValue) onChange(formatDate(selectedValue));
        if (Platform.OS === 'android') setOpen(false);
      }}
    />
  ) : null;

  return (
    <>
      {children(() => setOpen(true), open)}
      {open && Platform.OS === 'android' ? picker : null}
      {open && Platform.OS === 'ios' ? <NativePickerFrame title="Choose date" onDismiss={() => setOpen(false)}>{picker}</NativePickerFrame> : null}
    </>
  );
}

export function NativeDateRangeLauncher({ value, minimumDate, maximumDate, onChange, onActiveChange, children }: DateRangeLauncherProps) {
  const theme = usePreviewTheme();
  const [open, setOpenState] = useState(false);
  const setOpen = (next: boolean) => { setOpenState(next); onActiveChange?.(next); };
  const [stage, setStage] = useState<'start' | 'end'>('start');
  const [draftStart, setDraftStart] = useState(value.start);
  const pickerValue = stage === 'start' ? draftStart : value.end;
  const min = stage === 'end' ? draftStart : minimumDate;
  const title = stage === 'start' ? 'Choose start date' : 'Choose end date';

  const begin = () => {
    setDraftStart(value.start);
    setStage('start');
    setOpen(true);
  };

  const picker = open ? (
    <DateTimePicker
      value={parseDate(pickerValue)}
      mode="date"
      minimumDate={min ? parseDate(min) : undefined}
      maximumDate={maximumDate ? parseDate(maximumDate) : undefined}
      accentColor={theme.accent.base}
      display={Platform.OS === 'ios' ? 'inline' : 'default'}
      presentation={Platform.OS === 'android' ? 'dialog' : 'inline'}
      onDismiss={() => setOpen(false)}
      onValueChange={(_event, selectedValue) => {
        if (!selectedValue) return;
        const selected = formatDate(selectedValue);
        if (stage === 'start') {
          setDraftStart(selected);
          setStage('end');
          if (Platform.OS === 'android') {
            setOpen(false);
            setTimeout(() => setOpen(true), 0);
          }
          return;
        }
        onChange({ start: draftStart, end: selected < draftStart ? draftStart : selected });
        setOpen(false);
      }}
    />
  ) : null;

  return (
    <>
      {children(begin, open)}
      {open && Platform.OS === 'android' ? picker : null}
      {open && Platform.OS === 'ios' ? <NativePickerFrame title={title} onDismiss={() => setOpen(false)}>{picker}</NativePickerFrame> : null}
    </>
  );
}

const styles = StyleSheet.create({
  modalRoot: { flex: 1, justifyContent: 'flex-end' },
  pickerPanel: { borderWidth: 1, borderBottomWidth: 0, borderTopLeftRadius: 22, borderTopRightRadius: 22, paddingBottom: 18 },
  pickerHeader: { minHeight: 50, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 18, paddingTop: 6 },
  doneAction: { minHeight: 44, minWidth: 44, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
});
