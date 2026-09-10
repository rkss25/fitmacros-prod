import { useCallback, useEffect, useRef, useState } from 'react';
import { useActiveTab } from '../../stores/uiStore.selectors';
import { useProtectedNavigation } from '../../navigation/protected/ProtectedNavigationContext';
import { appTabs } from '../../legacy-app/navigation';
import TapFeedbackButton from '../ui/TapFeedbackButton';

import styles from './BottomNav.module.css';

const primaryTabKeys = new Set(appTabs.map((tab) => tab.key));

export default function BottomNav() {
  const activeTab = useActiveTab();
  const { navigateToTab } = useProtectedNavigation();
  const tabRefs = useRef({});
  const [lastPrimaryTab, setLastPrimaryTab] = useState(
    primaryTabKeys.has(activeTab) ? activeTab : appTabs[0]?.key || 'dashboard'
  );

  useEffect(() => {
    if (primaryTabKeys.has(activeTab)) {
      setLastPrimaryTab(activeTab);
    }
  }, [activeTab]);

  const visualActiveTab = primaryTabKeys.has(activeTab)
    ? activeTab
    : lastPrimaryTab || appTabs[0]?.key || 'dashboard';
  const activeIndex = Math.max(0, appTabs.findIndex((tab) => tab.key === visualActiveTab));


  function handleTab(tabKey) {
    if (tabKey === activeTab) {
      return;
    }

    navigateToTab(tabKey);
  }

  function handleTabPointerDown(event, tabKey) {
    if (event.pointerType === 'mouse') {
      return;
    }

    handleTab(tabKey);
  }

  const handleKeyDown = useCallback(
    (event) => {
      const currentIndex = appTabs.findIndex((t) => t.key === visualActiveTab);

      if (currentIndex === -1) {
        return;
      }

      let nextIndex = -1;

      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        event.preventDefault();
        nextIndex = (currentIndex + 1) % appTabs.length;
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        event.preventDefault();
        nextIndex = (currentIndex - 1 + appTabs.length) % appTabs.length;
      } else if (event.key === 'Home') {
        event.preventDefault();
        nextIndex = 0;
      } else if (event.key === 'End') {
        event.preventDefault();
        nextIndex = appTabs.length - 1;
      }

      if (nextIndex >= 0) {
        const nextTab = appTabs[nextIndex];
        navigateToTab(nextTab.key);
        tabRefs.current[nextTab.key]?.focus();
      }
    },
    [navigateToTab, visualActiveTab]
  );

  return (
    <nav className={["fitmacros-bottom-nav", styles.shell].join(' ')} aria-label="Main navigation">
      <div
        className={styles.inner}
        role="tablist"
        aria-label="App sections"
        style={{
          '--bottom-nav-active-index': activeIndex,
          '--bottom-nav-item-count': appTabs.length,
        }}
      >
        <span className={styles.activeIndicator} aria-hidden="true" />
        {appTabs.map((tab) => {
          const active = visualActiveTab === tab.key;

          return (
            <TapFeedbackButton
              key={tab.key}
              ref={(el) => {
                tabRefs.current[tab.key] = el;
              }}
              type="button"
              role="tab"
              aria-selected={active}
              tabIndex={active ? 0 : -1}
              onPointerDown={(event) => handleTabPointerDown(event, tab.key)}
              onClick={() => handleTab(tab.key)}
              onKeyDown={handleKeyDown}
              className={[styles.item, active ? styles.itemActive : ''].filter(Boolean).join(' ')}
              title={tab.label}
            >
              <tab.icon size={18} strokeWidth={2.15} aria-hidden="true" />
              <span className={[styles.label, active ? styles.labelActive : ''].filter(Boolean).join(' ')}>
                {tab.label}
              </span>
            </TapFeedbackButton>
          );
        })}
      </div>
    </nav>
  );
}
