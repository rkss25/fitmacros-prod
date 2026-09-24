import { getFoodIconAsset } from '@/design/foodIconAssets';
import { FOOD_ICON_OPTIONS, normalizeFoodIconId } from '@/domain/foodIcons';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { FlatList, Image, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAuthenticatedPalette } from '@/features/protected/design/AuthenticatedPalette';
import { resolveFoodImageForDisplay } from '@/domain/foodImages';
import { getFoodImageDownloadUrl } from '@/lib/firebase/foodImageRepo';
import { isAutoLoggedEntry } from '@/domain/dailyLogs';
import { getDateTime } from '../lib/dashboardScreen.utils';

type RecordData = Record<string, any>;
export type TodaySurfaceProps = {
  dateLabel: string;
  totals: RecordData;
  target: RecordData;
  remainingCalories: number;
  burnedCalories?: number;
  groups: RecordData[];
  guidance: RecordData[];
  templatesById?: Record<string, RecordData>;
  pending?: boolean;
  entriesPending?: boolean;
  busyEntryId?: string;
  favoriteBusyId?: string;
  message?: string;
  error?: string;
  onAddFood: () => void;
  onDelete: (entry: RecordData) => void;
  onFavorite?: (template: RecordData) => void;
  onRefresh?: () => void;
  footer?: ReactNode;
};

const macros = [
  { key: 'proteinG', label: 'Protein', color: '#cfe794' },
  { key: 'carbsG', label: 'Carbs', color: '#f0c68b' },
  { key: 'fatG', label: 'Fat', color: '#b8d9e5' },
] as const;
const number = (value: unknown) => Math.round(Number(value) || 0).toLocaleString();
type Row = { kind: 'heading'; group: RecordData } | { kind: 'food'; entry: RecordData; key: string } | { kind: 'empty'; group: RecordData };

export function FoodPhoto({ foodImage, name = 'Food', foodIconId = '' }: { foodImage: any; name: string; foodIconId?: string }) {
  const [uri, setUri] = useState('');
  const selected = useMemo(() => resolveFoodImageForDisplay(foodImage), [foodImage]);
  useEffect(() => {
    let active = true;
    setUri('');
    if (selected) void getFoodImageDownloadUrl(selected, { variant: 'thumbnail' }).then((url: string) => {
      if (active) setUri(String(url || ''));
    }).catch(() => {});
    return () => { active = false; };
  }, [selected]);
  const palette = useAuthenticatedPalette();
  const icon = getFoodIconAsset(foodIconId);
  return uri ? <Image accessibilityLabel={name} source={{ uri }} style={styles.photo} onError={() => setUri('')} />
    : icon ? <Image accessibilityLabel={name} source={icon} style={styles.photo} resizeMode="contain" /> : <View style={[styles.photo, styles.center, { backgroundColor: palette.soft }]}><Text style={{ color: palette.ink, fontSize: 19 }}>{FOOD_ICON_OPTIONS.find(icon => icon.id === normalizeFoodIconId(foodIconId))?.icon || name.slice(0, 1).toUpperCase()}</Text></View>;
}

