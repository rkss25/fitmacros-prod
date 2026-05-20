import { ArrowUpDown } from 'lucide-react';

import AutoLogIndicator from '../../../components/ui/AutoLogIndicator';
import FavoriteToggleButton from '../../../components/ui/FavoriteToggleButton';
import FoodEntryRow from '../../../components/ui/FoodEntryRow';
import FoodEntryListItem, {
  LOG_SECTION_FOOD_ROW_ACTION_INSET,
  LOG_SECTION_FOOD_ROW_ACTION_WIDTH,
  logSectionFoodEntryCardClassName,
  logSectionFoodEntryListBodyClassName,
} from '../../../components/ui/FoodEntryList';
import LogSectionCard from '../../../components/ui/LogSectionCard';
import { getLogSectionItemCountStatus } from '../../../components/ui/logSectionStatus';
import { appIcons } from '../../../components/ui/appIcons';
import { SectionLoadingState } from '../../../components/ui/SectionState';
import TemplateActionMenu from './TemplateActionMenu';
import styles from './TemplateLibrarySection.module.css';

export default function TemplateLibrarySection({
  templates,
  templatesExpanded,
  onToggleExpanded,
  sortOrder,
  onToggleSort,
  disabled,
  loading,
  recurringTemplateId,
  activeMenuTemplateId,
  onMenuTemplateChange,
  hasAutoLogAccess,
  menuActionTemplateId,
  menuActionState,
  menuActionKind,
  onLog,
  onFavorite,
  onEdit,
  onSettings,
  onDelete,
}) {
  const templatesStatusText = getLogSectionItemCountStatus(templates.length, {
    loading,
  });

  return (
    <LogSectionCard
      icon={appIcons.quickLog.templates}
      iconClassName={styles.templateIcon}
      title="Templates"
      statusText={templatesStatusText}
      metaText={templates.length ? 'Saved foods ready to manage or log again' : loading ? 'Loading templates…' : 'No matching templates'}
      expanded={templatesExpanded}
      onToggle={onToggleExpanded}
      disabled={disabled}
      bodyClassName={logSectionFoodEntryListBodyClassName}
      emptyText={loading ? '' : 'Create templates here and reuse them anywhere in the app.'}
      headerActions={[
        {
          key: 'sort-templates',
          icon: ArrowUpDown,
          onClick: onToggleSort,
          title: sortOrder === 'desc' ? 'Sort oldest first' : 'Sort newest first',
        },
      ]}
    >
      {loading ? (
        <SectionLoadingState label="Loading templates..." />
      ) : templates.length ? (
        templates.map((template, index) => {
          const menuOpen = activeMenuTemplateId === template.id;
          const disableOtherRows = recurringTemplateId && recurringTemplateId !== template.id;
          const isFavorite = Boolean(template.favorite);

          return (
            <FoodEntryListItem
              key={template.id}
              className={disableOtherRows ? styles.entryShellDisabled : ''}
            >
              <FoodEntryRow
                className={logSectionFoodEntryCardClassName}
                titleText={template.name}
                name={template.name}
                category={template.category}
                foodIconId={template.foodIconId || ''}
                leadingIndicator={template?.recurringLog?.enabled ? <AutoLogIndicator /> : null}
                trailingIndicator={isFavorite ? <FavoriteToggleButton active variant="indicator" title="Favorite" /> : null}
                detailAction={
                  <FavoriteToggleButton
                    active={isFavorite}
                    onToggle={() => onFavorite(template)}
                    title={isFavorite ? 'Unfavorite' : 'Favorite'}
                    disabled={Boolean(menuActionTemplateId && menuActionTemplateId !== template.id)}
                  />
                }
                showServings={false}
                actionInset={LOG_SECTION_FOOD_ROW_ACTION_INSET}
                actionWidth={LOG_SECTION_FOOD_ROW_ACTION_WIDTH}
                proteinG={template.proteinG}
                carbsG={template.carbsG}
                fatG={template.fatG}
                kcal={template.kcal}
                servings={template.defaultServings}
                action={
                  <TemplateActionMenu
                    template={template}
                    open={menuOpen}
                    onOpenChange={(nextOpen) => onMenuTemplateChange(nextOpen ? template.id : '')}
                    hasAutoLogAccess={hasAutoLogAccess}
                    triggerState={menuActionTemplateId === template.id ? menuActionState : 'idle'}
                    triggerLoadingTitle={getMenuTriggerLoadingTitle(menuActionKind)}
                    triggerSuccessTitle={getMenuTriggerSuccessTitle(menuActionKind)}
                    disabled={Boolean(menuActionTemplateId && menuActionTemplateId !== template.id)}
                    onLog={() => onLog(template)}
                    onFavorite={() => onFavorite(template)}
                    onEdit={() => onEdit(template)}
                    onSettings={() => onSettings(template)}
                    onDelete={() => onDelete(template.id, index)}
                  />
                }
              />
            </FoodEntryListItem>
          );
        })
      ) : null}
    </LogSectionCard>
  );
}

function getMenuTriggerLoadingTitle(actionKind) {
  if (actionKind === 'delete') {
    return 'Deleting…';
  }

  if (actionKind === 'favorite') {
    return 'Saving…';
  }

  return 'Logging…';
}

function getMenuTriggerSuccessTitle(actionKind) {
  if (actionKind === 'delete') {
    return 'Deleted';
  }

  if (actionKind === 'favorite') {
    return 'Saved';
  }

  return 'Logged';
}
