import type { PropsWithChildren, ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useAuthenticatedPalette } from '../design/AuthenticatedPalette';

export function Copy({ children, muted = false, large = false }: PropsWithChildren<{ muted?: boolean; large?: boolean }>) {
  const p = useAuthenticatedPalette();
  return <Text style={{ color: muted ? p.muted : p.ink, fontSize: large ? 26 : 15, lineHeight: large ? 33 : 23, fontWeight: large ? '600' : '400' }}>{children}</Text>;
}

export function Action({ label, onPress, disabled = false, primary = false, danger = false, selected = false }: { label: string; onPress?: () => void; disabled?: boolean; primary?: boolean; danger?: boolean; selected?: boolean }) {
  const p = useAuthenticatedPalette();
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled, selected }} disabled={disabled} onPress={onPress} style={({ pressed }) => ({ minHeight: 46, paddingHorizontal: 16, paddingVertical: 12, borderRadius: 14, justifyContent: 'center', alignItems: 'center', backgroundColor: primary ? p.forest : selected ? p.soft : p.surface, opacity: disabled ? 0.45 : pressed ? 0.7 : 1, borderWidth: primary ? 0 : 1, borderColor: selected ? p.ink : p.line })}><Text style={{ fontSize: 14, fontWeight: '600', color: primary ? p.onForest : danger ? p.danger : p.ink }}>{label}</Text></Pressable>;
}

export function Field({ label, value, onChange, numeric = false, multiline = false, disabled = false, helper }: { label: string; value: string; onChange: (value: string) => void; numeric?: boolean; multiline?: boolean; disabled?: boolean; helper?: string }) {
  const p = useAuthenticatedPalette();
  return <View style={{ gap: 7 }}><Text style={{ color: p.ink, fontSize: 14, fontWeight: '600' }}>{label}</Text><TextInput accessibilityLabel={label} value={value} onChangeText={onChange} editable={!disabled} keyboardType={numeric ? 'decimal-pad' : 'default'} inputMode={numeric ? 'decimal' : 'text'} multiline={multiline} style={{ backgroundColor: p.surface, color: p.ink, borderWidth: 1, borderColor: p.line, borderRadius: 14, minHeight: multiline ? 80 : 48, padding: 14, fontSize: 16 }} />{helper ? <Copy muted>{helper}</Copy> : null}</View>;
}

export function Choices({ label, value, options, onChange, disabled = false }: { label: string; value: string; options: readonly { key: string; label: string }[]; onChange: (key: string) => void; disabled?: boolean }) {
  return <View accessibilityLabel={label} style={{ gap: 8 }}><Copy muted>{label}</Copy><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{options.map(option => <Action key={option.key} label={option.label} selected={value === option.key} disabled={disabled} onPress={() => onChange(option.key)} />)}</View></View>;
}

export function Panel({ children }: PropsWithChildren) {
  const p = useAuthenticatedPalette();
  return <View style={{ borderRadius: 22, backgroundColor: p.surface, borderWidth: 1, borderColor: p.line, padding: 18, gap: 14 }}>{children}</View>;
}

export function Sheet({ open, title, onClose, children, footer, busy = false }: PropsWithChildren<{ open: boolean; title: string; onClose: () => void; footer?: ReactNode; busy?: boolean }>) {
  const p = useAuthenticatedPalette();
  return <Modal visible={open} transparent animationType="fade" onRequestClose={() => { if (!busy) onClose(); }}><KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.overlay}><View accessibilityViewIsModal style={[styles.sheet, { backgroundColor: p.canvas }]}><View style={styles.sheetHeader}><Text accessibilityRole="header" style={{ color: p.ink, fontSize: 23, fontWeight: '600', flex: 1 }}>{title}</Text><Action label="Close" onPress={onClose} disabled={busy} /></View><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 20, gap: 18 }}>{children}</ScrollView>{footer ? <View style={{ padding: 20, borderTopWidth: 1, borderColor: p.line, gap: 10 }}>{footer}</View> : null}</View></KeyboardAvoidingView></Modal>;
}

export const experienceStyles = StyleSheet.create({
  page: { width: '100%', maxWidth: 560, alignSelf: 'center', padding: 20, gap: 22, paddingBottom: 32 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
});
const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: '#07171199', justifyContent: 'center', alignItems: 'center', padding: 16 },
  sheet: { width: '100%', maxWidth: 520, maxHeight: '92%', borderRadius: 24, overflow: 'hidden', flexShrink: 1 },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', padding: 20, gap: 12 },
});