export default function TodaySurface({ dateLabel, totals, target, remainingCalories, burnedCalories, groups, guidance, templatesById = {}, pending = false, entriesPending = false, busyEntryId = '', favoriteBusyId = '', message = '', error = '', onAddFood, onDelete, onFavorite, onRefresh, footer }: TodaySurfaceProps) {
  const palette = useAuthenticatedPalette();
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [expandedGuidance, setExpandedGuidance] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<RecordData | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const targetReady = Number(target.kcal) > 0;
  const ratio = targetReady ? Math.min(100, Math.max(0, Number(totals.kcal || 0) / Number(target.kcal) * 100)) : 0;
  const selected = selectedEntry ? groups.flatMap((g) => g.entries).find((entry) => entry.id === selectedEntry.id) : null;
  const template = selected?.templateId ? templatesById[selected.templateId] : null;
  const rows = useMemo<Row[]>(() => groups.flatMap((group) => {
    const heading: Row = { kind: 'heading', group };
    if (collapsed[group.key]) return [heading];
    return [heading, ...(group.entries.length ? group.entries.map((entry: RecordData, i: number): Row => ({ kind: 'food', entry, key: String(entry.id || `${group.key}-${i}`) })) : [{ kind: 'empty' as const, group }])];
  }), [collapsed, groups]);

  const action = (label: string, onPress: () => void, primary = false, disabled = false) => (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled }} disabled={disabled} onPress={onPress}
      style={({ pressed }) => [styles.action, { backgroundColor: primary ? palette.lime : palette.soft, opacity: disabled ? 0.5 : pressed ? 0.75 : 1 }]}>
      <Text style={[styles.actionText, { color: primary ? '#173e33' : palette.ink }]}>{label}</Text>
    </Pressable>
  );
  const title = (value: string, large = false) => <Text accessibilityRole="header" style={[large ? styles.title : styles.heading, { color: palette.ink }]}>{value}</Text>;
  const body = (value: string) => <Text style={[styles.body, { color: palette.muted }]}>{value}</Text>;

  const header = <View style={styles.header}>
    <View style={styles.intro}>
      <View style={styles.copy}>{body(dateLabel)}{title('Your day, at a glance.', true)}</View>
      {onRefresh ? <Pressable accessibilityRole="button" accessibilityLabel="Refresh Today" onPress={onRefresh} style={styles.refresh}><Text style={{ fontSize: 25, color: palette.ink }}>↻</Text></Pressable> : null}
    </View>
    <View accessibilityState={{ busy: pending }} style={[styles.hero, { backgroundColor: palette.forest }]}>
      <Text style={styles.eyebrow}>DAILY NUTRITION</Text>
      <View style={styles.calorieRow}>
        <Text style={styles.calorieValue}>{pending || !targetReady ? '—' : number(Math.abs(remainingCalories))}</Text>
        <Text style={styles.calorieLabel}>{pending ? 'Loading your day' : !targetReady ? 'Set your daily target' : remainingCalories < 0 ? 'kcal over target' : 'kcal remaining'}</Text>
      </View>
      <View accessibilityRole="progressbar" accessibilityLabel="Daily calories" aria-valuemin={pending || !targetReady ? undefined : 0} aria-valuemax={pending || !targetReady ? undefined : 100} aria-valuenow={pending || !targetReady ? undefined : Math.round(ratio)} aria-valuetext={pending || !targetReady ? undefined : `${number(totals.kcal)} of ${number(target.kcal)} kcal`} style={styles.calorieTrack}>
        <View style={[styles.calorieFill, { width: `${pending ? 0 : ratio}%` }]} />
      </View>
      <View style={styles.spread}><Text style={styles.heroDetail}>{pending ? '—' : number(totals.kcal)} eaten</Text><Text style={styles.heroDetail}>{pending ? '—' : number(target.kcal)} target</Text></View>
      <View style={styles.macroGrid}>
        {macros.map((macro) => {
          const current = Number(totals[macro.key] || 0);
          const goal = Number(target[macro.key] || 0);
          return <View key={macro.key} style={styles.macro}>
            <Text style={[styles.macroName, { color: macro.color }]}>{macro.label}</Text>
            <Text style={styles.macroValue}>{pending ? '—' : number(current)}<Text style={styles.unit}> g</Text></Text>
            <Text style={styles.macroGoal}>of {pending ? '—' : number(goal)} g</Text>
            <View style={styles.macroTrack}><View style={{ height: 3, width: `${pending || goal <= 0 ? 0 : Math.min(100, Math.max(0, current / goal * 100))}%`, backgroundColor: macro.color }} /></View>
          </View>;
        })}
      </View>
    </View>
    {action('＋  Add food', onAddFood, true)}
    {burnedCalories != null ? body(`Estimated daily burn · ${pending ? '—' : number(burnedCalories)} kcal`) : null}
    {error ? <View accessibilityRole="alert" style={[styles.notice, { borderColor: palette.danger }]}><Text style={[styles.body, { color: palette.danger }]}>{error}</Text></View> : null}
    {message ? <Text accessibilityRole="alert" style={[styles.body, { color: palette.ink }]}>{message}</Text> : null}
    {guidance.length ? <View style={[styles.guidance, { backgroundColor: palette.soft }]}>
      <Pressable accessibilityRole="button" accessibilityLabel={expandedGuidance ? 'Collapse guidance' : 'Expand guidance'} accessibilityState={{ expanded: expandedGuidance }} onPress={() => setExpandedGuidance(!expandedGuidance)} style={styles.spread}>
        <View style={styles.copy}><Text style={[styles.kicker, { color: palette.muted }]}>A LITTLE DIRECTION</Text><Text style={[styles.heading, { color: palette.ink }]}>{String(guidance[0].title || 'Today’s guidance')}</Text></View>
        <Text style={{ color: palette.ink, fontSize: 24 }}>{expandedGuidance ? '−' : '+'}</Text>
      </Pressable>
      {expandedGuidance ? guidance.map((item, index) => <View key={String(item.id || index)} style={styles.guidanceItem}>
        {index > 0 ? title(String(item.title || 'Guidance')) : null}
        {item.description ? body(String(item.description)) : null}
        {Array.isArray(item.details) ? item.details.map((detail: any, i: number) => <Text key={i} style={[styles.body, { color: palette.muted }]}>{String(typeof detail === 'string' ? detail : detail.description || detail.text || '')}</Text>) : null}
      </View>) : null}
    </View> : null}
    <View style={[styles.spread, styles.logTitle]}>{title('On your plate')}{body(entriesPending ? 'Loading…' : `${groups.reduce((count, g) => count + g.entries.length, 0)} foods`)}</View>
  </View>;

  return <View style={[styles.root, { backgroundColor: palette.canvas }]}>
    <FlatList<Row> data={rows} keyExtractor={(row) => row.kind === 'food' ? row.key : `${row.kind}-${row.group.key}`}
      initialNumToRender={18} maxToRenderPerBatch={12} windowSize={7}
      scrollEnabled={Platform.OS !== 'web'} disableVirtualization={Platform.OS === 'web'}
      style={Platform.OS === 'web' ? styles.webList : styles.nativeList} contentContainerStyle={styles.content}
      ListHeaderComponent={header} ListFooterComponent={<View style={styles.footer}>{footer}</View>}
      renderItem={({ item }) => {
        if (item.kind === 'heading') return <View style={[styles.mealHeading, { borderBottomColor: palette.line }]}>
          <Pressable accessibilityRole="button" accessibilityLabel={`${collapsed[item.group.key] ? 'Expand' : 'Collapse'} ${item.group.label}`} accessibilityState={{ expanded: !collapsed[item.group.key] }} onPress={() => setCollapsed((current) => ({ ...current, [item.group.key]: !current[item.group.key] }))} style={styles.mealToggle}>
            <View style={styles.copy}>{title(String(item.group.label))}{body(entriesPending ? 'Loading…' : `${number(item.group.totals?.kcal)} kcal · ${item.group.itemCount} foods`)}</View>
            <Text style={{ color: palette.muted, fontSize: 22 }}>{collapsed[item.group.key] ? '+' : '−'}</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel={`Add food from ${item.group.label}`} onPress={onAddFood} style={[styles.addMeal, { backgroundColor: palette.soft }]}><Text style={{ fontSize: 22, color: palette.ink }}>＋</Text></Pressable>
        </View>;
        if (item.kind === 'empty') return <View style={styles.empty}>{body(entriesPending ? 'Loading foods…' : `Nothing logged for ${String(item.group.label).toLowerCase()} yet.`)}</View>;
        const entry = item.entry;
        const name = String(entry.templateName || entry.name || 'Food');
        return <Pressable accessibilityRole="button" accessibilityLabel={`View ${name}`} onPress={() => { setSelectedEntry(entry); setConfirmDelete(false); }} style={({ pressed }) => [styles.food, { borderBottomColor: palette.line, backgroundColor: pressed ? palette.soft : palette.surface }]}>
          <FoodPhoto foodImage={entry.foodImage || entry.templateSnapshot?.foodImage} name={name} />
          <View style={styles.copy}><Text style={[styles.foodName, { color: palette.ink }]}>{name}</Text>{body(`P ${number(entry.proteinG)} · C ${number(entry.carbsG)} · F ${number(entry.fatG)} g`)}{isAutoLoggedEntry(entry) ? body('Auto-logged') : null}</View>
          <View style={styles.foodCalories}><Text style={[styles.foodName, { color: palette.ink }]}>{number(entry.kcal)}</Text>{body('kcal')}</View>
        </Pressable>;
      }} />
    <Modal visible={Boolean(selected)} transparent animationType="fade" onRequestClose={() => setSelectedEntry(null)}>
      <View style={styles.backdrop}><View accessibilityViewIsModal style={[styles.sheet, { backgroundColor: palette.surface }]}>
        <ScrollView contentContainerStyle={styles.sheetContent}>
          {selected ? <>
            {title(String(selected.templateName || selected.name || 'Food'), true)}
            {body(`${number(selected.kcal)} kcal · ${Number(selected.servings || 1)} serving${Number(selected.servings || 1) === 1 ? '' : 's'}`)}
            {body(`Protein ${number(selected.proteinG)} g · Carbs ${number(selected.carbsG)} g · Fat ${number(selected.fatG)} g`)}
            {body(String(selected.description || selected.templateSnapshot?.description || template?.description || ''))}
            {getDateTime(selected.loggedAt) > 0 ? body(`Logged ${new Date(getDateTime(selected.loggedAt)).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`) : null}
            {isAutoLoggedEntry(selected) ? body('Auto-logged from a saved meal') : null}
            {template && onFavorite ? action(template.favorite ? 'Remove from favorites' : 'Add to favorites', () => onFavorite(template), false, Boolean(favoriteBusyId)) : null}
            {confirmDelete ? <>
              <Text style={[styles.body, { color: palette.danger }]}>Delete this food from today’s log?</Text>
              {action(busyEntryId ? 'Deleting…' : 'Confirm delete', () => onDelete(selected), false, Boolean(busyEntryId))}
              {error ? <Text accessibilityRole="alert" style={{ color: palette.danger }}>{error}</Text> : null}
              {action('Keep food', () => setConfirmDelete(false), false, Boolean(busyEntryId))}
            </> : action('Delete food', () => setConfirmDelete(true), false, Boolean(busyEntryId))}
          </> : null}
          {action('Close', () => { setSelectedEntry(null); setConfirmDelete(false); })}
        </ScrollView>
      </View></View>
    </Modal>
  </View>;
}

