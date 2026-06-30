import AutoLogIndicator from '../../../components/ui/AutoLogIndicator';
import PremiumLockBadge from '../../../components/premium/PremiumLockBadge';
import FoodEntryRow from '../../../components/ui/FoodEntryRow';
import FoodEntryListItem from '../../../components/ui/FoodEntryList';
import {
  LOG_SECTION_FOOD_ROW_ACTION_INSET,
  LOG_SECTION_FOOD_ROW_ACTION_WIDTH,
  logSectionFoodEntryCardClassName,
  logSectionFoodEntryListBodyClassName,
} from '../../../components/ui/FoodEntryList.constants';
import LogSectionCard from '../../../components/ui/LogSectionCard';
import { getLogSectionItemCountStatus } from '../../../components/ui/logSectionStatus';
import { appIcons } from '../../../components/ui/appIcons';
import { SectionLoadingState } from '../../../components/ui/SectionState';
import TemplateActionMenu from './TemplateActionMenu';
import { isTemplatePremiumLocked } from '../../../domain/templates';
import styles from './TemplateLibrarySection.module.css';

export default function TemplateLibrarySection({
  templates,
  removingTemplateId = '',
  templatesExpanded,
  onToggleExpanded,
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
      metaText={templates.length || loading ? 'Saved templates.' : 'No templates match.'}
      expanded={templatesExpanded}
      onToggle={onToggleExpanded}
      disabled={disabled}
      bodyClassName={logSectionFoodEntryListBodyClassName}
      emptyText={loading ? '' : 'No templates match.'}
    >
      {loading ? (
        <SectionLoadingState />
      ) : templates.length ? (
        templates.map((template, index) => {
          const menuOpen = activeMenuTemplateId === template.id;
          const disableOtherRows = recurringTemplateId && recurringTemplateId !== template.id;
          const isFavorite = Boolean(template.favorite);
          const templateLocked = isTemplatePremiumLocked(template);
          const isRemoving = removingTemplateId === template.id;

          return (
            <FoodEntryListItem
              key={template.id}
              removing={isRemoving}
              className={disableOtherRows ? styles.entryShellDisabled : ''}
            >
              <FoodEntryRow
                className={logSectionFoodEntryCardClassName}
                titleText={template.name}
                name={template.name}
                category={template.category}
                description={template.description || ''}
                foodIconId={template.foodIconId || ''}
                foodImage={template.foodImage || null}
                leadingIndicator={template?.recurringLog?.enabled ? <AutoLogIndicator /> : null}
                trailingIndicator={
                  templateLocked ? <PremiumLockBadge title="Premium locked saved meal" /> : null
                }
                favoriteActive={isFavorite}
                onFavoriteToggle={() => onFavorite(template, { animateMenu: false })}
                favoriteToggleTitle={isFavorite ? 'Unfavorite' : 'Favorite'}
                favoriteToggleDisabled={Boolean(menuActionTemplateId && menuActionTemplateId !== template.id)}
                showServings={false}
                createdAt={template.createdAt}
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
                    templateAccessLocked={templateLocked}
                    triggerState={menuActionTemplateId === template.id ? menuActionState : 'idle'}
                    triggerLoadingTitle={getMenuTriggerLoadingTitle(menuActionKind)}
                    triggerSuccessTitle={getMenuTriggerSuccessTitle(menuActionKind)}
                    triggerErrorTitle={getMenuTriggerErrorTitle(menuActionKind)}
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

  if (actionKind === 'log') {
    return 'Logging…';
  }

  return 'Working…';
}


function getMenuTriggerErrorTitle(actionKind) {
  if (actionKind === 'delete') {
    return 'Delete failed';
  }

  if (actionKind === 'favorite') {
    return 'Favorite failed';
  }

  if (actionKind === 'log') {
    return 'Log failed';
  }

  return 'Action failed';
}

function getMenuTriggerSuccessTitle(actionKind) {
  if (actionKind === 'delete') {
    return 'Deleted';
  }

  if (actionKind === 'favorite') {
    return 'Saved';
  }

  if (actionKind === 'log') {
    return 'Logged';
  }

  return 'Done';
}
