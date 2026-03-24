import { Crown, Menu, NotebookPen, Settings, SquarePen, Trash2 } from 'lucide-react';

import ActionMenu from '../../../components/ui/ActionMenu';

export default function TemplateActionMenu({
  template,
  open = false,
  onOpenChange,
  hasAutoLogAccess = false,
  onLog,
  onEdit,
  onSettings,
  onDelete,
}) {
  const templateName = template?.name || 'template';

  return (
    <ActionMenu
      open={open}
      onOpenChange={onOpenChange}
      triggerIcon={Menu}
      triggerTitle={`Open ${templateName} actions`}
      items={[
        {
          key: 'log',
          icon: NotebookPen,
          label: 'Log',
          description: 'Log this meal to today.',
          onSelect: onLog,
        },
        {
          key: 'edit',
          icon: SquarePen,
          label: 'Edit',
          description: 'Edit this saved meal.',
          onSelect: onEdit,
        },
        {
          key: 'settings',
          icon: hasAutoLogAccess ? Settings : Crown,
          label: 'Auto-log',
          description: hasAutoLogAccess
            ? 'Configure auto-log settings.'
            : 'Available on Premium.',
          onSelect: onSettings,
        },
        {
          key: 'delete',
          icon: Trash2,
          label: 'Delete',
          description: 'Remove this meal from your library.',
          tone: 'danger',
          onSelect: onDelete,
        },
      ]}
    />
  );
}

// FILE: /src/features/templates/components/TemplateActionMenu.jsx
