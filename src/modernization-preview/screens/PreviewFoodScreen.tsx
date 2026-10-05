import { useMemo, useRef, useState } from 'react';
import { View } from 'react-native';

import { previewIcons } from '../foundation/icons';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import type { MealCategory, PreviewFoodLog, PreviewFoodMode, PreviewFoodTemplate } from '../state/types';
import { usePreviewState } from '../state/PreviewStateProvider';
import { AuthenticatedScreenShell } from '../components/Shells';
import { SwitchControl } from '../components/Controls';
import { PreviewText } from '../components/PreviewText';
import { RecordList, RecordSection, SectionReturnToTopAction } from '../components/Records';
import { FoodEntryRow } from '../components/DomainRows';
import { IconButton } from '../components/Button';
import { FoodWorkspace, QuickLogMethodGrid } from '../components/FoodWorkspace';
import { FoodLogActionButton, FoodShelfCarousel } from '../components/FoodShelf';

type MealFilter = 'All' | 'Breakfast' | 'Lunch' | 'Dinner' | 'Meals';
type EnabledFilter = 'All' | 'Enabled' | 'Disabled';

const MEAL_FILTERS = ['All', 'Breakfast', 'Lunch', 'Dinner', 'Meals'].map((value) => ({ value: value as MealFilter, label: value }));
const ENABLED_FILTERS = ['All', 'Enabled', 'Disabled'].map((value) => ({ value: value as EnabledFilter, label: value }));

function getTimeOfDayCategory(hour: number): MealCategory {
  if (hour >= 5 && hour < 11) return 'Breakfast';
  if (hour >= 11 && hour < 15) return 'Lunch';
  if (hour >= 15 && hour < 18) return 'Snack';
  if (hour >= 18 && hour < 23) return 'Dinner';
  return 'Snack';
}

function buildTopPicks(
  templates: readonly PreviewFoodTemplate[],
  logs: readonly PreviewFoodLog[],
  preferredCategory: MealCategory,
) {
  const historicalLogs = logs
    .filter((log) => !log.id.startsWith('preview-log-') && !log.id.startsWith('preview-history-log-'))
    .slice()
    .sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp));
  const recentRank = new Map<string, number>();
  const historicalCategories = new Map<string, Set<MealCategory>>();

  historicalLogs.forEach((log, index) => {
    if (!recentRank.has(log.templateId)) recentRank.set(log.templateId, index);
    const categories = historicalCategories.get(log.templateId) || new Set<MealCategory>();
    categories.add(log.category);
    historicalCategories.set(log.templateId, categories);
  });

  return templates
    .filter((item) => item.enabled || item.source === 'system')
    .map((item) => {
      const recentIndex = recentRank.get(item.id);
      const timeMatch = Boolean(
        historicalCategories.get(item.id)?.has(preferredCategory)
        || item.autoLogOccurrences.some((occurrence) => occurrence.category === preferredCategory),
      );
      const qualifies = item.favorite || item.source === 'recent' || recentIndex !== undefined || timeMatch;
      const score =
        (timeMatch ? 1200 : 0)
        + (item.favorite ? 900 : 0)
        + (item.source === 'recent' ? 450 : 0)
        + (recentIndex !== undefined ? Math.max(100, 500 - recentIndex * 40) : 0);

      return { item, qualifies, score };
    })
    .filter(({ qualifies }) => qualifies)
    .sort((a, b) => b.score - a.score || Date.parse(b.item.createdAt) - Date.parse(a.item.createdAt))
    .slice(0, 8)
    .map(({ item }) => item);
}