const styles = StyleSheet.create({
  root: { flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center' },
  nativeList: { flex: 1 }, webList: { flexGrow: 0, overflow: 'visible' },
  content: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 32 },
  header: { gap: 18 }, intro: { flexDirection: 'row', gap: 12, alignItems: 'center', marginBottom: 4 },
  title: { fontSize: 29, lineHeight: 35, fontWeight: '600', letterSpacing: -1.1 },
  heading: { fontSize: 18, lineHeight: 25, fontWeight: '600', letterSpacing: -0.35 },
  body: { fontSize: 13, lineHeight: 20 }, copy: { flex: 1, gap: 3, minWidth: 0 },
  refresh: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  hero: { borderRadius: 24, padding: 24, gap: 16 }, eyebrow: { color: '#d3e1c1', fontSize: 10, letterSpacing: 1.7, fontWeight: '700' },
  calorieRow: { gap: 0 }, calorieValue: { color: '#e0f48b', fontSize: 60, lineHeight: 68, fontWeight: '500', letterSpacing: -2.5, fontVariant: ['tabular-nums'] },
  calorieLabel: { color: '#ffffff', fontSize: 16, lineHeight: 24 },
  calorieTrack: { height: 7, borderRadius: 7, overflow: 'hidden', backgroundColor: '#365d4c' },
  calorieFill: { height: 7, backgroundColor: '#d9f279', borderRadius: 7 },
  spread: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 14 },
  heroDetail: { fontSize: 12, color: '#d3e1d0', lineHeight: 18 },
  macroGrid: { flexDirection: 'row', gap: 14, paddingTop: 18, borderTopWidth: 1, borderTopColor: '#365d4c' },
  macro: { flex: 1, minWidth: 0, gap: 5 }, macroName: { fontSize: 12, fontWeight: '600' },
  macroValue: { fontSize: 24, lineHeight: 29, color: '#ffffff', fontWeight: '600', fontVariant: ['tabular-nums'] },
  unit: { fontSize: 12, fontWeight: '400' }, macroGoal: { fontSize: 11, color: '#d3e1d0' },
  macroTrack: { backgroundColor: '#365d4c', height: 3, borderRadius: 3, overflow: 'hidden', marginTop: 5 },
  action: { minHeight: 48, paddingHorizontal: 16, paddingVertical: 12, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  actionText: { fontSize: 15, lineHeight: 23, fontWeight: '600' }, notice: { padding: 12, borderWidth: 1, borderRadius: 12 },
  guidance: { borderRadius: 18, padding: 18, gap: 12 }, guidanceItem: { gap: 6 }, kicker: { fontSize: 9, lineHeight: 16, letterSpacing: 1.4, fontWeight: '700' },
  logTitle: { marginTop: 12, marginBottom: 0 }, mealHeading: { flexDirection: 'row', gap: 12, alignItems: 'center', marginTop: 24, paddingBottom: 12, borderBottomWidth: 1 },
  mealToggle: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48 },
  addMeal: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  food: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, minHeight: 78, borderBottomWidth: StyleSheet.hairlineWidth },
  foodName: { fontSize: 14, lineHeight: 21, fontWeight: '600' }, foodCalories: { alignItems: 'flex-end' },
  photo: { width: 44, height: 44, borderRadius: 13 }, center: { alignItems: 'center', justifyContent: 'center' },
  empty: { paddingVertical: 16 }, footer: { marginTop: 24 },
  backdrop: { flex: 1, backgroundColor: 'rgba(5,24,17,0.55)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  sheet: { maxWidth: 480, width: '100%', maxHeight: '90%', borderRadius: 24, overflow: 'hidden' }, sheetContent: { padding: 24, gap: 16 },
});
