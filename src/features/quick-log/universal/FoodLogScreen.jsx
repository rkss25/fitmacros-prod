import { INPUT_LIMITS } from '@/domain/inputLimits';
import { useState } from 'react';
import { FlatList, Platform, Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import AdPlacement from '@/components/ads/AdPlacement';
import { isTemplatePremiumLocked } from '@/domain/templates';
import { useAuthenticatedPalette } from '@/features/protected/design/AuthenticatedPalette';
import { Action, Choices, Copy, Field, Panel, Sheet, experienceStyles as styles } from '@/features/protected/universal/ExperiencePrimitives';
import { FoodPhoto } from '@/features/dashboard/universal/TodaySurface';
import useFoodLogController from '../useFoodLogController';
import QuickAddComposer from '../components/QuickAddComposer';
import FoodScanners from './FoodScanners';

const sources = [{ key: 'recent', label: 'Recent' }, { key: 'favorites', label: 'Favorites' }, { key: 'templates', label: 'Saved' }, { key: 'curated', label: 'Explore' }];
const categories = [{ key: '', label: 'All' }, ...['breakfast', 'lunch', 'dinner', 'snack'].map(key => ({ key, label: key[0].toUpperCase() + key.slice(1) }))];

export default function FoodLogScreen() {
  const c = useFoodLogController();
  const p = useAuthenticatedPalette();
  const [selected, setSelected] = useState(null);
  const [servings, setServings] = useState('1');
  const items = c.activeSource === 'recent' ? c.recentEntries : c.activeSource === 'favorites' ? c.filteredFavoriteTemplates : c.activeSource === 'curated' ? c.filteredCuratedFoods : c.filteredTemplates;
  const loading = c.activeSource === 'recent' ? c.recentLoading : c.activeSource === 'favorites' ? c.favoritesLoadingState : c.activeSource === 'templates' ? c.templatesLoadingState : false;
  const templateFor = item => c.activeSource === 'curated' ? null : c.activeSource === 'recent' ? c.templatesById[item.templateId] : item;
  const log = (item, amount) => {
    if (c.isBusy || c.inlineLogActionKey) return;
    const key = `${c.activeSource}-${item.id}`;
    if (c.activeSource === 'curated') void c.handleCuratedQuickLog(key, item, amount);
    else void c.handleTemplateQuickLog(key, templateFor(item), amount ?? item.servings ?? item.defaultServings);
  };
  const header = <View style={{ gap: 20, marginBottom: 20 }}><Copy large>A little nourishment.</Copy><Copy muted>Repeat a favorite, find something new, or add what’s on your plate.</Copy><View style={styles.row}><Action primary label="Add manually" disabled={c.disableSections} onPress={() => c.openQuickAdd()} /><Action label="Barcode" disabled={c.disableSections} onPress={() => c.openScanner('barcode')} /><Action label="Meal photo" disabled={c.disableSections} onPress={() => c.openScanner('food_photo')} /><Action label="Voice log" onPress={() => c.setVoiceLogOpen(true)} /></View><Field label="Search food" value={c.searchText} onChange={c.setSearchText} /><Choices label="Find your food" value={c.activeSource} options={sources} onChange={key => { setSelected(null); c.setActiveSource(key); }} /><Choices label="Meal" value={c.activeCategory} options={categories} onChange={c.setActiveCategory} />{c.feedback ? <Text accessibilityRole={c.feedback.variant === 'error' ? 'alert' : undefined} accessibilityLiveRegion="polite" style={{ color: c.feedback.variant === 'error' ? p.danger : p.ink }}>{c.feedback.message}</Text> : null}</View>;
  return <>
    <FlatList data={items} keyExtractor={item => String(item.id)} scrollEnabled={Platform.OS !== 'web'} disableVirtualization={Platform.OS === 'web'} contentContainerStyle={styles.page} ListHeaderComponent={header} ListEmptyComponent={<Panel><Copy>{loading ? 'Loading your food…' : c.searchText || c.activeCategory ? 'No matches. Try another name or meal.' : 'Your next meal starts here.'}</Copy>{!loading ? <Action label="Add food" onPress={() => c.openQuickAdd()} /> : null}</Panel>} renderItem={({ item }) => {
      const name = item.name || item.templateName;
      const template = templateFor(item);
      const locked = isTemplatePremiumLocked(template);
      const actionKey = `${c.activeSource}-${item.id}`;
      return <View style={{ borderBottomWidth: 1, borderColor: p.line, paddingVertical: 16, gap: 9 }}><View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><Pressable accessibilityRole="button" accessibilityLabel={`Details for ${name}`} onPress={() => { setSelected(item); setServings(String(item.servings || item.defaultServings || 1)); }} style={{ flex: 1, flexDirection: 'row', gap: 12, alignItems: 'center', minHeight: 48 }}><FoodPhoto foodIconId={item.foodIconId || item.templateSnapshot?.foodIconId} foodImage={item.foodImage || item.templateSnapshot?.foodImage} name={name} /><View style={{ flex: 1, gap: 4 }}><Text style={{ color: p.ink, fontWeight: '600', fontSize: 16 }}>{name}</Text><Text style={{ color: p.muted, fontSize: 13 }}>{Math.round(Number(item.kcal) || 0)} kcal · {item.category}</Text>{template?.recurringLog?.enabled ? <Copy muted>Auto-log on</Copy> : null}{locked ? <Copy muted>Premium saved meal</Copy> : null}</View></Pressable><Action label={c.inlineLogActionKey === actionKey ? c.inlineLogActionState === 'success' ? 'Logged' : 'Logging…' : locked ? 'Unlock' : 'Log'} disabled={c.isBusy || Boolean(c.inlineLogActionKey)} onPress={() => log(item)} /></View><Text style={{ color: p.muted, fontSize: 12 }}>Protein {item.proteinG || 0}g · Carbs {item.carbsG || 0}g · Fat {item.fatG || 0}g</Text></View>;
    }} ListFooterComponent={<View style={{ gap: 20, paddingTop: 20 }}><Action label="Manage saved meals" onPress={() => router.navigate('/meals')} /><AdPlacement placementKey="quickLogAfterSticky" /></View>} />
    <Sheet open={Boolean(selected)} title={selected?.name || selected?.templateName || 'Food details'} onClose={() => setSelected(null)}><Copy>{selected?.description || selected?.templateSnapshot?.description || 'Adjust your serving, then add it to today.'}</Copy><Field label="Servings" numeric value={servings} onChange={setServings} /><Copy muted>Nutrition shown in the list is for the listed serving. Logging uses your chosen serving amount.</Copy>{selected && templateFor(selected) ? <Action label={templateFor(selected)?.favorite ? 'Remove favorite' : 'Add to favorites'} disabled={Boolean(c.favoriteActionTemplateId)} onPress={() => c.handleTemplateFavoriteToggle(templateFor(selected))} /> : null}<Action primary label="Log this food" disabled={c.isBusy || Boolean(c.inlineLogActionKey) || Number(servings) < INPUT_LIMITS.mealServings.min || Number(servings) > INPUT_LIMITS.mealServings.max || !Number.isFinite(Number(servings))} onPress={() => { log(selected, Number(servings)); setSelected(null); }} /></Sheet>
    {c.premiumPromptModal}
    <FoodScanners barcodeOpen={c.barcodeScannerOpen} mealOpen={c.mealScannerOpen} onCloseBarcode={() => c.setBarcodeScannerOpen(false)} onCloseMeal={() => c.setMealScannerOpen(false)} onResult={result => { c.setBarcodeScannerOpen(false); c.handleMealScannerResult(result); }} />
    <Sheet open={c.voiceLogOpen} title="Voice logging" onClose={() => c.setVoiceLogOpen(false)}><Copy>Voice logging is coming soon. You can add food manually, scan a barcode, or take a meal photo today.</Copy><Action label="Add manually" onPress={() => { c.setVoiceLogOpen(false); c.openQuickAdd(); }} /></Sheet>
    <QuickAddComposer open={c.quickAddOpen} onClose={c.closeQuickAdd} userId={c.user?.uid} isBusy={c.isBusy} templatesCount={c.templates.length} templateLimit={c.templateLimit} atTemplateLimit={c.atTemplateLimit} addTemplate={c.addTemplate} logFromTemplate={c.logFromTemplate} logCustomEntry={c.logCustomEntry} resolveFeedback={c.resolveFeedback} openPremiumPrompt={c.openPremiumPrompt} initialForm={c.quickAddInitialForm} initialFormKey={c.quickAddInitialFormKey} composerTitle={c.quickAddComposerTitle} />
  </>;
}
