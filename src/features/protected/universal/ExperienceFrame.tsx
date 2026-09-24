import type { PropsWithChildren, ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuthenticatedPalette } from '../design/AuthenticatedPalette';
import NativeTabIcon, { type NativeTabIconName } from '@/navigation/protected/NativeTabIcon';
import { experienceSections, getExperienceSection } from '@/navigation/protected/experienceNavigation';

export default function ExperienceFrame({ pathname, navigate, settings, children }: PropsWithChildren<{ pathname: string; navigate: (path: string) => void; settings: ReactNode }>) {
  const p = useAuthenticatedPalette();
  const safe = useSafeAreaInsets();
  const current = getExperienceSection(pathname);
  return <View style={[styles.root, { backgroundColor: p.canvas, paddingTop: safe.top, paddingLeft: safe.left, paddingRight: safe.right }]}>
    <View style={[styles.header, { borderBottomColor: p.line }]}><View style={styles.headerInner}><Pressable accessibilityRole="button" accessibilityLabel="fitmacros Today" onPress={() => navigate('/today')} style={{ minHeight: 44, justifyContent: 'center' }}><Text style={{ color: p.ink, fontSize: 25, fontWeight: '800', letterSpacing: -1.4 }}>fitmacros<Text style={{ color: p.muted }}>.</Text></Text></Pressable>{settings}</View></View>
    <View accessibilityRole="tablist" accessibilityLabel={`${current.label} pages`} style={styles.sections}>{current.pages.map(page => <Pressable key={page.path} accessibilityRole="tab" accessibilityState={{ selected: pathname === page.path }} onPress={() => navigate(page.path)} style={[styles.section, { borderBottomColor: pathname === page.path ? p.ink : 'transparent' }]}><Text style={{ color: pathname === page.path ? p.ink : p.muted, fontSize: 14, fontWeight: '600' }}>{page.label}</Text></Pressable>)}</View>
    <View style={styles.body}>{children}</View>
    <View style={{ backgroundColor: p.surface, borderTopColor: p.line, borderTopWidth: 1, paddingBottom: safe.bottom }}><View accessibilityRole="tablist" accessibilityLabel="Main navigation" style={styles.tabs}>{experienceSections.map(section => {
      const selected = current.key === section.key;
      return <Pressable key={section.key} accessibilityRole="tab" accessibilityLabel={`${section.label} tab`} accessibilityState={{ selected }} onPress={() => navigate(section.path)} style={({ pressed }) => [styles.tab, { backgroundColor: selected ? p.soft : 'transparent', opacity: pressed ? 0.6 : 1 }]}><NativeTabIcon name={section.icon as NativeTabIconName} color={selected ? p.ink : p.muted} size={23} /><Text style={{ color: selected ? p.ink : p.muted, fontSize: 12, fontWeight: selected ? '700' : '500' }}>{section.label}</Text></Pressable>;
    })}</View></View>
  </View>;
}
const styles = StyleSheet.create({
  root: { flex: 1, minHeight: 0 },
  header: { borderBottomWidth: 1 },
  headerInner: { width: '100%', maxWidth: 560, alignSelf: 'center', minHeight: 64, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sections: { width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 20, flexDirection: 'row', gap: 24 },
  section: { minHeight: 47, justifyContent: 'center', borderBottomWidth: 2 },
  body: { flex: 1, minHeight: 0 },
  tabs: { width: '100%', maxWidth: 560, alignSelf: 'center', flexDirection: 'row', paddingHorizontal: 12, paddingVertical: 8, gap: 4 },
  tab: { flex: 1, minHeight: 54, borderRadius: 16, gap: 4, alignItems: 'center', justifyContent: 'center' },
});
