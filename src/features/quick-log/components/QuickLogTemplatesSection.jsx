import { ArrowUpDown, Check, Plus } from 'lucide-react';

import AsyncIconActionButton from '../../../components/ui/AsyncIconActionButton';
import FoodEntryRow from '../../../components/ui/FoodEntryRow';
import QuickLogEntrySection from './QuickLogEntrySection';
import { getEntryDateTimeMeta } from '../lib/quickLogScreen.utils';

export default function QuickLogTemplatesSection({
  templates,
  expanded,
  onToggle,
  onToggleSort,
  sortOrder,
  disabled = false,
  loading = false,
  inlineLogActionKey,
  inlineLogActionState,
  disableOtherInlineActions,
  onLogTemplate,
}) {
  return (
    <QuickLogEntrySection
      title="Templates"
      count={templates.length}
      expanded={expanded}
      onToggle={onToggle}
      actions={[
        {
          key: 'sort-templates',
          icon: ArrowUpDown,
          onClick: onToggleSort,
          title:
            sortOrder === 'desc' ? 'Sort oldest first' : 'Sort newest first',
          disabled,
        },
      ]}
      disabled={disabled}
      loading={loading && !templates.length}
      loadingLabel="Loading templates..."
      isEmpty={templates.length === 0}
      emptyTitle="No templates saved"
      emptyDescription="Save quick-add meals as templates to reuse them."
    >
      <div className="fm-entry-list">
        {templates.map((template) => {
          const createdMeta = getEntryDateTimeMeta(template.createdAt);
          const actionKey = `template-${template.id}`;

          return (
            <FoodEntryRow
              key={template.id}
              compact
              truncate
              titleText={template.name}
              name={template.name}
              category={template.category}
              trailingDate={createdMeta.date}
              trailingDateAriaLabel={
                createdMeta.date ? `Created date ${createdMeta.date}` : undefined
              }
              trailingTime={createdMeta.time}
              trailingTimeAriaLabel={
                createdMeta.time ? `Created time ${createdMeta.time}` : undefined
              }
              proteinG={template.proteinG}
              carbsG={template.carbsG}
              fatG={template.fatG}
              kcal={template.kcal}
              servings={template.defaultServings}
              action={
                <AsyncIconActionButton
                  state={
                    inlineLogActionKey === actionKey
                      ? inlineLogActionState
                      : 'idle'
                  }
                  idleIcon={Plus}
                  successIcon={Check}
                  onClick={() => onLogTemplate(actionKey, template)}
                  idleTitle={`Log ${template.name}`}
                  loadingTitle="Logging…"
                  successTitle="Logged"
                  size={14}
                  strokeWidth={2.2}
                  disabled={
                    disabled ||
                    (disableOtherInlineActions && inlineLogActionKey !== actionKey)
                  }
                />
              }
              className={disabled ? 'fm-entry-row--disabled' : ''}
            />
          );
        })}
      </div>
    </QuickLogEntrySection>
  );
}
