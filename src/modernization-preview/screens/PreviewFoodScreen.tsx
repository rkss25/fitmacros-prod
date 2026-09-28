import { useMemo, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { previewIcons } from '../foundation/icons';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import type { PreviewFoodMode } from '../state/types';
import { usePreviewState } from '../state/PreviewStateProvider';
import { AuthenticatedScreenShell } from '../components/Shells';
import { SwitchControl } from '../components/Controls';
import { SectionCard } from '../components/Cards';
import { PreviewText } from '../components/PreviewText';
import { RecordList } from '../components/Records';
import { FoodEntryRow } from '../components/DomainRows';
import { IconButton, CircularActionButton } from '../components/Button';
import { FoodWorkspace, QuickLogActionDock } from '../components/FoodWorkspace';

type MealFilter = 'All' | 'Breakfast' | 'Lunch' | 'Dinner' | 'Meals';
type QuickSource = 'All' | 'Recent' | 'Favorites' | 'Templates' | 'System';
type EnabledFilter = 'All' | 'Enabled' | 'Disabled';

const MEAL_FILTERS = ['All', 'Breakfast', 'Lunch', 'Dinner', 'Meals'].map((value) => ({ value: value as MealFilter, label: value }));
const QUICK_FILTERS = ['All', 'Recent', 'Favorites', 'Templates', 'System'].map((value) => ({ value: value as QuickSource, label: value }));
const ENABLED_FILTERS = ['All', 'Enabled', 'Disabled'].map((value) => ({ value: value as EnabledFilter, label: value }));

export default function PreviewFoodScreen() {
  const theme = usePreviewTheme();
  const { state, dispatch } = usePreviewState();
  const [search, setSearch] = useState('');
  const [mealFilter, setMealFilter] = useState<MealFilter>('All');
  const [sourceFilter, setSourceFilter] = useState<QuickSource>('All');
  const [enabledFilter, setEnabledFilter] = useState<EnabledFilter>('Enabled');
  const Add = previewIcons.add;
  const More = previewIcons.overflow;
  const assistedLimits = state.premium ? { photo: 30, barcode: 50, voice: 30 } : { photo: 3, barcode: 5, voice: 3 };
  const openAssistedEntry = (kind: 'photo' | 'barcode' | 'voice') => {
    if (state.assistedUsage[kind] >= assistedLimits[kind]) {
      dispatch({ type: 'SET_TOAST', message: `${kind === 'photo' ? 'Photo' : kind === 'barcode' ? 'Barcode' : 'Voice'} Log daily Preview limit reached.`, tone: 'error' });
      return;
    }
    if (kind === 'voice') dispatch({ type: 'SET_OVERLAY', overlay: { type: 'voice' } });
    else dispatch({ type: 'SET_OVERLAY', overlay: { type: 'camera', mode: kind } });
  };

  const visible = useMemo(() => state.foodTemplates.filter((item) => {
    if (search && !`${item.name} ${item.description}`.toLowerCase().includes(search.toLowerCase())) return false;
    if (state.foodMode === 'manage') {
      if (enabledFilter === 'Enabled' && !item.enabled) return false;
      if (enabledFilter === 'Disabled' && item.enabled) return false;
      return item.source !== 'system';
    }
    if (state.foodMode === 'auto-log') {
      if (enabledFilter === 'Enabled' && !item.autoLogEnabled) return false;
      if (enabledFilter === 'Disabled' && item.autoLogEnabled) return false;
      if (mealFilter !== 'All' && mealFilter !== 'Meals' && !item.autoLogOccurrences.some((occ) => occ.category === mealFilter)) return false;
      return true;
    }
    if (sourceFilter === 'Recent' && item.source !== 'recent') return false;
    if (sourceFilter === 'Favorites' && !item.favorite) return false;
    if (sourceFilter === 'Templates' && item.source !== 'template') return false;
    if (sourceFilter === 'System' && item.source !== 'system') return false;
    if (mealFilter !== 'All' && mealFilter !== 'Meals') {
      const used = state.foodLogs.some((log) => log.templateId === item.id && log.category === mealFilter);
      if (!used) return false;
    }
    return item.enabled || item.source === 'system';
  }), [enabledFilter, mealFilter, search, sourceFilter, state.foodLogs, state.foodMode, state.foodTemplates, state.premium]);

  const quickActions = state.foodMode === 'quick-log' ? (
    <QuickLogActionDock actions={[
      { key: 'photo', label: 'Photo', icon: previewIcons.photo, onPress: () => openAssistedEntry('photo') },
      { key: 'barcode', label: 'Barcode', icon: previewIcons.barcode, onPress: () => openAssistedEntry('barcode') },
      { key: 'voice', label: 'Voice', icon: previewIcons.voice, onPress: () => openAssistedEntry('voice') },
      { key: 'manual', label: 'Manual', icon: previewIcons.manual, onPress: () => dispatch({ type: 'SET_OVERLAY', overlay: { type: 'manual-food', source: 'manual' } }) },
    ]} />
  ) : undefined;

  const primaryFilter = state.foodMode === 'manage' ? undefined : mealFilter;
  const primaryOptions = state.foodMode === 'manage' ? undefined : MEAL_FILTERS;
  const secondaryFilter = state.foodMode === 'quick-log' ? sourceFilter : enabledFilter;
  const secondaryOptions = state.foodMode === 'quick-log' ? QUICK_FILTERS : ENABLED_FILTERS;

  return (
    <AuthenticatedScreenShell activeRoute="food" bottomDock={quickActions}>
      <FoodWorkspace<MealFilter, QuickSource | EnabledFilter>
        mode={state.foodMode}
        onModeChange={(mode: PreviewFoodMode) => dispatch({ type: 'SET_FOOD_MODE', mode })}
        search={search}
        onSearchChange={setSearch}
        primaryFilter={primaryFilter}
        primaryOptions={primaryOptions}
        onPrimaryFilterChange={setMealFilter}
        secondaryFilter={secondaryFilter}
        secondaryOptions={secondaryOptions}
        onSecondaryFilterChange={(value) => state.foodMode === 'quick-log' ? setSourceFilter(value as QuickSource) : setEnabledFilter(value as EnabledFilter)}
      >
        <SectionCard title="Available Foods" icon={<previewIcons.mealLog size={18} color={theme.accent.foreground} />} count={visible.length}>
          <RecordList items={visible} keyExtractor={(item) => item.id} resetKey={`${state.foodMode}-${search}-${mealFilter}-${sourceFilter}-${enabledFilter}`} emptyText="No foods match these filters." renderItem={(item) => {
            let trailing = null;
            if (state.foodMode === 'quick-log') {
              const actionState = state.quickLogAction?.templateId === item.id ? state.quickLogAction.status : null;
              trailing = actionState === 'loading'
                ? <CircularActionButton label={`Logging ${item.name}`} disabled tone="accent" size={30} icon={<ActivityIndicator size="small" color="#FFFFFF" />} />
                : actionState === 'success'
                  ? <CircularActionButton label={`${item.name} logged`} disabled tone="accent" size={30} icon={<previewIcons.check size={17} color="#FFFFFF" />} />
                  : <CircularActionButton label={`Log ${item.name}`} onPress={() => dispatch({ type: 'SET_OVERLAY', overlay: { type: 'food-category', templateId: item.id } })} icon={<Add size={17} color="#FFFFFF" />} tone="accent" size={30} />;
            }
            if (state.foodMode === 'auto-log') trailing = <SwitchControl label={`Auto-Log ${item.name}`} value={item.autoLogEnabled} onValueChange={(next) => {
              if (next && item.autoLogOccurrences.length === 0) dispatch({ type: 'SET_OVERLAY', overlay: { type: 'auto-log', templateId: item.id } });
              else dispatch({ type: 'TOGGLE_AUTO_LOG', templateId: item.id });
            }} />;
            if (state.foodMode === 'manage') trailing = <IconButton label={`Manage ${item.name}`} onPress={() => dispatch({ type: 'SET_OVERLAY', overlay: { type: 'manage-menu', templateId: item.id } })} icon={<More size={19} color={theme.accent.foreground} />} />;
            return <FoodEntryRow food={item} trailing={trailing} supportingContent={state.foodMode === 'auto-log' ? (
              <View>
                <PreviewText variant="caption" tone="muted">{item.autoLogOccurrences.length ? item.autoLogOccurrences.map((occ) => `${occ.category} · ${occ.time}`).join(' / ') : 'No schedule configured'}</PreviewText>
                {item.autoLogDays?.length ? <PreviewText variant="caption" tone="muted">{item.autoLogDays.join(' · ')}</PreviewText> : null}
              </View>
            ) : state.foodMode === 'manage' ? <PreviewText variant="caption" tone="muted">{item.enabled ? 'Enabled' : 'Disabled'}</PreviewText> : undefined} onPress={state.foodMode === 'auto-log' ? () => dispatch({ type: 'SET_OVERLAY', overlay: { type: 'auto-log', templateId: item.id } }) : undefined} />;
          }} />
        </SectionCard>
      </FoodWorkspace>
    </AuthenticatedScreenShell>
  );
}
