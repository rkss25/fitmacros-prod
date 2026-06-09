import ActionMenu from '../../../components/ui/ActionMenu';
import AsyncIconActionButton from '../../../components/ui/AsyncIconActionButton';
import IconButton from '../../../components/ui/IconButton';
import { appIcons } from '../../../components/ui/appIcons';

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
  triggerErrorTitle = 'Failed',
  disabled = false,
}) {
  const templateName = template?.name || 'template';
  const isFavorite = Boolean(template?.favorite);

  return (
    <ActionMenu
      open={open}
      onOpenChange={onOpenChange}
      triggerTitle={`Open ${templateName} actions`}
      panelWidth={176}
      disabled={disabled}
      renderTrigger={({ open, toggle, title }) =>
        triggerState === 'idle' ? (
          <IconButton
            icon={appIcons.templates.menu}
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
            idleIcon={appIcons.templates.menu}
            successIcon={appIcons.actions.check}
            onClick={toggle}
            disabled
            idleTitle={title}
            loadingTitle={triggerLoadingTitle}
            successTitle={triggerSuccessTitle}
            errorTitle={triggerErrorTitle}
            size={16}
            strokeWidth={2.15}
            variant="round"
            surface="always"
            highlight="hover"
            loadingHighlight
            resultFeedback="solid"
          />
        )
      }
      items={[
        {
          key: 'log',
          icon: appIcons.actions.quickAdd,
          label: 'Log',
          onSelect: onLog,
        },
        {
          key: 'edit',
          icon: appIcons.templates.edit,
          label: 'Edit',
          onSelect: onEdit,
        },
        {
          key: 'favorite',
          icon: appIcons.templates.favorite,
          label: isFavorite ? 'Unfavorite' : 'Favorite',
          onSelect: onFavorite,
        },
        {
          key: 'settings',
          icon: hasAutoLogAccess ? appIcons.actions.autoLog : appIcons.templates.lock,
          label: 'Auto-log',
          tone: hasAutoLogAccess ? undefined : 'premium',
          strokeWidth: hasAutoLogAccess ? undefined : 3,
          onSelect: onSettings,
        },
        {
          key: 'delete',
          icon: appIcons.templates.delete,
          label: 'Delete',
          tone: 'danger',
          onSelect: onDelete,
        },
      ]}
    />
  );
}

// FILE: /src/features/templates/components/TemplateActionMenu.jsx