export default function PreviewFoodScreen() {
  const theme = usePreviewTheme();
  const { state, dispatch } = usePreviewState();
  const [search, setSearch] = useState('');
  const [mealFilter, setMealFilter] = useState<MealFilter>('All');
  const [enabledFilter, setEnabledFilter] = useState<EnabledFilter>('Enabled');
  const [libraryExpanded, setLibraryExpanded] = useState(false);
  const librarySectionRef = useRef<View>(null);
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

  const modeVisible = useMemo(() => state.foodTemplates.filter((item) => {
    if (state.foodMode === 'manage') {
      if (enabledFilter === 'Enabled' && !item.enabled) return false;
      if (enabledFilter === 'Disabled' && item.enabled) return false;
      return item.source !== 'system';
    }

    if (state.foodMode === 'auto-log') {
      if (enabledFilter === 'Enabled' && !item.autoLogEnabled) return false;
      if (enabledFilter === 'Disabled' && item.autoLogEnabled) return false;
      if (mealFilter !== 'All' && mealFilter !== 'Meals' && !item.autoLogOccurrences.some((occurrence) => occurrence.category === mealFilter)) return false;
      return true;
    }

    return item.enabled || item.source === 'system';
  }), [enabledFilter, mealFilter, state.foodMode, state.foodTemplates]);

  const searchQuery = search.trim().toLowerCase();
  const searchActive = Boolean(searchQuery);
  const searchResults = useMemo(() => {
    if (!searchQuery) return [];
    return modeVisible.filter((item) => `${item.name} ${item.description}`.toLowerCase().includes(searchQuery));
  }, [modeVisible, searchQuery]);

  const preferredCategory = getTimeOfDayCategory(new Date().getHours());
  const topPicks = useMemo(
    () => buildTopPicks(state.foodTemplates, state.foodLogs, preferredCategory),
    [preferredCategory, state.foodLogs, state.foodTemplates],
  );

  const quickActions = state.foodMode === 'quick-log' ? (
    <QuickLogMethodGrid actions={[
      { key: 'photo', label: 'Photo', icon: previewIcons.photo, onPress: () => openAssistedEntry('photo') },
      { key: 'barcode', label: 'Barcode', icon: previewIcons.barcode, onPress: () => openAssistedEntry('barcode') },
      { key: 'voice', label: 'Voice', icon: previewIcons.voice, onPress: () => openAssistedEntry('voice') },
      { key: 'manual', label: 'Manual', icon: previewIcons.manual, onPress: () => dispatch({ type: 'SET_OVERLAY', overlay: { type: 'manual-food', source: 'manual' } }) },
    ]} />
  ) : undefined;

  const primaryFilter = state.foodMode === 'auto-log' ? mealFilter : undefined;
  const primaryOptions = state.foodMode === 'auto-log' ? MEAL_FILTERS : undefined;
  const secondaryFilter = state.foodMode === 'quick-log' ? undefined : enabledFilter;
  const secondaryOptions = state.foodMode === 'quick-log' ? undefined : ENABLED_FILTERS;
  const libraryTitle = state.foodMode === 'quick-log' ? 'Library' : 'Available Foods';
  const sectionTitle = searchActive ? 'Search Results' : libraryTitle;
  const sectionItems = searchActive ? searchResults : modeVisible;
  const quickLogLibrary = state.foodMode === 'quick-log' && !searchActive;
  const canToggleLibrary = quickLogLibrary && sectionItems.length > 10;
  const displayItems = quickLogLibrary && !libraryExpanded ? sectionItems.slice(0, 10) : sectionItems;
  const emptyText = searchActive
    ? 'No foods match your search.'
    : state.foodMode === 'quick-log'
      ? 'No foods are available.'
      : 'No foods match these filters.';

  return (
    <AuthenticatedScreenShell
      activeRoute="food"
      floatingOverlay={canToggleLibrary && libraryExpanded ? (
        <SectionReturnToTopAction
          enabled
          targetRef={librarySectionRef}
          label="Back to top of Library"
        />
      ) : undefined}
    >
      <FoodWorkspace<MealFilter, EnabledFilter>
        mode={state.foodMode}
        onModeChange={(mode: PreviewFoodMode) => {
          setLibraryExpanded(false);
          dispatch({ type: 'SET_FOOD_MODE', mode });
        }}
        search={search}
        onSearchChange={(value) => {
          setLibraryExpanded(false);
          setSearch(value);
        }}
        primaryFilter={primaryFilter}
        primaryOptions={primaryOptions}
        onPrimaryFilterChange={setMealFilter}
        secondaryFilter={secondaryFilter}
        secondaryOptions={secondaryOptions}
        onSecondaryFilterChange={setEnabledFilter}
        quickActions={quickActions}
      >
        {state.foodMode === 'quick-log' && !search.trim() ? (
          <FoodShelfCarousel
            title="Top Picks"
            items={topPicks}
            actionState={state.quickLogAction}
            onLog={(food, actionKey) => dispatch({ type: 'SET_OVERLAY', overlay: { type: 'log-food', templateId: food.id, actionKey } })}
            onOpenDetails={(food) => dispatch({ type: 'SET_OVERLAY', overlay: { type: 'food-details', context: 'top-picks', templateId: food.id } })}
          />
        ) : null}

        <RecordSection
          sectionRef={librarySectionRef}
          title={sectionTitle}
          icon={searchActive ? <previewIcons.topSearch size={19} color={theme.accent.foreground} /> : <previewIcons.mealLog size={19} color={theme.accent.foreground} />}
          count={sectionItems.length}
          viewControl={canToggleLibrary ? {
            expanded: libraryExpanded,
            onExpandedChange: setLibraryExpanded,
            moreLabel: 'View All',
            lessLabel: 'View Less',
          } : undefined}
        >
          <RecordList
            items={displayItems}
            keyExtractor={(item) => item.id}
            resetKey={`${state.foodMode}-${search}-${mealFilter}-${enabledFilter}-${libraryExpanded}`}
            pageSize={state.foodMode === 'quick-log' ? Math.max(displayItems.length, 1) : 5}
            revealMode="all"
            emptyText={emptyText}
            renderItem={(item) => {
              let trailing = null;

              if (state.foodMode === 'quick-log') {
                const actionKey = `${searchActive ? 'search-results' : 'meal-library'}:${item.id}`;
                trailing = (
                  <FoodLogActionButton
                    food={item}
                    actionKey={actionKey}
                    actionState={state.quickLogAction}
                    onPress={() => dispatch({ type: 'SET_OVERLAY', overlay: { type: 'log-food', templateId: item.id, actionKey } })}
                  />
                );
              }

              if (state.foodMode === 'auto-log') {
                trailing = (
                  <SwitchControl
                    label={`Auto-Log ${item.name}`}
                    value={item.autoLogEnabled}
                    onValueChange={(next) => {
                      if (next && item.autoLogOccurrences.length === 0) dispatch({ type: 'SET_OVERLAY', overlay: { type: 'auto-log', templateId: item.id } });
                      else dispatch({ type: 'TOGGLE_AUTO_LOG', templateId: item.id });
                    }}
                  />
                );
              }

              if (state.foodMode === 'manage') {
                trailing = (
                  <IconButton
                    label={`Manage ${item.name}`}
                    onPress={() => dispatch({ type: 'SET_OVERLAY', overlay: { type: 'manage-menu', templateId: item.id } })}
                    icon={<More size={20} color={theme.accent.foreground} />}
                  />
                );
              }

              const detailContext = state.foodMode === 'auto-log'
                ? 'auto-log'
                : state.foodMode === 'manage'
                  ? 'manage'
                  : 'library';

              return (
                <FoodEntryRow
                  food={item}
                  showSource={state.foodMode !== 'quick-log'}
                  trailing={trailing}
                  onOpenDetails={() => dispatch({ type: 'SET_OVERLAY', overlay: { type: 'food-details', context: detailContext, templateId: item.id } })}
                  supportingContent={state.foodMode === 'auto-log' ? (
                    <View>
                      <PreviewText variant="caption" tone="muted">
                        {item.autoLogOccurrences.length ? item.autoLogOccurrences.map((occurrence) => `${occurrence.category} · ${occurrence.time}`).join(' / ') : 'No schedule configured'}
                      </PreviewText>
                      {item.autoLogDays?.length ? <PreviewText variant="caption" tone="muted">{item.autoLogDays.join(' · ')}</PreviewText> : null}
                    </View>
                  ) : state.foodMode === 'manage' ? (
                    <PreviewText variant="caption" tone="muted">{item.enabled ? 'Enabled' : 'Disabled'}</PreviewText>
                  ) : undefined}
                  onPress={state.foodMode === 'auto-log' ? () => dispatch({ type: 'SET_OVERLAY', overlay: { type: 'auto-log', templateId: item.id } }) : undefined}
                />
              );
            }}
          />
        </RecordSection>
      </FoodWorkspace>
    </AuthenticatedScreenShell>
  );
}
