import { useEffect, useState } from 'react';
import { Apple, ChevronDown, ChevronUp, Coffee, CookingPot, Minus, Utensils } from 'lucide-react';

import Card from '../../../components/ui/Card';
import AutoLogIndicator from '../../../components/ui/AutoLogIndicator';
import FoodEntryRow from '../../../components/ui/FoodEntryRow';
import AsyncIconActionButton from '../../../components/ui/AsyncIconActionButton';
import IconButton from '../../../components/ui/IconButton';
import { isAutoLoggedEntry } from '../../../domain/dailyLogs';
import styles from './MealCategoryLogCard.module.css';

const MEAL_ICON_BY_KEY = {
  breakfast: Coffee,
  lunch: Utensils,
  dinner: CookingPot,
  snack: Apple,
};


export default function MealCategoryLogCard({
  mealGroup,
  loading = false,
  deleteAction,
  onDeleteEntry,
}) {
  const Icon = MEAL_ICON_BY_KEY[mealGroup.key] || Apple;
  const hasEntries = mealGroup.entries.length > 0;
  const calorieTotal = Math.round(Number(mealGroup.totals?.kcal || 0));
  const itemText = mealGroup.itemCount === 1 ? '1 item' : `${mealGroup.itemCount} items`;
  const iconClassName = [styles.iconWrap, styles[`${mealGroup.key}Icon`]]
    .filter(Boolean)
    .join(' ');
  const [expanded, setExpanded] = useState(hasEntries);

  useEffect(() => {
    if (hasEntries) {
      setExpanded(true);
    }
  }, [hasEntries]);

  const ToggleIcon = expanded ? ChevronUp : ChevronDown;

  return (
    <Card variant="subtle" padding="0" className={styles.card}>
      <div className={styles.header}>
        <div className={iconClassName} aria-hidden="true">
          <Icon size={30} strokeWidth={2.45} />
        </div>

        <div className={styles.copy}>
          <div className={styles.titleRow}>
            <h3 className={styles.title}>{mealGroup.label}</h3>
            <span className={styles.countPill}>{hasEntries ? itemText : loading ? 'Loading' : 'Empty'}</span>
          </div>
          <p className={styles.meta}>
            {hasEntries
              ? `${calorieTotal.toLocaleString('en-US')} kcal`
              : loading
                ? 'Loading foods…'
                : 'No foods yet'}
          </p>
        </div>

        <IconButton
          icon={ToggleIcon}
          onClick={() => setExpanded((current) => !current)}
          title={expanded ? `Collapse ${mealGroup.label.toLowerCase()}` : `Expand ${mealGroup.label.toLowerCase()}`}
          aria-label={expanded ? `Collapse ${mealGroup.label.toLowerCase()}` : `Expand ${mealGroup.label.toLowerCase()}`}
          aria-expanded={expanded}
          size={18}
          strokeWidth={2.25}
          noPressEffect
          variant="plain"
          className={styles.toggleButton}
        />
      </div>

      {expanded ? (
        hasEntries ? (
          <div className={styles.entryList}>
            {mealGroup.entries.map((entry) => {
              const visibleIndex = deleteAction.visibleItems.findIndex(
                (item) => item.id === entry.id
              );

              return (
                <FoodEntryRow
                  key={entry.id}
                  compact
                  variant="today"
                  showCategoryMeta={false}
                  showServings={false}
                  showTrailingMeta={false}
                  actionInset={16}
                  actionWidth={38}
                  name={entry.templateName || entry.name}
                  category={entry.category}
                  loggedAt={entry.loggedAt}
                  proteinG={entry.proteinG}
                  carbsG={entry.carbsG}
                  fatG={entry.fatG}
                  kcal={entry.kcal}
                  servings={entry.servings}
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
                      idleIcon={Minus}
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
              );
            })}
          </div>
        ) : (
          <div className={styles.emptyRow}>
            <span>{loading ? 'Loading foods…' : 'No foods yet'}</span>
          </div>
        )
      ) : null}
    </Card>
  );
}
