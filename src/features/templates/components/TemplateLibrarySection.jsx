import { ArrowUpDown, Repeat } from 'lucide-react';

import FoodEntryRow from '../../../components/ui/FoodEntryRow';
import HelperTooltip from '../../../components/ui/HelperTooltip';
import { PRODUCT_INLINE_HELPER_TOOLTIP_PROPS } from '../../../components/ui/helperTooltipConfig';
import EntrySectionCard from '../../../components/ui/EntrySectionCard';
import { formatDisplayDate, formatEntryTime } from '../../../lib/utils/date';
import TemplateActionMenu from './TemplateActionMenu';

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
  onEdit,
  onSettings,
  onDelete,
}) {
  return (
    <EntrySectionCard
      headerContent={
        <span className="fm-entry-section-title-wrap">
          <span>Templates</span>
          <HelperTooltip
            text="Repeat icon before the meal name shows recurring status. Green means enabled. Neutral means not enabled."
            ariaLabel="Templates recurring indicator information"
            {...PRODUCT_INLINE_HELPER_TOOLTIP_PROPS}
          />
        </span>
      }
      count={templates.length}
      expanded={templatesExpanded}
      onToggle={onToggleExpanded}
      actions={[
        {
          key: 'sort-templates',
          icon: ArrowUpDown,
          onClick: onToggleSort,
          title: sortOrder === 'desc' ? 'Sort oldest first' : 'Sort newest first',
        },
      ]}
      countLabelSingular="item"
      countLabelPlural="items"
      disabled={disabled}
      loading={loading}
      loadingLabel="Loading meals..."
      isEmpty={templates.length === 0}
      emptyTitle="No meals yet"
      emptyDescription="Create templates here and reuse them anywhere in the app."
      bodyClassName="fm-entry-section-body--spacious"
    >
      <div className="fm-entry-list fm-entry-list--spacious">
        {templates.map((template, index) => {
          const recurringOpen = recurringTemplateId === template.id;
          const menuOpen = activeMenuTemplateId === template.id;
          const disableOtherRows = recurringTemplateId && recurringTemplateId !== template.id;
          const createdMeta = getTemplateCreatedMeta(template.createdAt);

          return (
            <div
              key={template.id}
              className={[
                'fm-entry-stack',
                recurringOpen ? 'fm-entry-stack--open' : '',
                disableOtherRows ? 'fm-entry-stack--disabled' : '',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              <FoodEntryRow
                compact
                truncate
                titleText={template.name}
                name={template.name}
                category={template.category}
                leadingIndicator={getRecurringIndicator(template)}
                proteinG={template.proteinG}
                carbsG={template.carbsG}
                fatG={template.fatG}
                kcal={template.kcal}
                servings={template.defaultServings}
                trailingDate={createdMeta.date}
                trailingDateAriaLabel="Created date"
                trailingTime={createdMeta.time}
                trailingTimeAriaLabel="Created time"
                style={templateRowStyle}
                action={
                  <TemplateActionMenu
                    template={template}
                    open={menuOpen}
                    onOpenChange={(nextOpen) => onMenuTemplateChange(nextOpen ? template.id : '')}
                    hasAutoLogAccess={hasAutoLogAccess}
                    triggerState={menuActionTemplateId === template.id ? menuActionState : 'idle'}
                    triggerLoadingTitle={menuActionKind === 'delete' ? 'Deleting…' : 'Logging…'}
                    triggerSuccessTitle={menuActionKind === 'delete' ? 'Deleted' : 'Logged'}
                    disabled={Boolean(menuActionTemplateId && menuActionTemplateId !== template.id)}
                    onLog={() => onLog(template)}
                    onEdit={() => onEdit(template)}
                    onSettings={() => onSettings(template)}
                    onDelete={() => onDelete(template.id, index)}
                  />
                }
              />
            </div>
          );
        })}
      </div>
    </EntrySectionCard>
  );
}

function getRecurringIndicator(template) {
  const recurringEnabled = Boolean(template?.recurringLog?.enabled);

  return (
    <span
      aria-label={recurringEnabled ? 'Recurring log enabled' : 'Recurring log not enabled'}
      title={recurringEnabled ? 'Recurring log enabled' : 'Recurring log not enabled'}
      style={{
        ...recurringIndicatorStyle,
        color: recurringEnabled ? '#16A34A' : 'var(--text-muted)',
      }}
    >
      <Repeat size={12} strokeWidth={2.1} />
    </span>
  );
}

function getTemplateCreatedMeta(value) {
  const normalizedDate = normalizeTemplateDate(value);

  if (!normalizedDate) {
    return {
      date: '',
      time: '',
    };
  }

  return {
    date: formatDisplayDate(normalizedDate),
    time: formatEntryTime(normalizedDate),
  };
}

function normalizeTemplateDate(value) {
  if (!value) {
    return null;
  }

  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }

  if (typeof value?.toDate === 'function') {
    const converted = value.toDate();
    return converted instanceof Date && !Number.isNaN(converted.getTime())
      ? converted
      : null;
  }

  if (typeof value === 'object' && typeof value.seconds === 'number') {
    const milliseconds =
      value.seconds * 1000 + Math.floor((value.nanoseconds || 0) / 1000000);
    const converted = new Date(milliseconds);
    return Number.isNaN(converted.getTime()) ? null : converted;
  }

  if (typeof value === 'string' || typeof value === 'number') {
    const converted = new Date(value);
    return Number.isNaN(converted.getTime()) ? null : converted;
  }

  return null;
}

const recurringIndicatorStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  lineHeight: 1,
};

const templateRowStyle = {
  paddingRight: 56,
};
