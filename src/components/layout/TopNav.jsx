import FitmacrosBrand from '../brand/FitmacrosBrand';
import { appIcons } from '../ui/appIcons';

import IconButton from '../ui/IconButton';
import {
  useMoreOverlayOpen,
  useSetActiveTabAction,
  useToggleMoreOverlayAction,
} from '../../stores/uiStore.selectors';

import styles from './TopNav.module.css';


export default function TopNav() {
  const moreOverlayOpen = useMoreOverlayOpen();
  const setActiveTab = useSetActiveTabAction();
  const toggleMoreOverlay = useToggleMoreOverlayAction();

  return (
    <header className={["fitmacros-top-nav", styles.header].join(' ')} aria-label="App header">
      <div className={styles.inner}>
        <IconButton
          icon={appIcons.layout.menu}
          onClick={toggleMoreOverlay}
          title={moreOverlayOpen ? 'Close more' : 'Open more'}
          aria-label={moreOverlayOpen ? 'Close more' : 'Open more'}
          aria-haspopup="dialog"
          aria-expanded={moreOverlayOpen}
          active={moreOverlayOpen}
          data-more-overlay-trigger="true"
          size={22}
          strokeWidth={2.25}
          allowCustomSize
          noPressEffect
          variant="plain"
          className={styles.profileButton}
        />

        <FitmacrosBrand
          as="button"
          type="button"
          className={styles.brandTitle}
          size="sm"
          onClick={() => setActiveTab('dashboard')}
          aria-label="Go to Today"
          title="Go to Today"
        />

        <IconButton
          icon={appIcons.layout.notifications}
          onClick={() => setActiveTab('notifications')}
          title="Open notifications"
          aria-label="Open notifications"
          size={22}
          strokeWidth={2.2}
          allowCustomSize
          noPressEffect
          variant="plain"
          className={styles.notificationButton}
        />
      </div>
    </header>
  );
}
