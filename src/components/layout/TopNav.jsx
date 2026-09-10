import FitmacrosBrand from '../brand/FitmacrosBrand';
import { appIcons } from '../ui/appIcons';

import { CONNECTED_MENU_ACTIVE_VARIANTS, CONNECTED_MENU_VARIANTS, getConnectedMenuTriggerProps } from '../ui/ConnectedMenu';
import IconButton from '../ui/IconButton';
import {
  useMoreOverlayOpen,
  useToggleMoreOverlayAction,
} from '../../stores/uiStore.selectors';
import { useProtectedNavigation } from '../../navigation/protected/ProtectedNavigationContext';

import styles from './TopNav.module.css';


export default function TopNav() {
  const moreOverlayOpen = useMoreOverlayOpen();
  const { navigateToTab } = useProtectedNavigation();
  const toggleMoreOverlay = useToggleMoreOverlayAction();
  const connectedMoreTriggerProps = getConnectedMenuTriggerProps({
    open: moreOverlayOpen,
    variant: CONNECTED_MENU_VARIANTS.more,
    activeVariant: CONNECTED_MENU_ACTIVE_VARIANTS.secondary,
    placement: 'bottom',
    popup: 'dialog',
    activeIcon: appIcons.actions.close,
    surface: 'hover',
  });

  return (
    <header className={["fitmacros-top-nav", styles.header].join(' ')} aria-label="App header" data-more-menu-open={moreOverlayOpen ? 'true' : 'false'}>
      <div className={styles.inner}>
        <span className={styles.profileButtonAnchor} data-more-overlay-anchor="true">
          <IconButton
            icon={appIcons.layout.menu}
            onClick={toggleMoreOverlay}
            title={moreOverlayOpen ? 'Close more' : 'Open more'}
            aria-label={moreOverlayOpen ? 'Close more' : 'Open more'}
            {...connectedMoreTriggerProps}
            data-more-overlay-trigger="true"
            size={22}
            strokeWidth={2.25}
            allowCustomSize
            variant="plain"
            className={styles.profileButton}
          />
        </span>

        <FitmacrosBrand
          as="button"
          type="button"
          className={styles.brandTitle}
          size="sm"
          onClick={() => navigateToTab('dashboard')}
          aria-label="Go to Today"
          title="Go to Today"
        />

        <IconButton
          icon={appIcons.layout.notifications}
          onClick={() => navigateToTab('notifications')}
          title="Open notifications"
          aria-label="Open notifications"
          size={22}
          strokeWidth={2.2}
          allowCustomSize
          variant="plain"
          className={styles.notificationButton}
        />
      </div>
    </header>
  );
}
