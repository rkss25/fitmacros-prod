import { Check, Crown, Menu, NotebookPen, Settings, SquarePen, Star, Trash2 } from 'lucide-react';

import ActionMenu from '../../../components/ui/ActionMenu';
import AsyncIconActionButton from '../../../components/ui/AsyncIconActionButton';
import IconButton from '../../../components/ui/IconButton';

export default function TemplateActionMenu({
  template,
  open = false,
  onOpenChange,
  hasAutoLogAccess = false,
  onLog,
  onFavorite,
  onEdit,
  onSettings,
  onDelete,
  triggerState = 'idle',
  triggerLoadingTitle = 'Working…',
  triggerSuccessTitle = 'Done',
  disabled = false,
}) {
  const templateName = template?.name || 'template';
  const isFavorite = Boolean(template?.favorite);

  return (
    <ActionMenu
      open={open}
      onOpenChange={onOpenChange}
      triggerTitle={`Open ${templateName} actions`}
      disabled={disabled}
      renderTrigger={({ open, toggle, title }) =>
        triggerState === 'idle' ? (
          <IconButton
            icon={Menu}
            onClick={toggle}
            disabled={disabled}
            active={open}
            title={title}
            size={16}
            strokeWidth={2.15}
            variant="round"
            surface="always"
            highlight={open ? 'active' : 'hover'}
            noPressEffect
          />
        ) : (
          <AsyncIconActionButton
            state={triggerState}
            idleIcon={Menu}
            successIcon={Check}
            onClick={toggle}
            disabled
            idleTitle={title}
            loadingTitle={triggerLoadingTitle}
            successTitle={triggerSuccessTitle}
            size={16}
            strokeWidth={2.15}
            variant="round"
            surface="always"
            highlight="always"
            loadingHighlight
          />
        )
      }
      items={[
        {
          key: 'log',
          icon: NotebookPen,
          label: 'Log',
          description: 'Log this meal to today.',
          onSelect: onLog,
        },
        {
          key: 'favorite',
          icon: Star,
          label: isFavorite ? 'Unfavorite' : 'Favorite',
          description: isFavorite
            ? 'Remove from Quick Log Favorites.'
            : 'Show in Quick Log Favorites.',
          onSelect: onFavorite,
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
