import { useEffect, useState } from 'react';

import AutoLogIndicator from '../../../components/ui/AutoLogIndicator';
import FoodEntryRow from '../../../components/ui/FoodEntryRow';
import FoodEntryListItem from '../../../components/ui/FoodEntryList';
import {
  LOG_SECTION_FOOD_ROW_ACTION_INSET,
  LOG_SECTION_FOOD_ROW_ACTION_WIDTH,
  logSectionFoodEntryCardClassName,
  logSectionFoodEntryListBodyClassName,
} from '../../../components/ui/FoodEntryList.constants';
import AsyncIconActionButton from '../../../components/ui/AsyncIconActionButton';
import LogSectionCard from '../../../components/ui/LogSectionCard';
import { appIcons } from '../../../components/ui/appIcons';
import { getLogSectionItemCountStatus } from '../../../components/ui/logSectionStatus';
import { isAutoLoggedEntry } from '../../../domain/dailyLogs';
import styles from './MealCategoryLogCard.module.css';

export default function MealCategoryLogCard({
  mealGroup,
  loading = false,
  deleteAction,
  templatesById = {},
  onTemplateFavoriteToggle,
  onDeleteEntry,
}) {
  const Icon = appIcons.meals[mealGroup.key] || appIcons.meals.fallback;
  const hasEntries = mealGroup.entries.length > 0;
  const calorieTotal = Math.round(Number(mealGroup.totals?.kcal || 0));
  const itemText = getLogSectionItemCountStatus(mealGroup.itemCount, { loading });
  const [expanded, setExpanded] = useState(hasEntries);

  useEffect(() => {
    if (hasEntries) {
      setExpanded(true);
    }
  }, [hasEntries]);

  return (
    <LogSectionCard
      icon={Icon}
      iconClassName={styles[`${mealGroup.key}Icon`]}
      title={mealGroup.label}
      statusText={itemText}
      metaText={hasEntries ? `${calorieTotal.toLocaleString('en-US')} kcal` : 'No foods yet'}
      expanded={expanded}
      onToggle={() => setExpanded((current) => !current)}
      emptyText={loading ? '' : 'No foods yet'}
      bodyClassName={logSectionFoodEntryListBodyClassName}
    >
      {hasEntries
        ? mealGroup.entries.map((entry) => {
            const visibleIndex = deleteAction.visibleItems.findIndex(
              (item) => item.id === entry.id
            );
            const isRemoving =
              deleteAction.activeKey === entry.id && deleteAction.state === 'success';
            const template = entry?.templateId ? templatesById[entry.templateId] : null;
            return (
              <FoodEntryListItem key={entry.id} removing={isRemoving}>
                <FoodEntryRow
                  className={logSectionFoodEntryCardClassName}
                  showServings={false}
                  actionInset={LOG_SECTION_FOOD_ROW_ACTION_INSET}
                  actionWidth={LOG_SECTION_FOOD_ROW_ACTION_WIDTH}
                  name={entry.templateName || entry.name}
                  category={entry.category}
                  description={entry.description || entry.templateSnapshot?.description || template?.description || ''}
                  foodIconId={entry.foodIconId || entry.templateSnapshot?.foodIconId || ''}
                  foodImage={entry.foodImage || entry.templateSnapshot?.foodImage || null}
                  proteinG={entry.proteinG}
                  carbsG={entry.carbsG}
                  fatG={entry.fatG}
                  kcal={entry.kcal}
                  servings={entry.servings}
                  loggedAt={entry.loggedAt}
                  favoriteActive={Boolean(template?.favorite)}
                  onFavoriteToggle={
                    template ? () => onTemplateFavoriteToggle?.(template) : undefined
                  }
                  favoriteToggleTitle={template?.favorite ? 'Unfavorite' : 'Favorite'}
                  leadingIndicator={
                    isAutoLoggedEntry(entry) ? <AutoLogIndicator /> : null
                  }
                  action={
                    <AsyncIconActionButton
                      state={
                        deleteAction.activeKey === entry.id
                          ? deleteAction.state
                          : 'idle'
                      }
                      idleIcon={appIcons.actions.remove}
                      onClick={() => onDeleteEntry(entry, visibleIndex)}
                      idleTitle="Delete entry"
                      loadingTitle="Deleting…"
                      successTitle="Deleted"
                      errorTitle="Delete failed"
                      size={18}
                      strokeWidth={2.2}
                      surface="always"
                      highlight="hover"
                      loadingHighlight
                      resultFeedback="solid"
                      disabled={
                        deleteAction.activeKey !== '' &&
                        deleteAction.activeKey !== entry.id
                      }
                    />
                  }
                />
              </FoodEntryListItem>
            );
          })
        : null}
    </LogSectionCard>
  );
}
