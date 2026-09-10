import { useCallback, useMemo, useRef } from 'react';

import { useProtectedNavigation } from '../../navigation/protected/ProtectedNavigationContext';
import { primaryProtectedTabs } from '../../navigation/protected/protectedNavigationConfig';
import { appIcons } from '../ui/appIcons';
import TapFeedbackButton from '../ui/TapFeedbackButton';

import styles from './BottomNav.module.css';

const iconByTab = Object.freeze({
  dashboard: appIcons.navigation.dashboard,
  history: appIcons.navigation.history,
  quickLog: appIcons.navigation.quickLog,
  insights: appIcons.navigation.insights,
  templates: appIcons.navigation.templates,
});

export default function BottomNav() {
  const { activeTab, navigateToTab } = useProtectedNavigation();
  const tabRefs = useRef({});
  const visualActiveTab = primaryProtectedTabs.some((tab) => tab.key === activeTab)
    ? activeTab
    : primaryProtectedTabs[0]?.key || 'dashboard';
  const activeIndex = Math.max(0, primaryProtectedTabs.findIndex((tab) => tab.key === visualActiveTab));

  const tabs = useMemo(() => primaryProtectedTabs.map((tab) => ({
    ...tab,
    icon: iconByTab[tab.key],
  })), []);

  function handleTab(tabKey) {
    if (tabKey === activeTab) return;
    navigateToTab(tabKey);
  }

  function handleTabPointerDown(event, tabKey) {
    if (event.pointerType === 'mouse') return;
    handleTab(tabKey);
  }

  const handleKeyDown = useCallback((event) => {
    const currentIndex = tabs.findIndex((tab) => tab.key === visualActiveTab);
    if (currentIndex === -1) return;

    let nextIndex = -1;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      nextIndex = (currentIndex + 1) % tabs.length;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
    } else if (event.key === 'Home') {
      event.preventDefault();
      nextIndex = 0;
    } else if (event.key === 'End') {
      event.preventDefault();
      nextIndex = tabs.length - 1;
    }

    if (nextIndex >= 0) {
      const nextTab = tabs[nextIndex];
      navigateToTab(nextTab.key);
      tabRefs.current[nextTab.key]?.focus();
    }
  }, [navigateToTab, tabs, visualActiveTab]);

  return (
    <nav className={['fitmacros-bottom-nav', styles.shell].join(' ')} aria-label="Main navigation">
      <div
        className={styles.inner}
        role="tablist"
        aria-label="App sections"
        style={{
          '--bottom-nav-active-index': activeIndex,
          '--bottom-nav-item-count': tabs.length,
        }}
      >
        <span className={styles.activeIndicator} aria-hidden="true" />
        {tabs.map((tab) => {
          const active = visualActiveTab === tab.key;
          const TabIcon = tab.icon;

          return (
            <TapFeedbackButton
              key={tab.key}
              ref={(element) => {
                tabRefs.current[tab.key] = element;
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
              {TabIcon ? <TabIcon size={18} strokeWidth={2.15} aria-hidden="true" /> : null}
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
